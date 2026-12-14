
import React, { useState, useRef, useEffect } from 'react';
import { 
  ChevronLeft, 
  Upload, 
  FileText, 
  Bot, 
  Loader2, 
  Sparkles, 
  X, 
  Zap, 
  Download, 
  Plus, 
  Trash2,
  MessageSquare,
  Database,
  Send,
  FileCode,
  Highlighter,
  Image as ImageIcon,
  LayoutGrid,
  Shield,
  FileSearch,
  Users,
  Share2,
  Bell,
  PanelRightClose,
  PanelRightOpen,
  PanelLeftClose,
  PanelLeftOpen,
  Save,
  Check
} from 'lucide-react';
import { ThemeToggle } from '../App';
import { WorkspaceFile, Annotation, CollaborationSession } from '../types';
import { PersistenceService } from '../services/persistenceService';

interface WorkspaceProps {
  onBack: () => void;
  isDarkMode: boolean;
  onThemeToggle: () => void;
}

const TextViewer: React.FC<{ url: string }> = ({ url }) => {
  const [content, setContent] = useState<string>("Loading text content...");

  useEffect(() => {
    fetch(url)
      .then(res => res.text())
      .then(text => setContent(text))
      .catch(() => setContent("Error loading document content."));
  }, [url]);

  return (
    <div className="w-full h-full p-10 overflow-y-auto bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 font-mono text-sm leading-relaxed whitespace-pre-wrap selection:bg-blue-500/30">
      {content}
    </div>
  );
};

const Workspace: React.FC<WorkspaceProps> = ({ onBack, isDarkMode, onThemeToggle }) => {
  const [files, setFiles] = useState<WorkspaceFile[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [chatQuery, setChatQuery] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'ai'; content: string }[]>([]);
  const [activeAnnotationMode, setActiveAnnotationMode] = useState<'none' | 'comment' | 'highlight' | 'flag'>('none');
  const [isAiAgentOpen, setIsAiAgentOpen] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [savedFileIds, setSavedFileIds] = useState<Set<string>>(new Set());

  // Collaboration States
  const [session, setSession] = useState<CollaborationSession | null>(null);
  const [notifications, setNotifications] = useState<{id: string, text: string}[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  const selectedFile = files.find(f => f.id === selectedFileId);
  const userName = localStorage.getItem('juritix-user-name') || 'Advocate';

  useEffect(() => {
    const vaulted = PersistenceService.getWorkspaceVault();
    if (vaulted.length > 0) {
      setFiles(vaulted);
      setSavedFileIds(new Set(vaulted.map(f => f.id)));
      setHasSubmitted(true);
      if (vaulted[0]) setSelectedFileId(vaulted[0].id);
    }
  }, []);

  const initializeSession = (id?: string) => {
    const sessionId = id || Math.random().toString(36).substr(2, 9);
    setSession({
      sessionId,
      activeUsers: [userName, 'Adv. Vikram', 'Adv. S. Gupta'],
      lastSync: new Date().toISOString()
    });
    addNotification(`Connected to Live Node: ${sessionId}`);
  };

  const addNotification = (text: string) => {
    const id = Math.random().toString(36).substr(2, 5);
    setNotifications(prev => [...prev, { id, text }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  const handleShare = () => {
    if (!session) initializeSession();
    const shareUrl = `${window.location.origin}${window.location.pathname}?session=${session?.sessionId || 'active-node'}`;
    navigator.clipboard.writeText(shareUrl);
    addNotification("Live Preview Link Copied to Clipboard!");
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = error => reject(error);
    });
  };

  const addFile = async (file: File) => {
    const base64 = await convertFileToBase64(file);
    const id = Math.random().toString(36).substr(2, 9);
    const isImage = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf';
    const isText = file.type === 'text/plain';
    
    const previewUrl = (isImage || isPdf || isText) ? URL.createObjectURL(file) : null;
    
    const newFile: WorkspaceFile = {
      id,
      file,
      base64,
      previewUrl,
      type: file.type,
      annotations: []
    };
    
    setFiles(prev => [...prev, newFile]);
    if (!selectedFileId) setSelectedFileId(id);
  };

  const handleSaveLocal = (file: WorkspaceFile) => {
    PersistenceService.saveWorkspaceFile(file);
    setSavedFileIds(prev => new Set(Array.from(prev).concat(file.id)));
    addNotification(`${file.file.name} saved to local vault.`);
  };

  const handleDeleteFile = (id: string) => {
    PersistenceService.deleteWorkspaceFile(id);
    setFiles(prev => prev.filter(f => f.id !== id));
    setSavedFileIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    if (selectedFileId === id) setSelectedFileId(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      for (const file of Array.from(e.target.files) as File[]) await addFile(file);
    }
  };

  const runGroundedAI = async (mode: 'chat' | 'summary') => {
    if (!selectedFile) return;
    const promptText = mode === 'summary' 
      ? "Synthesize a grounded legal summary of this file. Sections: PARTIES, ARGUMENTS, DATES. Be strict." 
      : chatQuery;

    if (!promptText.trim()) return;

    setIsAnalyzing(true);
    if (mode === 'chat') setChatHistory(prev => [...prev, { role: 'user', content: promptText }]);
    
    try {
      const response = await fetch('/api/gemini/workspace-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          file: { base64: selectedFile.base64, mimeType: selectedFile.type },
          prompt: promptText,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Neural Interface Error.");
      }

      const aiResponse = data.text || "No insights found in grounding matrix.";
      setChatHistory(prev => [...prev, { role: 'ai', content: aiResponse }]);
      if (mode === 'chat') setChatQuery('');
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'ai', content: "Neural Interface Error." }]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black flex flex-col transition-colors overflow-hidden h-screen relative">
      <div className="fixed top-20 right-6 z-[60] flex flex-col gap-2">
        {notifications.map(n => (
          <div key={n.id} className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-right duration-300">
            <Bell size={16} className="text-blue-500 animate-bounce" />
            <span className="text-[10px] font-black uppercase tracking-widest">{n.text}</span>
          </div>
        ))}
      </div>

      <header className="p-4 flex items-center justify-between bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 z-30">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 dark:text-white rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors">
            <ChevronLeft size={24} />
          </button>
          
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className={`p-2 rounded-xl transition-all ${isSidebarOpen ? 'bg-blue-600 text-white' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'}`}
          >
            {isSidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
          </button>

          <div className="flex flex-col">
            <h1 className="text-lg font-black dark:text-white tracking-tighter uppercase italic leading-none flex items-center gap-2">Workspace</h1>
            <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-1">
              <Database size={8} /> Node Active • {files.length} Docs
            </p>
          </div>
        </div>
        
        <div className="flex gap-3 items-center">
          <button onClick={() => fileInputRef.current?.click()} className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all"><Plus size={20} /></button>
          <button onClick={handleShare} className="flex items-center gap-2 px-4 py-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl"><Share2 size={16} /> Share</button>
          <button onClick={() => setIsAiAgentOpen(!isAiAgentOpen)} className={`p-2 rounded-xl transition-all ${isAiAgentOpen ? 'bg-blue-600 text-white' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'}`}>{isAiAgentOpen ? <PanelRightClose size={20} /> : <PanelRightOpen size={20} />}</button>
          <ThemeToggle isDarkMode={isDarkMode} onToggle={onThemeToggle} />
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {isSidebarOpen && (
          <aside className="w-64 bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 flex flex-col p-4 space-y-4 overflow-y-auto animate-in slide-in-from-left duration-300">
            <label className="text-[9px] font-black uppercase text-zinc-400 tracking-widest">Inventory</label>
            <div className="space-y-2">
              {files.map(f => (
                <div key={f.id} className="relative group">
                  <button 
                    onClick={() => setSelectedFileId(f.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-2xl border transition-all text-left ${selectedFileId === f.id ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-zinc-50 dark:bg-zinc-900 border-transparent text-zinc-500 hover:border-zinc-200'}`}
                  >
                    <div className={`p-2 rounded-lg ${selectedFileId === f.id ? 'bg-white/20' : 'bg-zinc-200 dark:bg-zinc-800'}`}>
                      <FileSearch size={14} />
                    </div>
                    <span className="block text-[10px] font-black uppercase truncate tracking-tight">{f.file.name}</span>
                  </button>
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 hidden group-hover:flex gap-1">
                    <button onClick={(e) => { e.stopPropagation(); handleSaveLocal(f); }} className={`p-1.5 rounded-lg text-white ${savedFileIds.has(f.id) ? 'bg-emerald-500' : 'bg-zinc-800'}`}>
                      {savedFileIds.has(f.id) ? <Check size={12} /> : <Save size={12} />}
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handleDeleteFile(f.id); }} className="p-1.5 bg-zinc-800 hover:bg-red-600 rounded-lg text-white"><Trash2 size={12} /></button>
                  </div>
                </div>
              ))}
            </div>
            <input type="file" ref={fileInputRef} className="hidden" multiple accept="image/*,.pdf,.txt" onChange={handleFileUpload} />
          </aside>
        )}

        <main className="flex-1 bg-zinc-50 dark:bg-black relative flex flex-col p-6 overflow-y-auto">
          {selectedFile ? (
            <div className="max-w-4xl mx-auto w-full h-full flex flex-col space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  <button onClick={() => setActiveAnnotationMode('highlight')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${activeAnnotationMode === 'highlight' ? 'bg-amber-500 text-white shadow-lg' : 'bg-white dark:bg-zinc-900 border'}`}><Highlighter size={14} /> Highlight</button>
                </div>
                <button onClick={() => { if(!hasSubmitted) setHasSubmitted(true); runGroundedAI('summary'); }} disabled={isAnalyzing} className="flex items-center gap-2 px-5 py-2.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl disabled:opacity-50"><Zap size={14} className="text-blue-500" /> Grounded Analysis</button>
              </div>
              <div className={`relative flex-1 bg-white dark:bg-zinc-900 rounded-[2.5rem] shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex items-center justify-center`}>
                {selectedFile.previewUrl ? (
                  selectedFile.type === 'application/pdf' ? <iframe src={selectedFile.previewUrl} className="w-full h-full border-none" /> : selectedFile.type === 'text/plain' ? <TextViewer url={selectedFile.previewUrl} /> : <img src={selectedFile.previewUrl} className="w-full h-auto object-contain max-h-full" />
                ) : <div className="text-zinc-400 font-black uppercase text-xs">Preview Node Unavailable</div>}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 opacity-40">
               <div className="w-24 h-24 bg-zinc-100 dark:bg-zinc-900 rounded-[2.5rem] flex items-center justify-center text-zinc-400 border"><LayoutGrid size={48} /></div>
               <h3 className="text-2xl font-black dark:text-white uppercase tracking-tighter">Workspace Idle</h3>
            </div>
          )}
        </main>

        {isAiAgentOpen && (
          <aside className="w-80 bg-white dark:bg-zinc-950 border-l border-zinc-200 dark:border-zinc-800 flex flex-col z-20 animate-in slide-in-from-right duration-300">
            <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-[10px] font-black uppercase text-zinc-400 tracking-widest flex items-center gap-2"><Bot size={14} className="text-blue-600" /> Neural Insight</h3>
              <button onClick={() => setIsAiAgentOpen(false)} className="p-1"><X size={14} /></button>
            </div>
            {!hasSubmitted ? <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4 opacity-50"><Shield size={32} /><p className="text-[9px] font-black uppercase tracking-widest">Ground workspace to initiate insight</p></div> : (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
                  {chatHistory.map((msg, i) => <div key={i} className={`flex flex-col space-y-2 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}><div className={`p-4 rounded-2xl text-[11px] font-medium leading-relaxed max-w-[90%] ${msg.role === 'user' ? 'bg-blue-600 text-white shadow-lg' : 'bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800'}`}>{msg.content}</div></div>)}
                  <div ref={chatEndRef} />
                </div>
                <div className="p-4 bg-zinc-50 dark:bg-black border-t">
                  <div className="relative group">
                    <textarea value={chatQuery} onChange={(e) => setChatQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), runGroundedAI('chat'))} placeholder="Query grounding matrix..." className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 pr-12 text-xs font-bold outline-none h-20" />
                    <button onClick={() => runGroundedAI('chat')} disabled={isAnalyzing || !chatQuery.trim() || !selectedFile} className="absolute right-3 bottom-3 p-2 bg-blue-600 text-white rounded-xl shadow-lg disabled:opacity-50">{isAnalyzing ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}</button>
                  </div>
                </div>
              </>
            )}
          </aside>
        )}
      </div>
    </div>
  );
};

export default Workspace;
