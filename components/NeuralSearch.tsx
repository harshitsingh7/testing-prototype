
import React, { useState } from 'react';
import { ChevronLeft, Search, Database, MessageSquare, BookOpen, Loader2, Sparkles } from 'lucide-react';
import { ThemeToggle } from '../App';

interface NeuralSearchProps {
  onBack: () => void;
  onThemeToggle: () => void;
  isDarkMode: boolean;
}

const NeuralSearch: React.FC<NeuralSearchProps> = ({ onBack, onThemeToggle, isDarkMode }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ answer: string; citations: string[] } | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setIsSearching(true);
    setResults(null);

    try {
      const response = await fetch('/api/gemini/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Error accessing neural core.");
      }

      const text: string = data.text || "";
      const [answer, citationsPart] = text.split(/CITATIONS:?/i);
      const citations = citationsPart ? citationsPart.trim().split('\n').filter(l => l.trim()) : [];
      
      setResults({ answer: answer.trim(), citations });
    } catch (error) {
      console.error(error);
      alert("Error accessing neural core.");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black flex flex-col transition-colors">
      <header className="p-6 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 dark:text-white rounded-full"><ChevronLeft size={24} /></button>
            <div>
              <h1 className="text-xl font-black dark:text-white uppercase">Neural Search</h1>
              <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest flex items-center gap-1">
                <Database size={10} /> Research RAG Engine
              </p>
            </div>
          </div>
          <ThemeToggle isDarkMode={isDarkMode} onToggle={onThemeToggle} />
        </div>
      </header>

      <div className="flex-1 p-6 space-y-6 max-w-2xl mx-auto w-full pb-24">
        <div className="relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-blue-600 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Ask a legal question (e.g., Right to privacy in India)..." 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 dark:text-white pl-14 pr-4 py-5 rounded-[2rem] outline-none transition-all text-base font-medium shadow-xl"
          />
        </div>

        {!results && !isSearching && (
          <div className="py-20 text-center opacity-30 space-y-4">
            <Database size={48} className="mx-auto" />
            <p className="text-xs font-bold uppercase tracking-widest">Query the Judicial Archive</p>
          </div>
        )}

        {isSearching && (
          <div className="py-20 text-center space-y-4">
            <Loader2 size={32} className="mx-auto text-blue-600 animate-spin" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600">Simulating RAG Pipeline...</p>
          </div>
        )}

        {results && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-4">
              <div className="flex items-center gap-2 text-[10px] font-black text-blue-600 uppercase tracking-widest">
                <Sparkles size={14} /> Intelligence Response
              </div>
              <p className="text-sm leading-relaxed dark:text-zinc-300 font-medium">
                {results.answer}
              </p>
            </div>

            {results.citations.length > 0 && (
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-4">Source Citations</label>
                <div className="space-y-2">
                  {results.citations.map((cite, i) => (
                    <div key={i} className="bg-zinc-100 dark:bg-zinc-800/50 p-4 rounded-2xl flex items-center gap-3 border border-transparent hover:border-blue-500/20 transition-all">
                      <BookOpen size={16} className="text-zinc-400" />
                      <span className="text-[11px] font-bold dark:text-zinc-200">{cite}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default NeuralSearch;
