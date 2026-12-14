import React, { useState } from 'react';
import { 
  ChevronLeft, 
  User, 
  MapPin, 
  ShieldCheck, 
  Save, 
  Loader2, 
  CheckCircle2,
  LogOut,
  Database,
  Zap,
  IdCard,
  Cpu,
  Globe
} from 'lucide-react';
import { ThemeToggle } from '../App';
import { PersistenceService } from '../services/persistenceService';

interface UserProfileProps {
  onBack: () => void;
  isDarkMode: boolean;
  onThemeToggle: () => void;
  userName: string;
  selectedState: string;
  onUpdate: (name: string, state: string, barId: string) => void;
}

const INDIAN_JURISDICTIONS = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", 
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", 
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", 
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", 
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", 
  "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar", 
  "Chandigarh", "Dadra and Nagar Haveli", "Delhi", "Jammu and Kashmir", 
  "Ladakh", "Lakshadweep", "Puducherry"
];

const UserProfile: React.FC<UserProfileProps> = ({ 
  onBack, 
  isDarkMode, 
  onThemeToggle, 
  userName, 
  selectedState,
  onUpdate 
}) => {
  const [name, setName] = useState(userName);
  const [state, setState] = useState(selectedState);
  const [barId, setBarId] = useState(() => localStorage.getItem('juritix-bar-id') || '');
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSave = async () => {
    if (!name.trim() || !state || !barId.trim()) return;
    setIsSaving(true);

    // Trigger Global Sync (Local + Master Spreadsheet + Supabase)
    await PersistenceService.syncProfile(name, state, barId);
    
    onUpdate(name, state, barId);
    setShowSuccess(true);
    setIsSaving(false);

    setTimeout(() => {
      setShowSuccess(false);
      onBack();
    }, 1200);
  };

  const handleReset = () => {
    if (confirm("This will clear all local credentials and neural cache. Continue?")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black flex flex-col transition-colors">
      <header className="p-6 flex items-center justify-between bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 dark:text-white rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors">
            <ChevronLeft size={24} />
          </button>
          <div>
            <h1 className="text-xl font-black dark:text-white uppercase italic tracking-tight">Identity</h1>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest flex items-center gap-1">
              <Database size={10} /> Local Node Management
            </p>
          </div>
        </div>
        <ThemeToggle isDarkMode={isDarkMode} onToggle={onThemeToggle} />
      </header>

      <div className="flex-1 p-6 max-w-lg mx-auto w-full space-y-6 pb-32">
        {/* Profile Card */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] p-8 shadow-xl space-y-8 relative overflow-hidden">
          <div className="flex flex-col items-center text-center space-y-4 relative z-10">
            <div className="w-20 h-20 bg-blue-600 rounded-[2rem] flex items-center justify-center text-white shadow-2xl shadow-blue-500/30">
              <User size={40} />
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl font-black dark:text-white uppercase tracking-tighter italic">{name || "Advocate"}</h2>
              <p className="text-[11px] font-black text-emerald-500 uppercase tracking-widest flex items-center justify-center gap-1.5">
                <ShieldCheck size={12} /> {state.toUpperCase()} NODE ACTIVE
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[9px] font-black uppercase text-zinc-400 tracking-widest ml-1">Full Professional Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                <input 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-zinc-50 dark:bg-zinc-800 border border-transparent focus:border-blue-500/30 rounded-2xl outline-none font-bold text-sm dark:text-white transition-all shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[9px] font-black uppercase text-zinc-400 tracking-widest ml-1">Bar Card / Enrollment ID</label>
              <div className="relative">
                <IdCard className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                <input 
                  value={barId}
                  onChange={(e) => setBarId(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-zinc-50 dark:bg-zinc-800 border border-transparent focus:border-blue-500/30 rounded-2xl outline-none font-bold text-sm dark:text-white transition-all shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[9px] font-black uppercase text-zinc-400 tracking-widest ml-1">Practice Jurisdiction</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                <select 
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full pl-12 pr-12 py-4 bg-zinc-50 dark:bg-zinc-800 border border-transparent focus:border-blue-500/30 rounded-2xl outline-none font-bold text-sm appearance-none dark:text-white transition-all shadow-inner"
                >
                  {INDIAN_JURISDICTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Connectivity Status (Hidden Webhook) */}
        <div className="bg-zinc-900 dark:bg-zinc-900/50 border border-zinc-800 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 blur-[50px] rounded-full -mr-10 -mt-10 group-hover:bg-blue-600/20 transition-all" />
          
          <div className="relative z-10 flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-500/20">
                  <Globe size={20} className="animate-pulse" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-white uppercase tracking-tight italic">Juritix Intelligence Network</h3>
                  <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">Master Neural Node</p>
                </div>
              </div>
              <span className="flex items-center gap-1.5 text-[8px] font-black text-emerald-400 bg-emerald-400/10 px-3 py-1.5 rounded-full uppercase border border-emerald-400/20">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                Synchronized
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[10px] font-black text-blue-400 uppercase tracking-widest">
                <Cpu size={12} /> Sync Status: Active
              </div>
              <p className="text-[9px] text-zinc-400 font-medium leading-relaxed">
                Your advocate credentials and node state are automatically mirrored to the Juritix Master Terminal for administrative oversight and secure cloud mirroring.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-3xl font-black uppercase text-xs tracking-[0.2em] shadow-2xl shadow-blue-600/20 transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
          >
            {isSaving ? <Loader2 size={18} className="animate-spin" /> : showSuccess ? <CheckCircle2 size={18} /> : <Zap size={18} />}
            {isSaving ? 'Synchronizing...' : showSuccess ? 'Identity Mirrored' : 'Update & Secure Identity'}
          </button>
          
          <button 
            onClick={handleReset}
            className="w-full py-4 text-zinc-400 hover:text-red-500 rounded-2xl font-black uppercase text-[9px] tracking-[0.3em] transition-all flex items-center justify-center gap-2"
          >
            <LogOut size={14} /> Reset Terminal Cache
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
