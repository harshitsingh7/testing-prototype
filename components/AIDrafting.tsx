
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  ChevronLeft, 
  Send, 
  Loader2, 
  Mic, 
  MicOff, 
  ShieldCheck, 
  Bot,
  Scale,
  Paperclip,
  User as UserIcon,
  Download,
  Cpu,
  CheckCircle2,
  Copy,
  Zap,
  Globe
} from 'lucide-react';
import { ThemeToggle } from '../App';
import { generateLegalDraftStream } from '../services/geminiService';
import { LegalFilingDetails } from '../types';

interface Message {
  id: string;
  role: 'user' | 'ai';
  type: 'text' | 'draft' | 'status';
  content: string;
  timestamp: Date;
  details?: Partial<LegalFilingDetails>;
}

interface AIDraftingProps {
  onBack: () => void;
  isDarkMode: boolean;
  onThemeToggle: () => void;
  stateOverride?: string;
}

const DOCUMENT_TYPES = [
  "Bail Application",
  "Case Brief (Strategic Summary)",
  "Legal Notice",
  "Writ Petition",
  "Affidavit",
  "Criminal Complaint (FIR)"
];

const AIDrafting: React.FC<AIDraftingProps> = ({ onBack, isDarkMode, onThemeToggle, stateOverride }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'ai',
      type: 'text',
      content: "Advocate, I am the Juritix AI Architect. Select your document type and we will begin a high-reasoning intake. I will apply Supreme Court standards to your draft.",
      timestamp: new Date()
    }
  ]);
  const [docType, setDocType] = useState(DOCUMENT_TYPES[0]);
  const [inputText, setInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const isVoiceActiveRef = useRef<boolean>(false);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  
  const userName = localStorage.getItem('juritix-user-name') || 'Advocate';
  const currentState = stateOverride || localStorage.getItem('juritix-user-state') || 'Delhi';

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  };
  
  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
    return bytes;
  };

  async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
    const frameLength = Math.floor(data.byteLength / 2);
    const dataInt16 = new Int16Array(data.buffer, data.byteOffset, frameLength);
    const frameCount = Math.floor(dataInt16.length / numChannels);
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
    return buffer;
  }

  const stopVoice = useCallback(() => {
    isVoiceActiveRef.current = false;
    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      try {
        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
          ws.close();
        }
      } catch (e) {}
    }
    if (processorRef.current) {
      try { processorRef.current.disconnect(); } catch (e) {}
      processorRef.current = null;
    }
    if (sourceNodeRef.current) {
      try { sourceNodeRef.current.disconnect(); } catch (e) {}
      sourceNodeRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    setIsVoiceActive(false);
    setIsConnecting(false);
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close().catch(() => {});
      outputAudioContextRef.current = null;
    }
    sourcesRef.current.forEach(s => { try { s.stop(); } catch(e){} });
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);

  useEffect(() => {
    return () => {
      stopVoice();
    };
  }, [stopVoice]);

  const handleLegalSubmission = async (details: LegalFilingDetails) => {
    stopVoice();
    setIsGenerating(true);
    
    const factString = `
      JUDGE: ${details.judgeName} (${details.designation})
      COURT: ${details.courtName}, ${details.district}
      CASE: FIR ${details.firNo}/${details.firYear}, PS ${details.policeStation}
      SECTIONS: ${details.sections}
      ACCUSED: ${details.accusedName} S/o ${details.accusedFatherName}, R/o ${details.accusedAddress}
      ${docType === "Bail Application" ? `GROUNDS: ${details.bailGrounds || 'Standard grounds of innocence.'}` : ''}
    `;

    const draftMsgId = Date.now().toString();
    setMessages(prev => [...prev, {
      id: draftMsgId,
      role: 'ai',
      type: 'draft',
      content: '',
      timestamp: new Date()
    }]);

    try {
      const finalDraft = await generateLegalDraftStream(
        docType,
        factString,
        { userName, state: currentState },
        (partialText) => {
          setMessages(prev => prev.map(m => (m.id === draftMsgId ? { ...m, content: partialText } : m)));
        }
      );
      setMessages(prev => prev.map(m => (m.id === draftMsgId ? { ...m, content: finalDraft } : m)));
    } catch (err: any) {
      console.error("Legal Drafting Error:", err);
      setMessages(prev => prev.map(m => (
        m.id === draftMsgId
          ? { ...m, type: 'text', content: "Neural drafting node busy. Please verify facts and try again." }
          : m
      )));
    } finally {
      setIsGenerating(false);
    }
  };

  const startVoiceAssistant = async () => {
    if (isVoiceActive || isConnecting) { stopVoice(); return; }
    setIsConnecting(true);
    
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioCtx({ sampleRate: 16000 });
      outputAudioContextRef.current = new AudioCtx({ sampleRate: 24000 });

      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${wsProtocol}//${window.location.host}/api/live`);
      wsRef.current = ws;

      ws.onopen = () => {
        if (wsRef.current !== ws) return;
        ws.send(JSON.stringify({
          type: 'init',
          mode: 'drafting',
          userName,
          docType,
        }));
      };

      const outputNode = outputAudioContextRef.current.createGain();
      outputNode.connect(outputAudioContextRef.current.destination);

      const micPromise = Promise.all([
        audioContextRef.current.state === 'suspended' ? audioContextRef.current.resume() : Promise.resolve(),
        outputAudioContextRef.current.state === 'suspended' ? outputAudioContextRef.current.resume() : Promise.resolve(),
        navigator.mediaDevices.getUserMedia({ audio: true }),
      ]).then(([, , stream]) => {
        if (wsRef.current !== ws) {
          stream.getTracks().forEach(track => track.stop());
          return null;
        }
        mediaStreamRef.current = stream;
        return stream;
      });

      ws.onmessage = async (event) => {
        if (wsRef.current !== ws) return;
        try {
          const data = JSON.parse(event.data);

          if (data.error) {
            console.error("Live Stream Error:", data.error);
            stopVoice();
            return;
          }

          if (data.ready) {
            let stream: MediaStream | null = null;
            try {
              stream = await micPromise;
            } catch {
              stopVoice();
              alert("Microphone connection failed. Ensure browser permissions are enabled.");
              return;
            }
            if (!stream || wsRef.current !== ws) return;
            setIsConnecting(false);
            setIsVoiceActive(true);
            isVoiceActiveRef.current = true;
            if (audioContextRef.current) {
              const source = audioContextRef.current.createMediaStreamSource(stream);
              sourceNodeRef.current = source;
              const scriptProcessor = audioContextRef.current.createScriptProcessor(2048, 1, 1);
              processorRef.current = scriptProcessor;
              scriptProcessor.onaudioprocess = (e) => {
                if (!isVoiceActiveRef.current || wsRef.current?.readyState !== WebSocket.OPEN) return;
                const inputData = e.inputBuffer.getChannelData(0);
                const int16 = new Int16Array(inputData.length);
                for (let i = 0; i < inputData.length; i++) {
                  int16[i] = Math.max(-1, Math.min(1, inputData[i])) * 32767;
                }
                wsRef.current.send(JSON.stringify({
                  audio: encode(new Uint8Array(int16.buffer))
                }));
              };
              source.connect(scriptProcessor);
              scriptProcessor.connect(audioContextRef.current.destination);
            }
            return;
          }

          if (Array.isArray(data.toolCalls)) {
            for (const fc of data.toolCalls) {
              if (fc.name === 'submit_legal_details') {
                handleLegalSubmission(fc.args as LegalFilingDetails);
              }
            }
          }

          if (data.interrupted) {
            sourcesRef.current.forEach(s => { try { s.stop(); } catch (e) {} });
            sourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          }

          if (data.audio && outputAudioContextRef.current) {
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContextRef.current.currentTime);
            const buffer = await decodeAudioData(decode(data.audio), outputAudioContextRef.current, 24000, 1);
            if (!outputAudioContextRef.current) return;
            const source = outputAudioContextRef.current.createBufferSource();
            source.buffer = buffer;
            source.connect(outputNode);
            source.onended = () => {
              sourcesRef.current.delete(source);
            };
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += buffer.duration;
            sourcesRef.current.add(source);
          }
        } catch (err) {
          console.error("Live message parse error:", err);
        }
      };

      ws.onclose = () => {
        if (wsRef.current === ws) stopVoice();
      };

      ws.onerror = (e) => {
        console.error("Live Stream Error:", e);
        if (wsRef.current === ws) stopVoice();
      };
    } catch (err) {
      stopVoice();
      alert("Microphone connection failed. Ensure browser permissions are enabled.");
    }
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', type: 'text', content: inputText, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    const prompt = inputText;
    setInputText('');
    setIsGenerating(true);

    try {
      const response = await fetch('/api/gemini/draft-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Neural core busy.");
      }
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'ai', type: 'text', content: data.text || "Processed.", timestamp: new Date() }]);
    } catch (e) {
      setMessages(prev => [...prev, { id: 'err-' + Date.now(), role: 'ai', type: 'text', content: "Neural core busy. Retrying...", timestamp: new Date() }]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#050505] text-zinc-300 font-sans overflow-hidden">
      <header className="px-6 py-5 flex items-center justify-between border-b border-zinc-900 bg-[#050505]/95 backdrop-blur-3xl sticky top-0 z-50">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="p-2.5 hover:bg-zinc-800 rounded-full transition-all text-zinc-400 hover:text-white"><ChevronLeft size={22} /></button>
          <div className="flex flex-col">
             <div className="flex items-center gap-2">
                <h1 className="text-base font-black text-white tracking-[0.1em] uppercase italic">Architect Node</h1>
                <span className="bg-blue-600/10 text-blue-500 text-[8px] font-black uppercase px-2 py-0.5 rounded border border-blue-500/20">Gemini 3 Pro</span>
             </div>
             <div className="flex items-center gap-2 mt-1">
                <div className={`w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse`} />
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">{currentState} Node Ready</span>
             </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <select 
            value={docType} 
            onChange={(e) => setDocType(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-xl text-[10px] font-black uppercase tracking-widest px-4 py-2.5 text-zinc-400 focus:ring-2 focus:ring-blue-500 outline-none transition-all cursor-pointer hover:border-zinc-700"
          >
            {DOCUMENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <ThemeToggle isDarkMode={isDarkMode} onToggle={onThemeToggle} />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-12 no-scrollbar scroll-smooth">
        <div className="max-w-4xl mx-auto w-full space-y-12 pb-32">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-6 ${msg.role === 'user' ? 'justify-end' : 'justify-start'} group animate-in fade-in slide-in-from-bottom-4 duration-700`}>
              {msg.role === 'ai' && (
                <div className="w-10 h-10 rounded-2xl bg-blue-600/10 flex items-center justify-center text-blue-500 border border-blue-500/10 flex-shrink-0 mt-1 shadow-inner">
                  <Bot size={20} />
                </div>
              )}
              
              <div className={`flex flex-col gap-3 max-w-[90%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                {msg.type === 'draft' ? (
                  <div className="bg-[#0a0a0a] rounded-[2.5rem] border border-zinc-800 overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,1)] group-hover:border-zinc-700 transition-all">
                    <div className="p-6 bg-zinc-900/50 border-b border-zinc-800 flex items-center justify-between">
                       <div className="flex items-center gap-3">
                         <div className="p-2 bg-blue-600/10 rounded-lg"><Scale size={16} className="text-blue-500" /></div>
                         <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase text-zinc-300 tracking-widest">Architect Draft</span>
                            <span className="text-[8px] font-bold text-emerald-500 uppercase tracking-widest">Gemini 3 Pro Grounding</span>
                         </div>
                       </div>
                       <div className="flex gap-2">
                         <button onClick={() => {navigator.clipboard.writeText(msg.content); alert('Draft Copied');}} className="p-2.5 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-all"><Copy size={16} /></button>
                         <button className="p-2.5 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-all"><Download size={16} /></button>
                       </div>
                    </div>
                    <div className="p-12 font-serif text-[17px] leading-[1.8] text-justify whitespace-pre-wrap text-zinc-200 h-[700px] overflow-y-auto no-scrollbar selection:bg-blue-600/40 first-letter:text-3xl first-letter:font-black">
                      {msg.content}
                    </div>
                  </div>
                ) : (
                  <div className={`p-6 rounded-[2rem] text-[15px] font-medium leading-[1.7] transition-all ${msg.role === 'user' ? 'bg-zinc-800 text-white shadow-xl' : 'text-zinc-200 group-hover:bg-white/5'}`}>
                    {msg.content}
                  </div>
                )}
                <div className="flex items-center gap-2 px-2">
                  <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>

              {msg.role === 'user' && (
                <div className="w-10 h-10 rounded-2xl bg-zinc-800 flex items-center justify-center text-zinc-500 border border-zinc-700/50 flex-shrink-0 mt-1">
                  <UserIcon size={20} />
                </div>
              )}
            </div>
          ))}
          
          {isGenerating && (
            <div className="flex gap-6">
              <div className="w-10 h-10 rounded-2xl bg-blue-600/10 border border-blue-500/10 flex items-center justify-center text-blue-500"><Cpu size={20} className="animate-spin-slow" /></div>
              <div className="flex flex-col gap-4 py-2 w-full max-w-lg">
                 <div className="h-2 bg-zinc-900 rounded-full w-3/4 animate-pulse" />
                 <div className="h-2 bg-zinc-900 rounded-full w-1/2 animate-pulse" />
                 <div className="flex items-center gap-2 mt-4">
                    <div className="flex gap-1">
                       <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                       <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                       <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" />
                    </div>
                    <span className="text-[9px] font-black text-blue-500 uppercase tracking-widest">Architect is reasoning... (Thinking: 32K Tokens)</span>
                 </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      </div>

      <footer className="px-6 py-12 bg-gradient-to-t from-[#050505] via-[#050505] to-transparent relative">
        <div className="max-w-3xl mx-auto w-full space-y-6">
          <div className="relative group">
            <div className={`absolute inset-0 bg-blue-600/10 blur-[100px] rounded-full transition-opacity duration-1000 pointer-events-none ${isVoiceActive ? 'opacity-100' : 'opacity-0'}`} />
            
            <div className={`relative flex items-end bg-[#121212] border rounded-[2.5rem] p-3 shadow-2xl transition-all duration-300 ${isVoiceActive ? 'border-blue-500/60 ring-4 ring-blue-500/10' : 'border-zinc-800 focus-within:border-zinc-700'}`}>
              <button className="p-3.5 text-zinc-500 hover:text-white transition-colors"><Paperclip size={20} /></button>
              
              <textarea 
                rows={1}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
                placeholder={isVoiceActive ? 'Clerk node listening...' : `Provide facts for ${docType}...`}
                className="flex-1 bg-transparent border-none text-white text-[15px] py-4 px-3 outline-none resize-none no-scrollbar font-medium placeholder:text-zinc-600"
              />

              <div className="flex items-center gap-2 p-1">
                <button 
                  onClick={startVoiceAssistant}
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${isVoiceActive ? 'bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)]' : 'text-zinc-500 hover:bg-zinc-800 hover:text-white'}`}
                >
                  {isConnecting ? <Loader2 size={20} className="animate-spin" /> : isVoiceActive ? <MicOff size={20} /> : <Mic size={20} />}
                </button>
                
                <button 
                  onClick={handleSendMessage}
                  disabled={!inputText.trim() || isGenerating}
                  className="w-12 h-12 bg-white text-black rounded-full flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all disabled:opacity-10"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-center gap-10 px-4">
             <div className="flex items-center gap-2 opacity-30 hover:opacity-100 transition-opacity">
                <ShieldCheck size={12} className="text-blue-500" />
                <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400">Grounded Logic Active</span>
             </div>
             <div className="flex items-center gap-2 opacity-30 hover:opacity-100 transition-opacity">
                <Globe size={12} className="text-blue-500" />
                <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400">Supreme Court Matrix</span>
             </div>
          </div>
        </div>
      </footer>
      <style>
        {`
          .animate-spin-slow { animation: spin 8s linear infinite; }
          @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          
          @font-face {
            font-family: 'JuritixSerif';
            src: local('Times New Roman'), local('Times');
          }
          .font-serif {
            font-family: 'JuritixSerif', serif;
          }
        `}
      </style>
    </div>
  );
};

export default AIDrafting;
