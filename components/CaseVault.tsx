
import React, { useState, useRef, useEffect } from 'react';
import { 
  ChevronLeft, 
  Briefcase, 
  Upload, 
  FileText, 
  Search, 
  Bot, 
  Loader2, 
  Sparkles, 
  FileUp, 
  ShieldCheck,
  Database,
  Send,
  X,
  Zap,
  CheckCircle2,
  AlertCircle,
  User as UserIcon,
  Download,
  Printer,
  ClipboardCheck,
  Camera,
  Image as ImageIcon,
  RotateCw,
  Plus,
  Trash2,
  Mic,
  MicOff,
  Volume2,
  Headphones
} from 'lucide-react';
import { ThemeToggle } from '../App';

interface CaseVaultProps {
  onBack: () => void;
  onThemeToggle: () => void;
  isDarkMode: boolean;
}

interface AnalysisMessage {
  role: 'user' | 'ai';
  content: string;
  isReport?: boolean;
}

interface StagedFile {
  id: string;
  file: File;
  base64: string;
  previewUrl: string | null;
  type: string;
}

const CaseVault: React.FC<CaseVaultProps> = ({ onBack, onThemeToggle, isDarkMode }) => {
  const [stagedFiles, setStagedFiles] = useState<StagedFile[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [chatQuery, setChatQuery] = useState('');
  const [history, setHistory] = useState<AnalysisMessage[]>([]);
  
  // Voice Assistant States
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [isLiveConnecting, setIsLiveConnecting] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  
  // Camera States
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  const addFileToStage = async (file: File) => {
    const isImage = file.type.startsWith('image/');
    const isDoc = file.type === 'application/pdf' || file.type === 'text/plain';
    
    if (!isImage && !isDoc) {
      alert("Please select a PDF, Text file, or an Image.");
      return;
    }

    const base64 = await convertFileToBase64(file);
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const previewUrl = isImage ? URL.createObjectURL(file) : null;

    setStagedFiles(prev => [...prev, {
      id,
      file,
      base64,
      previewUrl,
      type: file.type
    }]);
    
    // Reset history if starting fresh with new set of files from empty
    if (stagedFiles.length === 0) setHistory([]);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      for (let i = 0; i < files.length; i++) {
        await addFileToStage(files[i]);
      }
    }
    // Reset input so the same file can be selected again if needed
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const startCamera = async () => {
    setIsCameraActive(true);
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access denied:", err);
      setCameraError("Camera access denied. Please enable permissions in your browser.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setIsCameraActive(false);
  };

  const capturePhoto = async () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        
        const dataUrl = canvasRef.current.toDataURL('image/jpeg');
        const blob = dataURItoBlob(dataUrl);
        const file = new File([blob], `capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
        
        await addFileToStage(file);
        stopCamera();
      }
    }
  };

  const dataURItoBlob = (dataURI: string) => {
    const byteString = atob(dataURI.split(',')[1]);
    const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ab], { type: mimeString });
  };

  const downloadAnalysisResults = (content: string, type: string = "Analysis") => {
    const timestamp = new Date().toLocaleString();
    const sourceNames = stagedFiles.map(f => f.file.name).join(', ');
    
    const structuredContent = 
      `==================================================\n` +
      `          JURITIX AI INTELLIGENCE REPORT          \n` +
      `==================================================\n\n` +
      `TYPE:        ${type.toUpperCase()}\n` +
      `GENERATED:   ${timestamp}\n` +
      `SOURCE FILES: ${sourceNames}\n` +
      `--------------------------------------------------\n\n` +
      `${content}\n\n` +
      `--------------------------------------------------\n` +
      `© JURITIX LEGAL CORE - SECURE NEURAL ANALYSIS\n` +
      `==================================================\n`;

    const element = document.createElement("a");
    const file = new Blob([structuredContent], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `Juritix_${type.replace(/\s+/g, '_')}_Report.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const printReport = (content: string) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Juritix Intelligence Report</title>
          <style>
            body { font-family: 'Inter', sans-serif; padding: 40px; color: #111; line-height: 1.6; }
            .header { border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 30px; text-align: center; }
            h1 { text-transform: uppercase; letter-spacing: 2px; margin: 0; font-size: 24px; }
            .meta { font-size: 10px; color: #666; text-transform: uppercase; margin-top: 5px; }
            .content { white-space: pre-wrap; font-size: 14px; }
            .footer { margin-top: 50px; border-top: 1px solid #eee; padding-top: 20px; font-size: 10px; text-align: center; color: #999; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Juritix Intelligence Report</h1>
            <div class="meta">Sources: ${stagedFiles.length} files • Generated on ${new Date().toLocaleString()}</div>
          </div>
          <div class="content">${content}</div>
          <div class="footer">Confidential Legal Intelligence • Juritix Node</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const performAnalysis = async (customPrompt?: string, isReportRequest = false) => {
    if (stagedFiles.length === 0) return;

    const userMessage = customPrompt || chatQuery;
    if (!userMessage.trim()) return;

    const previousHistory = history;
    setIsAnalyzing(true);
    setHistory(prev => [...prev, { role: 'user', content: userMessage }]);
    setChatQuery('');

    setHistory(prev => [...prev, { role: 'ai', content: '', isReport: isReportRequest }]);

    try {
      const response = await fetch('/api/gemini/vault-analyze-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: previousHistory,
          files: stagedFiles.map(f => ({ base64: f.base64, type: f.type })),
          prompt: userMessage,
          isReportRequest,
        }),
      });

      if (!response.ok || !response.body) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Neural connection failed.');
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
              setHistory(prev => {
                const newHistory = [...prev];
                if (newHistory.length > 0) {
                  newHistory[newHistory.length - 1] = {
                    ...newHistory[newHistory.length - 1],
                    content: fullText,
                  };
                }
                return newHistory;
              });
              chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            }
          }
        }
      }
    } catch (error) {
      console.error("Analysis Error:", error);
      setHistory(prev => {
        const newHistory = [...prev];
        if (newHistory.length > 0) {
          newHistory[newHistory.length - 1] = {
            ...newHistory[newHistory.length - 1],
            content: "Neural connection failed. Please try again.",
          };
        }
        return newHistory;
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const removeStagedFile = (id: string) => {
    setStagedFiles(prev => {
      const fileToRemove = prev.find(f => f.id === id);
      if (fileToRemove?.previewUrl && !fileToRemove.previewUrl.startsWith('data:')) {
        URL.revokeObjectURL(fileToRemove.previewUrl);
      }
      return prev.filter(f => f.id !== id);
    });
  };

  const clearVault = () => {
    stagedFiles.forEach(f => {
      if (f.previewUrl && !f.previewUrl.startsWith('data:')) URL.revokeObjectURL(f.previewUrl);
    });
    setStagedFiles([]);
    setHistory([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      stopLiveSession();
    };
  }, []);

  const stopLiveSession = () => {
    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      try {
        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
          ws.close();
        }
      } catch {}
    }
    if (processorRef.current) {
      try { processorRef.current.disconnect(); } catch {}
      processorRef.current = null;
    }
    if (sourceRef.current) {
      try { sourceRef.current.disconnect(); } catch {}
      sourceRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(track => track.stop());
      micStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close().catch(() => {});
      outputAudioContextRef.current = null;
    }
    sourcesRef.current.forEach(s => { try { s.stop(); } catch {} });
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    setIsLiveActive(false);
    setIsLiveConnecting(false);
  };

  const encodePcmBase64 = (bytes: Uint8Array): string => {
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const playAudioChunk = async (base64: string) => {
    const outputCtx = outputAudioContextRef.current;
    if (!outputCtx) return;

    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const frameLength = Math.floor(bytes.byteLength / 2);
    const pcmData = new Int16Array(bytes.buffer, bytes.byteOffset, frameLength);
    const floatData = new Float32Array(pcmData.length);
    for (let i = 0; i < pcmData.length; i++) {
      floatData[i] = pcmData[i] / 0x7FFF;
    }

    const buffer = outputCtx.createBuffer(1, floatData.length, 24000);
    buffer.getChannelData(0).set(floatData);

    nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
    const source = outputCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(outputCtx.destination);
    source.onended = () => {
      sourcesRef.current.delete(source);
    };
    source.start(nextStartTimeRef.current);
    nextStartTimeRef.current += buffer.duration;
    sourcesRef.current.add(source);
  };

  const startLiveSession = async () => {
    if (isLiveActive || isLiveConnecting) {
      stopLiveSession();
      return;
    }

    setIsLiveConnecting(true);
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      outputAudioContextRef.current = new AudioCtx({ sampleRate: 24000 });
      audioContextRef.current = new AudioCtx({ sampleRate: 16000 });

      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${wsProtocol}//${window.location.host}/api/live`);
      wsRef.current = ws;

      ws.onopen = () => {
        if (wsRef.current !== ws) return;
        ws.send(JSON.stringify({
          type: 'init',
          mode: 'vault',
          fileCount: stagedFiles.length,
        }));
      };

      const micPromise = Promise.all([
        outputAudioContextRef.current.state === 'suspended' ? outputAudioContextRef.current.resume() : Promise.resolve(),
        audioContextRef.current.state === 'suspended' ? audioContextRef.current.resume() : Promise.resolve(),
        navigator.mediaDevices.getUserMedia({ audio: true }),
      ]).then(([, , stream]) => {
        if (wsRef.current !== ws) {
          stream.getTracks().forEach(track => track.stop());
          return null;
        }
        micStreamRef.current = stream;
        return stream;
      });

      ws.onmessage = async (event) => {
        if (wsRef.current !== ws) return;
        try {
          const message = JSON.parse(event.data);

          if (message.error) {
            console.error("Live API Error:", message.error);
            stopLiveSession();
            return;
          }

          if (message.ready) {
            let stream: MediaStream | null = null;
            try {
              stream = await micPromise;
            } catch (err) {
              console.error("Microphone access denied:", err);
              stopLiveSession();
              return;
            }
            if (!stream || wsRef.current !== ws) return;
            setIsLiveActive(true);
            setIsLiveConnecting(false);
            setupAudioInput(stream);
            return;
          }

          if (message.interrupted) {
            sourcesRef.current.forEach(s => { try { s.stop(); } catch {} });
            sourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          }

          if (message.audio) {
            await playAudioChunk(message.audio);
          }
        } catch (err) {
          console.error("Live message parse error:", err);
        }
      };

      ws.onclose = () => {
        if (wsRef.current === ws) stopLiveSession();
      };

      ws.onerror = (err) => {
        console.error("Live API Error:", err);
        if (wsRef.current === ws) stopLiveSession();
      };
    } catch (error) {
      console.error("Failed to start live session:", error);
      stopLiveSession();
    }
  };

  const setupAudioInput = (stream: MediaStream) => {
    try {
      const audioContext = audioContextRef.current;
      if (!audioContext) return;
      
      const source = audioContext.createMediaStreamSource(stream);
      sourceRef.current = source;
      
      const processor = audioContext.createScriptProcessor(2048, 1, 1);
      processorRef.current = processor;
      
      processor.onaudioprocess = (e) => {
        if (wsRef.current?.readyState !== WebSocket.OPEN) return;
        
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmData = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
        }
        
        const base64 = encodePcmBase64(new Uint8Array(pcmData.buffer));
        wsRef.current.send(JSON.stringify({ audio: base64 }));
      };
      
      source.connect(processor);
      processor.connect(audioContext.destination);
    } catch (err) {
      console.error("Microphone access denied:", err);
      stopLiveSession();
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black flex flex-col transition-colors relative">
      <header className="p-6 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 dark:text-white rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors">
              <ChevronLeft size={24} />
            </button>
            <div>
              <h1 className="text-xl font-black dark:text-white uppercase">Case Vault</h1>
                  <div className="flex items-center gap-3">
                    <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest flex items-center gap-1">
                      <ShieldCheck size={10} /> Secure Identity • Vault Node
                    </p>
                    {isLiveActive && (
                      <div className="flex items-center gap-1.5 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20 animate-pulse">
                        <Volume2 size={10} className="text-blue-500" />
                        <span className="text-[8px] font-black text-blue-500 uppercase tracking-widest">Voice Link Active</span>
                      </div>
                    )}
                  </div>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={startLiveSession}
              disabled={isLiveConnecting}
              className={`p-3.5 rounded-2xl shadow-sm transition-all flex items-center gap-2 ${
                isLiveActive 
                ? 'bg-red-500 text-white animate-pulse' 
                : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:scale-105'
              }`}
            >
              {isLiveConnecting ? <Loader2 size={20} className="animate-spin" /> : (isLiveActive ? <MicOff size={20} /> : <Mic size={20} />)}
              {isLiveActive && <span className="text-[10px] font-black uppercase tracking-widest">Live Assistant</span>}
            </button>
            <ThemeToggle isDarkMode={isDarkMode} onToggle={onThemeToggle} />
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full p-6 space-y-6 pb-40">
        
        {/* Document Staging Area */}
        {stagedFiles.length > 0 && !isCameraActive && (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] p-6 shadow-xl space-y-6 animate-in slide-in-from-top-4">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-2xl">
                  <Database size={24} />
                </div>
                <div>
                  <h3 className="font-black text-sm uppercase dark:text-white tracking-tight">Vault Documents</h3>
                  <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">
                    {stagedFiles.length} item{stagedFiles.length !== 1 ? 's' : ''} staged for analysis
                  </p>
                </div>
              </div>
              <button 
                onClick={clearVault} 
                className="flex items-center gap-1.5 px-4 py-2 text-[9px] font-black text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl uppercase transition-colors"
              >
                <Trash2 size={12} /> Purge Vault
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {stagedFiles.map((file) => (
                <div key={file.id} className="relative group aspect-square rounded-3xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50">
                  {file.previewUrl ? (
                    <img src={file.previewUrl} alt="Preview" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-center">
                      <FileText size={24} className="text-zinc-400" />
                      <span className="text-[8px] font-black uppercase text-zinc-500 line-clamp-2">{file.file.name}</span>
                    </div>
                  )}
                  <button 
                    onClick={() => removeStagedFile(file.id)}
                    className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square flex flex-col items-center justify-center gap-2 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl text-zinc-400 hover:text-blue-500 hover:border-blue-500/50 transition-all hover:bg-blue-50/20"
              >
                <Plus size={24} />
                <span className="text-[9px] font-black uppercase tracking-widest">Add Files</span>
              </button>
            </div>

            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                <button 
                  onClick={() => performAnalysis("Summarize these documents briefly into bullet points.")}
                  disabled={isAnalyzing}
                  className="p-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200/50 dark:border-zinc-700/50 rounded-2xl text-[10px] font-black uppercase tracking-widest text-zinc-700 dark:text-zinc-200 hover:bg-blue-600 hover:text-white transition-all text-left flex items-center gap-2 group disabled:opacity-50"
                >
                  <Zap size={14} className="group-hover:animate-pulse" /> Summarize
                </button>
                <button 
                  onClick={() => performAnalysis("Draft a formal Case Brief synthesizing all documents.", true)}
                  disabled={isAnalyzing}
                  className="p-4 bg-zinc-900 dark:bg-zinc-100 border border-zinc-800 dark:border-zinc-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white dark:text-zinc-900 hover:scale-105 transition-all text-left flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-blue-500/10"
                >
                  <ClipboardCheck size={14} className="text-blue-400" /> Full Report
                </button>
                <button 
                  onClick={() => performAnalysis("List all parties and roles.")}
                  disabled={isAnalyzing}
                  className="p-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200/50 dark:border-zinc-700/50 rounded-2xl text-[10px] font-black uppercase tracking-widest text-zinc-700 dark:text-zinc-200 hover:bg-emerald-600 hover:text-white transition-all text-left flex items-center gap-2 disabled:opacity-50"
                >
                  <CheckCircle2 size={14} /> Parties List
                </button>
                <button 
                  onClick={() => performAnalysis("Identify contradictions or legal risks.")}
                  disabled={isAnalyzing}
                  className="p-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200/50 dark:border-zinc-700/50 rounded-2xl text-[10px] font-black uppercase tracking-widest text-zinc-700 dark:text-zinc-200 hover:bg-amber-600 hover:text-white transition-all text-left flex items-center gap-2 disabled:opacity-50"
                >
                  <AlertCircle size={14} /> Risk Audit
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Capture / Upload Selection */}
        {(!stagedFiles.length || !history.length) && !isCameraActive && (
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${stagedFiles.length > 0 ? 'opacity-50 scale-95' : ''}`}>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center border-4 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[3rem] p-12 text-center group cursor-pointer hover:border-blue-500/50 transition-all hover:bg-blue-50/50 dark:hover:bg-blue-900/5 h-[300px]"
            >
              <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-900 rounded-[1.5rem] flex items-center justify-center text-zinc-400 group-hover:text-blue-600 transition-all shadow-sm mb-6">
                <FileUp size={32} />
              </div>
              <h2 className="text-xl font-black dark:text-white uppercase tracking-tighter italic">Upload Docs</h2>
              <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-2">PDF, Text or Images</p>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".pdf,.txt,image/*" 
                multiple
                onChange={handleFileChange}
              />
            </div>

            <div 
              onClick={startCamera}
              className="flex flex-col items-center justify-center border-4 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[3rem] p-12 text-center group cursor-pointer hover:border-emerald-500/50 transition-all hover:bg-emerald-50/50 dark:hover:bg-emerald-900/5 h-[300px]"
            >
              <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-900 rounded-[1.5rem] flex items-center justify-center text-zinc-400 group-hover:text-emerald-600 transition-all shadow-sm mb-6">
                <Camera size={32} />
              </div>
              <h2 className="text-xl font-black dark:text-white uppercase tracking-tighter italic">Snap Document</h2>
              <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-2">Mobile Capture to Vault</p>
            </div>
          </div>
        )}

        {/* Camera Overlay */}
        {isCameraActive && (
          <div className="bg-black rounded-[3rem] overflow-hidden relative shadow-2xl h-[600px] flex flex-col border-4 border-zinc-800 animate-in zoom-in duration-300">
            <div className="absolute top-6 left-6 right-6 z-10 flex justify-between items-center">
              <span className="bg-emerald-600 text-white text-[9px] font-black uppercase px-3 py-1 rounded-full animate-pulse flex items-center gap-1">
                <RotateCw size={10} className="animate-spin-slow" /> Scan Active
              </span>
              <button onClick={stopCamera} className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md">
                <X size={20} />
              </button>
            </div>

            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover"
            />
            
            <div className="absolute bottom-10 left-0 right-0 flex justify-center items-center gap-8">
              <button 
                onClick={capturePhoto}
                className="w-20 h-20 bg-white rounded-full border-8 border-white/30 active:scale-95 transition-all shadow-2xl shadow-white/20 flex items-center justify-center group"
              >
                <div className="w-14 h-14 border-2 border-zinc-900 rounded-full group-hover:bg-zinc-100 transition-colors" />
              </button>
            </div>

            {cameraError && (
              <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-8 text-center">
                 <AlertCircle size={40} className="text-red-500 mb-4" />
                 <p className="text-white text-sm font-bold">{cameraError}</p>
                 <button onClick={stopCamera} className="mt-4 px-6 py-2 bg-white text-black font-black uppercase text-[10px] rounded-full">Dismiss</button>
              </div>
            )}
            
            <canvas ref={canvasRef} className="hidden" />
          </div>
        )}

        {/* Intelligence Feed */}
        {history.length > 0 && (
          <div className="flex-1 space-y-6">
            {history.map((msg, i) => {
              if (!msg.content && i !== history.length - 1) return null;
              
              return (
                <div 
                  key={i} 
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}
                >
                  <div className={`max-w-[85%] p-6 rounded-[2rem] relative group ${
                    msg.role === 'user' 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 dark:text-zinc-100 shadow-xl'
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest opacity-60">
                        {msg.role === 'user' ? <UserIcon size={12} /> : <Bot size={12} />}
                        {msg.role === 'user' ? 'Advocate Query' : 'Juritix AI'}
                      </div>
                      {msg.role === 'ai' && msg.content && (
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => downloadAnalysisResults(msg.content, msg.isReport ? "Structured Brief" : "Analysis")}
                            className="p-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-blue-600 hover:text-white rounded-lg transition-all"
                            title="Download Report (.txt)"
                          >
                            <Download size={14} />
                          </button>
                          <button 
                            onClick={() => printReport(msg.content)}
                            className="p-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-600 hover:text-white rounded-lg transition-all"
                            title="Print Report"
                          >
                            <Printer size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                    
                    {!msg.content && msg.role === 'ai' ? (
                      <div className="flex items-center gap-3 py-2">
                        <Loader2 size={16} className="text-blue-600 animate-spin" />
                        <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Synthesizing...</span>
                      </div>
                    ) : (
                      <div className="text-sm font-medium leading-relaxed whitespace-pre-wrap">
                        {msg.content}
                      </div>
                    )}
                    
                    {msg.role === 'ai' && msg.content && (
                      <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                         <span className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">
                            Context: {stagedFiles.length} files
                         </span>
                         <div className="flex gap-3">
                            <button 
                              onClick={() => downloadAnalysisResults(msg.content, msg.isReport ? "Structured Brief" : "Analysis")}
                              className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-blue-600 hover:underline hover:scale-105 transition-transform"
                            >
                              <Download size={12} /> Download Report
                            </button>
                         </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>
        )}
      </div>

      {/* Floating Chat Input & Bottom Controls */}
      {stagedFiles.length > 0 && !isCameraActive && (
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-zinc-50 dark:from-black via-zinc-50/80 dark:via-black/80 to-transparent pointer-events-none">
          <div className="max-w-4xl mx-auto w-full pointer-events-auto space-y-4">
            <div className="relative group">
              <div className="absolute inset-0 bg-blue-600/10 blur-2xl rounded-full opacity-0 group-focus-within:opacity-100 transition-opacity" />
              <div className="relative flex items-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] p-2 shadow-2xl">
                <Bot className="ml-4 text-zinc-400" size={20} />
                <input 
                  value={chatQuery}
                  onChange={(e) => setChatQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !isAnalyzing && performAnalysis()}
                  placeholder="Query your vault documents..."
                  className="flex-1 px-4 py-4 bg-transparent outline-none dark:text-white text-sm font-bold disabled:opacity-50"
                  disabled={isAnalyzing}
                />
                <button 
                  onClick={() => performAnalysis()}
                  disabled={!chatQuery.trim() || isAnalyzing}
                  className="p-4 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-all disabled:opacity-50 active:scale-95"
                >
                  {isAnalyzing ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>
        {`
          .animate-spin-slow { animation: spin 3s linear infinite; }
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default CaseVault;
