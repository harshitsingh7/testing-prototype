
export const generateLegalDraft = async (
  docType: string,
  details: string,
  context: { userName: string; state: string }
): Promise<string> => {
  try {
    const response = await fetch('/api/gemini/draft', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ docType, details, context }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'Neural link unstable. Please retry.');
    }

    return data.text || "Neural core returned an empty response. Please try again.";
  } catch (error: any) {
    console.error("Neural Drafting Error:", error);
    throw new Error("Neural link unstable. Please retry.");
  }
};

export const generateLegalDraftStream = async (
  docType: string,
  details: string,
  context: { userName: string; state: string },
  onChunk: (fullText: string) => void
): Promise<string> => {
  try {
    const response = await fetch('/api/gemini/draft-stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ docType, details, context }),
    });

    if (!response.ok || !response.body) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || 'Neural link unstable. Please retry.');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullText = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split('\n\n');
      buffer = events.pop() || '';

      for (const eventChunk of events) {
        const lines = eventChunk.split('\n');
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const payload = line.slice(6).trim();
          if (!payload) continue;

          const parsed = JSON.parse(payload);
          if (parsed.error) {
            throw new Error(parsed.error);
          }
          if (parsed.text) {
            fullText += parsed.text;
            onChunk(fullText);
          }
        }
      }
    }

    return fullText || "Neural core returned an empty response. Please try again.";
  } catch (error: any) {
    console.error("Neural Drafting Stream Error:", error);
    throw new Error("Neural link unstable. Please retry.");
  }
};

export const compareLawSections = async (query: string): Promise<string> => {
  try {
    const response = await fetch('/api/gemini/compare-law', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'Law Bridge Offline.');
    }

    return data.text || "No mapping found.";
  } catch (err) {
    console.error("Law Bridge Error:", err);
    throw new Error("Law Bridge Offline.");
  }
};
