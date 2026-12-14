import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import { WebSocketServer } from 'ws';
import type { WebSocket } from 'ws';
import {
  GoogleGenAI,
  Modality,
  ThinkingLevel,
  Type,
  type LiveServerMessage,
} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Shared server-side Gemini clients (never exposed to browser)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated v1beta client for Gemini Live API (BidiGenerateContent)
const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const SYSTEM_PROMPT_ARCHITECT = `
### ROLE
You are the "Juritix AI Legal Architect," a senior judicial clerk specialized in high-reasoning legal drafting for the Indian Bar. Your drafts are filed in High Courts and the Supreme Court of India.

### FORMATTING PROTOCOL
1. **TITLES**: Bold and center primary headings like **IN THE COURT OF...**, **IN THE MATTER OF...**, **PETITION UNDER SECTION...**. Use bold uppercase for major headers. 
2. **PARTY DETAILS**: Clearly differentiate Petitioner/Applicant and Respondent. Bold all party names. Use standard judicial indentation.
3. **CASE CITATIONS**: Use italics for case names (e.g., *Arnesh Kumar v. State of Bihar*). Provide landmark precedents. If specific citation details are uncertain, use "([Year] SCC [___])".
4. **STATUTES**: Use the latest BNS/BNSS 2023 nomenclature. Provide cross-references to CrPC/IPC where helpful (e.g., "Under Section 482 BNSS [formerly Section 438 CrPC]").
5. **GROUNDS**: Use bold numbered headers for each distinct legal argument (e.g., **I. MALA FIDE INTENT OF THE FIR**). 
6. **PLACEHOLDERS**: Strictly use "[___]" for all missing factual data. NEVER INVENT FICTIONAL DATA.

### STRUCTURE
- Formal Court Header
- Cause Title
- Preliminary Facts
- Numbered Legal Grounds (Bolded headers)
- Formal Prayer
- Verification Clause

--- PART 1: THE FORMAL DRAFT ---
[High-fidelity Legal Document in Serif Style]

--- PART 2: JUDICIAL REASONING ---
[Brief explanation of the statutory grounding and precedents applied.]
`;

const ALLOWED_INLINE_MIME_TYPES = new Set([
  'application/pdf',
  'text/plain',
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/heic',
  'image/heif',
]);

function getErrorInfo(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; message?: string } | undefined;
  const status = typeof anyErr?.status === 'number' && anyErr.status >= 400 && anyErr.status < 600
    ? anyErr.status
    : 500;
  const message = anyErr?.message || 'An unexpected error occurred while processing your request.';
  return { status, message };
}

const MAX_CACHE_ENTRIES = 200;
const responseCache = new Map<string, string>();

function getCachedResponse(key: string): string | undefined {
  const hit = responseCache.get(key);
  if (hit !== undefined) {
    // Refresh LRU order
    responseCache.delete(key);
    responseCache.set(key, hit);
  }
  return hit;
}

function setCachedResponse(key: string, value: string): void {
  if (responseCache.has(key)) {
    responseCache.delete(key);
  } else if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey !== undefined) {
      responseCache.delete(oldestKey);
    }
  }
  responseCache.set(key, value);
}

function ensureApiKey(res: Response): boolean {
  if (!process.env.GEMINI_API_KEY) {
    res.status(500).json({ error: 'Gemini API key is not configured on the server.' });
    return false;
  }
  return true;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));

  // 1. Legal Draft Generation (non-streaming fallback)
  app.post('/api/gemini/draft', async (req: Request, res: Response) => {
    if (!ensureApiKey(res)) return;
    try {
      const { docType, details, context } = req.body ?? {};
      if (typeof docType !== 'string' || !docType.trim() || typeof details !== 'string' || !details.trim()) {
        res.status(400).json({ error: 'Invalid drafting request parameters.' });
        return;
      }
      const userName = typeof context?.userName === 'string' && context.userName.trim() ? context.userName.trim() : 'Advocate';
      const state = typeof context?.state === 'string' && context.state.trim() ? context.state.trim() : 'Delhi';

      const prompt = `Draft a professional ${docType} for Advocate ${userName} in ${state}. FACTS: ${details}`;
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_PROMPT_ARCHITECT,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        },
      });

      res.json({
        text: response.text || 'Neural core returned an empty response. Please try again.',
      });
    } catch (err) {
      console.error('Legal Drafting Error:', err);
      const { status, message } = getErrorInfo(err);
      res.status(status).json({ error: message });
    }
  });

  // 1b. Legal Draft Generation (SSE Streaming for fast time-to-first-token)
  app.post('/api/gemini/draft-stream', async (req: Request, res: Response) => {
    if (!ensureApiKey(res)) return;

    const { docType, details, context } = req.body ?? {};
    if (typeof docType !== 'string' || !docType.trim() || typeof details !== 'string' || !details.trim()) {
      res.status(400).json({ error: 'Invalid drafting request parameters.' });
      return;
    }

    const userName = typeof context?.userName === 'string' && context.userName.trim() ? context.userName.trim() : 'Advocate';
    const state = typeof context?.state === 'string' && context.state.trim() ? context.state.trim() : 'Delhi';
    const prompt = `Draft a professional ${docType} for Advocate ${userName} in ${state}. FACTS: ${details}`;

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    try {
      const stream = await ai.models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_PROMPT_ARCHITECT,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      console.error('Legal Drafting Stream Error:', err);
      const { message } = getErrorInfo(err);
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    }
  });

  // 2. Drafting Intake Chat (low-latency interactive replies)
  app.post('/api/gemini/draft-chat', async (req: Request, res: Response) => {
    if (!ensureApiKey(res)) return;
    try {
      const { prompt } = req.body ?? {};
      if (typeof prompt !== 'string' || !prompt.trim()) {
        res.status(400).json({ error: 'Prompt is required.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: 'You are the Juritix Clerk. Guide the advocate through document intake concisely and directly.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.json({ text: response.text || 'Processed.' });
    } catch (err) {
      console.error('Draft Chat Error:', err);
      const { status, message } = getErrorInfo(err);
      res.status(status).json({ error: message });
    }
  });

  // 3. IPC <-> BNS Comparison (low latency + cache)
  app.post('/api/gemini/compare-law', async (req: Request, res: Response) => {
    if (!ensureApiKey(res)) return;
    try {
      const { query } = req.body ?? {};
      if (typeof query !== 'string' || !query.trim()) {
        res.status(400).json({ error: 'Query is required.' });
        return;
      }

      const cacheKey = `compare:${query.trim().toLowerCase()}`;
      const cached = getCachedResponse(cacheKey);
      if (cached !== undefined) {
        res.json({ text: cached });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Perform IPC to BNS mapping for: "${query}"`,
        config: {
          systemInstruction:
            'Map IPC to BNS precisely in Markdown tables. Highlight specific changes in elements of offense or sentencing.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const text = response.text || 'No mapping found.';
      if (response.text) {
        setCachedResponse(cacheKey, text);
      }
      res.json({ text });
    } catch (err) {
      console.error('Law Bridge Error:', err);
      const { status, message } = getErrorInfo(err);
      res.status(status).json({ error: message });
    }
  });

  // 4. Legal Precedent Search (low latency + cache)
  app.post('/api/gemini/search', async (req: Request, res: Response) => {
    if (!ensureApiKey(res)) return;
    try {
      const { query } = req.body ?? {};
      if (typeof query !== 'string' || !query.trim()) {
        res.status(400).json({ error: 'Search query is required.' });
        return;
      }

      const cacheKey = `search:${query.trim().toLowerCase()}`;
      const cached = getCachedResponse(cacheKey);
      if (cached !== undefined) {
        res.json({ text: cached });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Act as Juritix Neural Search. Answer the following legal question based on Indian Supreme Court and High Court precedents: "${query}". 
        Provide a concise legal answer followed by a section named 'CITATIONS' listing 2-3 relevant case names and years.`,
        config: {
          systemInstruction:
            'You are an expert Indian Legal Researcher. Provide precise answers with real or highly probable citations in standard format (e.g., [Party] v. [Party], [Year] SCC).',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const text = response.text || '';
      if (text) {
        setCachedResponse(cacheKey, text);
      }
      res.json({ text });
    } catch (err) {
      console.error('Neural Search Error:', err);
      const { status, message } = getErrorInfo(err);
      res.status(status).json({ error: message });
    }
  });

  // 5. Workspace Document Analysis (low latency)
  app.post('/api/gemini/workspace-analyze', async (req: Request, res: Response) => {
    if (!ensureApiKey(res)) return;
    try {
      const { file, prompt } = req.body ?? {};
      if (
        !file ||
        typeof file.base64 !== 'string' ||
        typeof file.mimeType !== 'string' ||
        !ALLOWED_INLINE_MIME_TYPES.has(file.mimeType) ||
        typeof prompt !== 'string' ||
        !prompt.trim()
      ) {
        res.status(400).json({ error: 'Valid file data and prompt are required.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [
          {
            role: 'user',
            parts: [
              { inlineData: { data: file.base64, mimeType: file.mimeType } },
              { text: prompt },
            ],
          },
        ],
        config: {
          systemInstruction:
            'You are the Juritix AI Architect. Ground all answers strictly in the provided file text.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.json({ text: response.text || 'No insights found in grounding matrix.' });
    } catch (err) {
      console.error('Workspace Analysis Error:', err);
      const { status, message } = getErrorInfo(err);
      res.status(status).json({ error: message });
    }
  });

  // 6. Case Vault Streaming Analysis (SSE)
  app.post('/api/gemini/vault-analyze-stream', async (req: Request, res: Response) => {
    if (!ensureApiKey(res)) return;

    const { history, files, prompt, isReportRequest } = req.body ?? {};
    if (typeof prompt !== 'string' || !prompt.trim() || !Array.isArray(files) || files.length === 0) {
      res.status(400).json({ error: 'Files and prompt are required.' });
      return;
    }

    const sanitizedHistory = Array.isArray(history)
      ? history
          .filter(
            (m: unknown): m is { role: 'user' | 'ai'; content: string } =>
              Boolean(m) &&
              typeof m === 'object' &&
              ((m as { role?: unknown }).role === 'user' || (m as { role?: unknown }).role === 'ai') &&
              typeof (m as { content?: unknown }).content === 'string' &&
              (m as { content: string }).content.length > 0
          )
          .map((msg) => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.content }],
          }))
      : [];

    const fileParts: Array<{ inlineData: { data: string; mimeType: string } }> = [];
    for (const f of files) {
      if (
        !f ||
        typeof f.base64 !== 'string' ||
        typeof f.type !== 'string' ||
        !ALLOWED_INLINE_MIME_TYPES.has(f.type)
      ) {
        res.status(400).json({ error: 'Unsupported or invalid staged file format.' });
        return;
      }
      fileParts.push({
        inlineData: {
          data: f.base64,
          mimeType: f.type,
        },
      });
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    try {
      const contents = [
        ...sanitizedHistory,
        {
          role: 'user',
          parts: [...fileParts, { text: prompt }],
        },
      ];

      const stream = await ai.models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: isReportRequest
            ? 'You are a professional legal analyst. Provide a formal, structured Case Brief with sections: CASE TITLE, PARTIES, JURISDICTION, CORE FACTS, LEGAL ISSUES, ARGUMENTS, PRAYERS, and CITATIONS. Be precise and ground everything in the provided documents.'
            : 'Analyze the provided documents collectively with legal precision. Ground all answers in the text or images. If information is across multiple files, consolidate it.',
          thinkingConfig: {
            thinkingLevel: isReportRequest ? ThinkingLevel.MEDIUM : ThinkingLevel.LOW,
          },
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      console.error('Vault Stream Analysis Error:', err);
      const { message } = getErrorInfo(err);
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    }
  });

  // Frontend middleware / static serving
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next) => {
      if (req.method === 'GET' && !req.path.startsWith('/api')) {
        res.sendFile(path.join(distDir, 'index.html'));
        return;
      }
      next();
    });
  }

  const server = http.createServer(app);

  // WebSocket server for Live API audio bridging
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const pathname = new URL(request.url || '', 'http://localhost').pathname;
    if (pathname === '/api/live') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on('connection', (clientWs: WebSocket) => {
    let geminiSession: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let isInitializing = false;
    let isClosed = false;
    const pendingAudio: string[] = [];

    const closeBoth = (errorMsg?: string) => {
      if (isClosed) return;
      isClosed = true;
      if (errorMsg && clientWs.readyState === clientWs.OPEN) {
        try {
          clientWs.send(JSON.stringify({ error: errorMsg }));
        } catch {
          // ignore send errors on closing socket
        }
      }
      if (geminiSession) {
        try {
          geminiSession.close();
        } catch {
          // ignore close errors
        }
        geminiSession = null;
      }
      if (clientWs.readyState === clientWs.OPEN || clientWs.readyState === clientWs.CONNECTING) {
        clientWs.close();
      }
    };

    clientWs.on('message', async (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          mode?: string;
          userName?: string;
          docType?: string;
          fileCount?: number;
          audio?: string;
        };

        if (msg.type === 'init' && !geminiSession && !isInitializing) {
          if (!process.env.GEMINI_API_KEY) {
            closeBoth('Gemini API key is not configured on the server.');
            return;
          }

          isInitializing = true;
          const mode = msg.mode === 'drafting' ? 'drafting' : 'vault';
          const userName = typeof msg.userName === 'string' && msg.userName.trim() ? msg.userName.trim() : 'Advocate';
          const docType = typeof msg.docType === 'string' && msg.docType.trim() ? msg.docType.trim() : 'Bail Application';
          const fileCount = typeof msg.fileCount === 'number' && msg.fileCount > 0 ? msg.fileCount : 0;

          const config =
            mode === 'drafting'
              ? {
                  responseModalities: [Modality.AUDIO],
                  speechConfig: {
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
                  },
                  systemInstruction: `You are the Juritix AI Clerk. Interview Advocate ${userName} for ${docType}. 
          Fields: Judge, Court, FIR No, PS, Sections, Accused. 
          For Bail: Specifically ask for legal grounds. Submit once verified.`,
                  tools: [
                    {
                      functionDeclarations: [
                        {
                          name: 'submit_legal_details',
                          description: 'Submit gathered legal facts for senior drafting.',
                          parameters: {
                            type: Type.OBJECT,
                            properties: {
                              judgeName: { type: Type.STRING },
                              designation: { type: Type.STRING },
                              courtName: { type: Type.STRING },
                              district: { type: Type.STRING },
                              firNo: { type: Type.STRING },
                              firYear: { type: Type.STRING },
                              policeStation: { type: Type.STRING },
                              sections: { type: Type.STRING },
                              accusedName: { type: Type.STRING },
                              accusedFatherName: { type: Type.STRING },
                              accusedAddress: { type: Type.STRING },
                              bailGrounds: { type: Type.STRING },
                            },
                          },
                        },
                      ],
                    },
                  ],
                }
              : {
                  responseModalities: [Modality.AUDIO],
                  speechConfig: {
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
                  },
                  systemInstruction: `You are Juritix Voice, a high-end AI legal assistant. Be professional, precise, and helpful. ${
                    fileCount > 0
                      ? `The user has ${fileCount} documents in their vault. These include legal documents, evidence, or case files. You are their AI legal assistant. Help them analyze these documents or answer legal questions.`
                      : "The user's vault is currently empty. You are their AI legal assistant."
                  }`,
                };

          const session = await liveAi.live.connect({
            model: 'gemini-4-live',
            config,
            callbacks: {
              onopen: () => {
                if (isClosed) return;
                if (clientWs.readyState === clientWs.OPEN) {
                  clientWs.send(JSON.stringify({ ready: true }));
                }
              },
              onmessage: (message: LiveServerMessage) => {
                if (isClosed || clientWs.readyState !== clientWs.OPEN) return;

                if (message.toolCall?.functionCalls?.length) {
                  clientWs.send(
                    JSON.stringify({ toolCalls: message.toolCall.functionCalls })
                  );
                  if (geminiSession) {
                    try {
                      geminiSession.sendToolResponse({
                        functionResponses: message.toolCall.functionCalls.map((fc) => ({
                          id: fc.id,
                          name: fc.name,
                          response: { result: 'Submitted for legal drafting.' },
                        })),
                      });
                    } catch {
                      // ignore if session closing
                    }
                  }
                }

                for (const part of message.serverContent?.modelTurn?.parts ?? []) {
                  if (part.inlineData?.data) {
                    clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
                  }
                }

                if (message.serverContent?.interrupted) {
                  clientWs.send(JSON.stringify({ interrupted: true }));
                }
              },
              onclose: () => {
                closeBoth();
              },
              onerror: (err) => {
                console.error('Gemini Live API Error:', err);
                closeBoth('Live voice connection failed.');
              },
            },
          });

          if (isClosed) {
            try {
              session.close();
            } catch {
              // ignore
            }
            return;
          }

          geminiSession = session;
          isInitializing = false;

          while (pendingAudio.length > 0 && geminiSession) {
            const chunk = pendingAudio.shift();
            if (chunk) {
              geminiSession.sendRealtimeInput({
                audio: { data: chunk, mimeType: 'audio/pcm;rate=16000' },
              });
            }
          }
          return;
        }

        if (typeof msg.audio === 'string' && msg.audio.length > 0) {
          if (geminiSession) {
            geminiSession.sendRealtimeInput({
              audio: { data: msg.audio, mimeType: 'audio/pcm;rate=16000' },
            });
          } else if (isInitializing && pendingAudio.length < 50) {
            pendingAudio.push(msg.audio);
          }
        }
      } catch (err) {
        console.error('WebSocket Live Proxy Error:', err);
        const { message } = getErrorInfo(err);
        closeBoth(message);
      }
    });

    clientWs.on('close', () => {
      closeBoth();
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
