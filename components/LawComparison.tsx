
import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  Search, 
  RefreshCw, 
  Loader2, 
  Zap, 
  AlertCircle,
  Copy,
  Printer,
  Table,
  Layers,
  ArrowRight,
  Book
} from 'lucide-react';
import { ThemeToggle } from '../App';
import { compareLawSections } from '../services/geminiService';

interface LawComparisonProps {
  onBack: () => void;
  isDarkMode: boolean;
  onThemeToggle: () => void;
}

const COMMON_MAPPINGS = [
  { ipc: "302", bns: "101", title: "Murder", category: "Body" },
  { ipc: "307", bns: "109", title: "Attempt to Murder", category: "Body" },
  { ipc: "375/376", bns: "63/64", title: "Rape", category: "Women/Children" },
  { ipc: "378/379", bns: "303(2)", title: "Theft", category: "Property" },
  { ipc: "390/392", bns: "309", title: "Robbery", category: "Property" },
  { ipc: "405/406", bns: "316", title: "Criminal Breach of Trust", category: "Property" },
  { ipc: "420", bns: "318(4)", title: "Cheating", category: "Property" },
  { ipc: "499/500", bns: "356", title: "Defamation", category: "Misc" },
  { ipc: "124A", bns: "152", title: "Sedition (New: Sovereignty)", category: "State" },
  { ipc: "141/143", bns: "189", title: "Unlawful Assembly", category: "Public Peace" },
];

const LawComparison: React.FC<LawComparisonProps> = ({ onBack, isDarkMode, onThemeToggle }) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'terminal' | 'registry'>('terminal');

  const handleCompare = async (customQuery?: string) => {
    const activeQuery = customQuery || query;
    if (!activeQuery.trim()) return;
    setIsSearching(true);
    setResult(null);
    setViewMode('terminal');
    try {
      const mapping = await compareLawSections(activeQuery);
      setResult(mapping);
    } catch (err) {
      alert("Transition Node Failure: Unable to map sections.");
    } finally {
      setIsSearching(false);
    }
  };

  const copyResult = () => {
    if (result) {
      navigator.clipboard.writeText(result);
      alert("Mapping copied.");
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black flex flex-col transition-colors">
      <header className="p-6 flex items-center justify-between bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 dark:text-white rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900">
            <ChevronLeft size={24} />
          </button>
          <div>
            <h1 className="text-xl font-black dark:text-white uppercase italic tracking-tight">Law Bridge</h1>
            <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest flex items-center gap-1">
              <RefreshCw size={10} className="animate-spin-slow" /> 511 IPC ↔ 358 BNS Matrix
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <div className="bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl flex">
              <button 
                onClick={() => setViewMode('terminal')}
                className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${viewMode === 'terminal' ? 'bg-white dark:bg-zinc-800 shadow-sm text-blue-600' : 'text-zinc-400'}`}
              >
                Terminal
              </button>
              <button 
                onClick={() => setViewMode('registry')}
                className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${viewMode === 'registry' ? 'bg-white dark:bg-zinc-800 shadow-sm text-blue-600' : 'text-zinc-400'}`}
              >
                Registry
              </button>
           </div>
           <ThemeToggle isDarkMode={isDarkMode} onToggle={onThemeToggle} />
        </div>
      </header>

      <div className="flex-1 p-6 space-y-8 max-w-5xl mx-auto w-full pb-32">
        
        {viewMode === 'terminal' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] p-8 shadow-xl space-y-6 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-5">
                  <Table size={120} />
               </div>
               
               <div className="space-y-2 relative z-10">
                <label className="text-[10px] font-black uppercase text-zinc-400 tracking-[0.3em] ml-1">Cross-Reference Search</label>
                <div className="relative group">
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                  <input 
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCompare()}
                    placeholder="Enter Section, Crime, or Chapter (e.g., IPC 378, Murder, Chapter 16)..."
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-transparent focus:border-blue-500/30 rounded-2xl pl-14 pr-4 py-5 outline-none font-bold text-base dark:text-white transition-all shadow-inner"
                  />
                </div>
              </div>

              <div className="flex gap-3 relative z-10">
                <button 
                  onClick={() => handleCompare()}
                  disabled={isSearching || !query.trim()}
                  className="flex-1 py-5 bg-blue-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-blue-600/20 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSearching ? <Loader2 size={18} className="animate-spin" /> : <Zap size={18} />}
                  {isSearching ? "Neural Mapping..." : "Initialize Transition Map"}
                </button>
              </div>
            </div>

            {isSearching && (
              <div className="py-20 flex flex-col items-center justify-center space-y-6 text-center">
                 <div className="w-16 h-16 bg-blue-600/10 rounded-2xl flex items-center justify-center text-blue-600 border border-blue-600/20 animate-pulse">
                    <RefreshCw size={32} className="animate-spin-slow" />
                 </div>
                 <div className="space-y-1">
                    <h3 className="text-xl font-black dark:text-white uppercase tracking-tighter italic">Mapping Delta</h3>
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Scanning 511 IPC nodes → Synthesizing BNS equivalents</p>
                 </div>
              </div>
            )}

            {result && (
              <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    <label className="text-[10px] font-black uppercase text-zinc-400 tracking-[0.3em]">Transition Logic Output</label>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={copyResult} className="p-2 text-zinc-400 hover:text-blue-600 transition-colors"><Copy size={16} /></button>
                  </div>
                </div>

                <div className="dark-table-container">
                  <div className="overflow-x-auto">
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <div className="text-sm font-medium leading-relaxed">
                        <div dangerouslySetInnerHTML={{ __html: formatResultToTable(result) }} />
                      </div>
                    </div>
                  </div>
                  <div className="mt-8 pt-6 border-t border-zinc-800 flex items-center gap-3">
                     <AlertCircle size={16} className="text-amber-500" />
                     <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest leading-relaxed">
                       Note: 153 IPC sections have been streamlined or modified. Always cross-verify punishment markers.
                     </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {viewMode === 'registry' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 px-2">
              <div className="space-y-1">
                <h2 className="text-2xl font-black dark:text-white uppercase tracking-tighter italic">Common Transition Registry</h2>
                <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Instant lookup for high-frequency legal nodes</p>
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                <div className="px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-blue-500/10">
                   511 Sections Tracked
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {COMMON_MAPPINGS.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => { setQuery(`IPC ${item.ipc}`); handleCompare(`IPC ${item.ipc}`); }}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-[2rem] text-left group hover:border-blue-500 hover:shadow-xl transition-all active:scale-[0.98]"
                >
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[8px] font-black bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded uppercase tracking-tighter text-zinc-500 group-hover:text-blue-600 transition-colors">
                      {item.category}
                    </span>
                    <Layers size={14} className="text-zinc-300 group-hover:text-blue-500 transition-colors" />
                  </div>
                  <h4 className="font-black dark:text-white text-sm uppercase mb-3 leading-tight tracking-tight group-hover:text-blue-600 transition-colors">
                    {item.title}
                  </h4>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-zinc-50 dark:bg-zinc-800/50 p-3 rounded-xl border border-transparent group-hover:border-blue-500/10">
                      <span className="block text-[8px] font-black text-zinc-400 uppercase mb-1">IPC</span>
                      <span className="font-black text-xs dark:text-white">{item.ipc}</span>
                    </div>
                    <ArrowRight size={14} className="text-zinc-300" />
                    <div className="flex-1 bg-blue-50 dark:bg-blue-900/10 p-3 rounded-xl border border-blue-500/10 group-hover:bg-blue-600 group-hover:text-white transition-all">
                      <span className="block text-[8px] font-black text-blue-400 uppercase mb-1 group-hover:text-blue-100">BNS</span>
                      <span className="font-black text-xs group-hover:text-white">{item.bns}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="bg-zinc-900 p-10 rounded-[3rem] text-center space-y-6 relative overflow-hidden group">
               <div className="absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />
               <Book size={48} className="mx-auto text-blue-500 mb-2" />
               <div className="space-y-2">
                 <h3 className="text-xl font-black text-white uppercase tracking-tighter italic">Browse Full Chapters</h3>
                 <p className="text-zinc-400 text-xs font-medium max-w-sm mx-auto leading-relaxed">
                   Enter a chapter number in the terminal to view complete cross-references for that legal category.
                 </p>
               </div>
               <button 
                onClick={() => setViewMode('terminal')}
                className="px-8 py-4 bg-white text-black rounded-2xl font-black uppercase text-[10px] tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl"
               >
                 Launch Terminal
               </button>
            </div>
          </div>
        )}
      </div>

      <style>
        {`
          .animate-spin-slow { animation: spin 4s linear infinite; }
          @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          
          /* Specialized Darker Table UI */
          .dark-table-container {
            background-color: #0c0e12;
            padding: 2rem;
            border: 4px dashed #1a1e26;
            border-radius: 1.5rem;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          }

          .law-table { 
            width: 100%; 
            border-collapse: collapse; 
            background-color: #0c0e12;
          }
          
          .law-table th { 
            text-align: left; 
            padding: 1rem; 
            font-size: 11px; 
            text-transform: uppercase; 
            letter-spacing: 0.1em; 
            color: #4b5563; 
            border-bottom: 1px solid #1a1e26;
            font-weight: 800;
          }
          
          .law-table td { 
            padding: 1.5rem 1rem; 
            border-bottom: 1px solid #1a1e26; 
            font-size: 14px; 
            color: #d1d5db; 
            vertical-align: top; 
            font-weight: 500;
          }

          /* Highlight the Ref columns */
          .law-table td:nth-child(1), .law-table td:nth-child(3) {
            color: #9ca3af;
            font-weight: 700;
          }

          /* Bold markers handling from AI output */
          .law-table strong, .law-table b {
            color: #f3f4f6;
            font-weight: 800;
          }

          /* Theme adjustment overrides */
          .light .dark-table-container {
            border-color: #000;
            background-color: #0c0e12; /* Keep it dark as requested even in light mode */
          }
        `}
      </style>
    </div>
  );
};

function formatResultToTable(md: string) {
  // Simple markdown table parser with bold support
  const lines = md.split('\n').filter(l => l.includes('|'));
  if (lines.length < 2) return `<div class="p-6 bg-zinc-900 rounded-[2rem] text-zinc-400 font-medium leading-relaxed">${md.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</div>`;

  const rows = lines.map(line => {
    return line.split('|').map(cell => cell.trim()).filter(cell => cell !== '');
  });

  const dataRows = rows.filter(row => !row[0].includes('---'));
  const header = dataRows[0];
  const body = dataRows.slice(1);

  const processContent = (text: string) => {
    return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  };

  return `
    <table class="law-table">
      <thead>
        <tr>${header.map(h => `<th>${processContent(h)}</th>`).join('')}</tr>
      </thead>
      <tbody>
        ${body.map(row => `<tr>${row.map(c => `<td>${processContent(c)}</td>`).join('')}</tr>`).join('')}
      </tbody>
    </table>
  `;
}

export default LawComparison;
