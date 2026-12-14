
import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  ExternalLink, 
  ChevronRight, 
  Construction, 
  Search, 
  MonitorPlay,
  Calendar,
  FileText,
  Activity,
  Zap
} from 'lucide-react';
import { LegalResource } from '../types';
import { ThemeToggle } from '../App';

interface ResourcesListProps {
  title: string;
  onBack: () => void;
  onThemeToggle: () => void;
  isDarkMode: boolean;
  resources: LegalResource[];
  stateOverride?: string;
}

const ResourcesList: React.FC<ResourcesListProps> = ({ title, onBack, onThemeToggle, isDarkMode, resources, stateOverride }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentBoard, setCurrentBoard] = useState({ court: '01', item: '24', type: 'Fresh' });

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBoard(prev => ({
        ...prev,
        item: (parseInt(prev.item) + (Math.random() > 0.8 ? 1 : 0)).toString()
      }));
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const isMaintenance = stateOverride && resources.length === 0 && title.includes('High Court');

  const filteredResources = resources.filter(res => 
    res.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (res.category && res.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black flex flex-col transition-colors">
      <header className="p-6 flex flex-col gap-4 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack} 
              className="p-2 dark:text-white transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-full"
            >
              <ChevronLeft size={24} />
            </button>
            <div className="flex flex-col">
              <h1 className="text-xl font-black dark:text-white tracking-tight uppercase leading-none">{title}</h1>
              <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mt-1">Resource Index Node</p>
            </div>
          </div>
          <ThemeToggle isDarkMode={isDarkMode} onToggle={onThemeToggle} />
        </div>

        {!isMaintenance && (
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-blue-600 transition-colors" size={18} />
            <input 
              type="text"
              placeholder="Filter resources (e.g. Cause List, Status)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-100 dark:bg-zinc-900 border border-transparent focus:border-blue-500/50 rounded-2xl pl-12 pr-4 py-3.5 text-xs font-bold outline-none transition-all dark:text-white"
            />
          </div>
        )}
      </header>

      {isMaintenance ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-700">
          <div className="w-24 h-24 bg-zinc-100 dark:bg-zinc-900 rounded-[2.5rem] flex items-center justify-center text-zinc-400 mb-6 border border-zinc-200 dark:border-zinc-800">
            <Construction size={48} className="text-blue-600" />
          </div>
          <h2 className="text-2xl font-black dark:text-white uppercase tracking-tighter italic mb-3">Core Resource Maintenance</h2>
          <p className="text-zinc-500 text-sm max-w-xs mx-auto leading-relaxed">
            High Court indexing for <span className="text-blue-600 font-bold">{stateOverride}</span> is undergoing neural calibration. Real-time resource links will be available shortly.
          </p>
          <button 
            onClick={onBack}
            className="mt-8 px-8 py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl"
          >
            Return to Dashboard
          </button>
        </div>
      ) : (
        <div className="flex-1 p-6 space-y-8 pb-12 overflow-y-auto no-scrollbar">
          
          {/* Featured: Display Board UI */}
          <section className="animate-in slide-in-from-top-4 duration-500">
            <div className="bg-zinc-900 text-white rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden group border border-zinc-800">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                <MonitorPlay size={100} />
              </div>
              <div className="relative z-10 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity size={16} className="text-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">Live Display Board</span>
                  </div>
                  <span className="bg-emerald-500/10 text-emerald-500 text-[8px] font-black px-2 py-0.5 rounded border border-emerald-500/20 uppercase tracking-widest">Connected</span>
                </div>
                
                <div className="flex items-center gap-12">
                  <div className="space-y-1">
                    <span className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest">Court No.</span>
                    <span className="text-5xl font-black tracking-tighter italic">{currentBoard.court}</span>
                  </div>
                  <div className="h-12 w-px bg-zinc-800" />
                  <div className="space-y-1">
                    <span className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest">Item No.</span>
                    <span className="text-5xl font-black tracking-tighter italic text-blue-500">{currentBoard.item}</span>
                  </div>
                  <div className="space-y-1 ml-auto text-right">
                    <span className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest">List Type</span>
                    <span className="block text-lg font-black uppercase italic text-zinc-300">{currentBoard.type}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-800 flex items-center justify-between">
                  <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest leading-relaxed">
                    Note: This is a simulated real-time feed based on current listed cause lists.
                  </p>
                  <button className="flex items-center gap-2 text-[9px] font-black uppercase text-blue-500 hover:underline">
                    Full Board View <ExternalLink size={10} />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Categorized Resource List */}
          <div className="space-y-8">
            {['Tracking', 'Listing', 'Judgments', 'Real-time', 'Filing', 'Virtual', 'Main'].map(cat => {
              const catResources = filteredResources.filter(r => r.category === cat || (!r.category && cat === 'Main'));
              if (catResources.length === 0) return null;

              return (
                <div key={cat} className="space-y-4 animate-in fade-in duration-700">
                  <label className="text-[10px] font-black uppercase text-zinc-400 tracking-[0.3em] px-1 flex items-center gap-2">
                    {cat === 'Tracking' && <Activity size={10} />}
                    {cat === 'Listing' && <Calendar size={10} />}
                    {cat === 'Judgments' && <FileText size={10} />}
                    {cat === 'Real-time' && <Zap size={10} />}
                    {cat} Nodes
                  </label>
                  <div className="grid grid-cols-1 gap-4">
                    {catResources.map((res, idx) => (
                      <a
                        key={idx}
                        href={res.url}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full flex items-center justify-between p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl group transition-all hover:border-blue-500 hover:shadow-2xl hover:-translate-y-1 active:scale-[0.98]"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-zinc-50 dark:bg-zinc-800 rounded-2xl flex items-center justify-center text-zinc-400 group-hover:text-blue-600 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 transition-all shadow-inner">
                            <ExternalLink size={20} />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-black text-zinc-900 dark:text-zinc-100 tracking-tight text-sm uppercase italic leading-none group-hover:text-blue-600 transition-colors">
                              {res.title}
                            </span>
                            <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest mt-1 group-hover:text-blue-400 transition-colors">
                              Official Access Link
                            </span>
                          </div>
                        </div>
                        <ChevronRight size={22} className="text-zinc-300 dark:text-zinc-700 group-hover:text-blue-600 transition-colors" />
                      </a>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {filteredResources.length === 0 && !isMaintenance && (
            <div className="py-20 text-center opacity-30">
              <p className="text-sm font-bold uppercase tracking-widest">No matching resources found</p>
            </div>
          )}
        </div>
      )}

      <footer className="p-8 text-center bg-white dark:bg-black border-t border-zinc-200 dark:border-zinc-800 mt-auto">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] dark:text-white opacity-30 italic">Juritix Intelligence Core • SC/HC Monitoring Node</p>
      </footer>
    </div>
  );
};

export default ResourcesList;
