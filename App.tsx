
import React, { useState, useEffect, useRef } from 'react';
import { 
  Gavel, 
  Scale, 
  Building2, 
  FileText, 
  Moon, 
  Sun,
  User as UserIcon,
  Sparkles,
  Shield,
  Loader2,
  Globe,
  Briefcase,
  LogOut,
  RefreshCw,
  Zap,
  Cpu,
  MapPin,
  Home,
  X,
  Lock
} from 'lucide-react';
import { ViewState } from './types';
import ResourcesList from './components/ResourcesList';
import DistrictCourts from './components/DistrictCourts';
import LegalLibrary from './components/LegalLibrary';
import AIDrafting from './components/AIDrafting';
import UserProfile from './components/UserProfile';
import CaseVault from './components/CaseVault';
import LawComparison from './components/LawComparison';
import { PersistenceService } from './services/persistenceService';

export const ThemeToggle: React.FC<{ isDarkMode: boolean; onToggle: () => void }> = ({ isDarkMode, onToggle }) => (
  <button 
    onClick={onToggle}
    className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm text-zinc-600 dark:text-zinc-400 transition-all hover:scale-105 active:scale-95 flex items-center justify-center"
  >
    {isDarkMode ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} className="text-zinc-600" />}
  </button>
);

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

const Logo: React.FC<{ size?: 'sm' | 'lg', light?: boolean }> = ({ size = 'sm', light = false }) => {
  const isLarge = size === 'lg';
  const textColor = light ? 'text-white' : 'text-zinc-900 dark:text-white';
  
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex items-baseline">
        <div className={`absolute ${isLarge ? '-top-4 left-2 w-4 h-4' : '-top-1.5 left-0.5 w-1.5 h-1.5'} bg-[#E63946] rounded-full`} />
        <span className={`${isLarge ? 'text-7xl sm:text-8xl' : 'text-3xl'} font-black ${textColor} tracking-tighter uppercase italic`}>
          JURITI
        </span>
        <span className={`${isLarge ? 'text-7xl sm:text-8xl' : 'text-3xl'} font-black text-[#E63946] tracking-tighter uppercase italic`}>
          X
        </span>
      </div>
      <div className={`flex flex-col border-l ${light ? 'border-zinc-800' : 'border-zinc-200 dark:border-zinc-800'} pl-3 py-1`}>
        <span className={`${isLarge ? 'text-[10px]' : 'text-[6px]'} font-black ${light ? 'text-zinc-500' : 'text-zinc-400'} uppercase tracking-[0.4em] leading-none mb-1`}>
          Advanced
        </span>
        <span className={`${isLarge ? 'text-[10px]' : 'text-[6px]'} font-black ${light ? 'text-zinc-500' : 'text-zinc-400'} uppercase tracking-[0.4em] leading-none`}>
          Legal Suite
        </span>
      </div>
    </div>
  );
};

const GridCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onClick: () => void;
  accent?: boolean;
  tag?: string;
}> = ({ icon, title, subtitle, onClick, accent, tag }) => (
  <button
    onClick={onClick}
    className={`p-6 rounded-[2.5rem] flex flex-col gap-4 transition-all hover:shadow-2xl hover:-translate-y-1 active:scale-95 group relative overflow-hidden border min-h-[160px] ${
      accent 
      ? 'bg-zinc-900 dark:bg-zinc-100 border-zinc-800 dark:border-zinc-200 text-white dark:text-zinc-900 shadow-2xl shadow-blue-500/20' 
      : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm'
    }`}
  >
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${
      accent 
      ? 'bg-zinc-800 dark:bg-zinc-200' 
      : 'bg-zinc-50 dark:bg-zinc-800 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/10'
    }`}>
      {icon}
    </div>
    <div className="text-left flex-1">
      <span className="block font-black text-base tracking-tight uppercase leading-tight italic">
        {title}
      </span>
      {subtitle && <span className="block text-[10px] opacity-40 font-bold uppercase mt-1 tracking-widest">{subtitle}</span>}
    </div>
    {tag && (
      <div className="mt-auto pt-2 border-t border-dashed border-zinc-200 dark:border-zinc-800">
        <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400 group-hover:text-blue-500 transition-colors">
          {tag}
        </span>
      </div>
    )}
  </button>
);

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('splash');
  const [userName, setUserName] = useState(() => localStorage.getItem('juritix-user-name') || '');
  const [selectedState, setSelectedState] = useState(() => localStorage.getItem('juritix-user-state') || '');
  const [barId, setBarId] = useState(() => localStorage.getItem('juritix-bar-id') || '');
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [showLocationPopover, setShowLocationPopover] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('juritix-theme');
    return saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  
  // PIN lock states
  const [isLocked, setIsLocked] = useState(false);
  const [appPin, setAppPin] = useState(() => localStorage.getItem('juritix-app-pin') || '');
  const lastActiveRef = useRef<number>(Date.now());
  
  const handleQuickStateChange = async (newState: string) => {
    setSelectedState(newState);
    localStorage.setItem('juritix-user-state', newState);
    await PersistenceService.syncProfile(userName, newState, barId);
  };
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');

    const initializeApp = async () => {
      if (userName && selectedState) {
        setView('home');
        if (localStorage.getItem('juritix-app-pin')) {
          setIsLocked(true);
        }
      }
      else setView('onboarding');
    };

    const timer = setTimeout(initializeApp, 10000); // 10 seconds splash screen
    return () => clearTimeout(timer);
  }, [isDarkMode, userName, selectedState]);

  // Idle tracking logic (5 minutes)
  useEffect(() => {
    if (view === 'splash' || view === 'onboarding' || view === 'disclaimer' || !userName || !selectedState || !appPin) return;

    const IDLE_TIMEOUT = 5 * 60 * 1000; // 5 minutes

    const updateActivity = () => {
      lastActiveRef.current = Date.now();
    };

    const checkIdle = () => {
      const now = Date.now();
      if (now - lastActiveRef.current > IDLE_TIMEOUT) {
        setIsLocked(true);
      }
    };

    const activityEvents = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'focus'];
    activityEvents.forEach(event => {
      window.addEventListener(event, updateActivity);
    });

    const interval = setInterval(checkIdle, 10000); // check every 10s

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkIdle();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      activityEvents.forEach(event => {
        window.removeEventListener(event, updateActivity);
      });
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [view, userName, selectedState, appPin]);

  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('juritix-theme', newMode ? 'dark' : 'light');
  };

  const handleOnboarding = async () => {
    if (!userName || !selectedState || !barId) return;
    setIsAuthLoading(true);
    await PersistenceService.syncProfile(userName, selectedState, barId);
    setView('disclaimer');
    setTimeout(() => setView('home'), 3000);
    setIsAuthLoading(false);
  };

  const handleLogout = () => {
    localStorage.clear();
    setUserName('');
    setSelectedState('');
    setBarId('');
    setView('onboarding');
  };

  const getSCResources = () => [
    { title: "CASE STATUS", url: "https://main.sci.gov.in/case-status", category: "Tracking" },
    { title: "DAILY ORDER", url: "https://main.sci.gov.in/daily-order", category: "Judgments" },
    { title: "CAUSE LIST", url: "https://main.sci.gov.in/cause-list", category: "Listing" },
    { title: "JUDGMENT SEARCH", url: "https://main.sci.gov.in/judgments", category: "Judgments" },
    { title: "DISPLAY BOARD", url: "https://main.sci.gov.in/display-board", category: "Real-time" },
    { title: "E-FILING PORTAL", url: "https://efiling.sci.gov.in/", category: "Filing" }
  ];

  const getHCResources = (state: string) => {
    if (state === 'Delhi') {
      return [
        { title: "CASE STATUS", url: "https://delhihighcourt.nic.in/case_status", category: "Tracking" },
        { title: "CAUSE LIST", url: "https://delhihighcourt.nic.in/causelist", category: "Listing" },
        { title: "JUDGMENTS / ORDERS", url: "https://delhihighcourt.nic.in/judgement", category: "Judgments" },
        { title: "DISPLAY BOARD", url: "https://delhihighcourt.nic.in/display_board", category: "Real-time" },
        { title: "E-FILING DHC", url: "https://efiling-dhc.delhi.gov.in/", category: "Filing" },
        { title: "WEBEX VC LINKS", url: "https://delhihighcourt.nic.in/video_conferencing_links", category: "Virtual" }
      ];
    }
    
    // Generic resources for other HCs where mapping is standard
    const baseMap: Record<string, string> = {
      "Maharashtra": "https://bombayhighcourt.nic.in/",
      "Uttar Pradesh": "https://www.allahabadhighcourt.in/",
      "Karnataka": "https://karnatakahighcourt.kar.nic.in/",
      "Tamil Nadu": "https://hcmadras.tn.gov.in/",
      "West Bengal": "https://www.calcuttahighcourt.gov.in/"
    };

    const url = baseMap[state];
    if (url) {
      return [
        { title: "OFFICIAL PORTAL", url: url, category: "Main" },
        { title: "CAUSE LIST", url: `${url}/cause_list`, category: "Listing" },
        { title: "CASE STATUS", url: `${url}/case_status`, category: "Tracking" },
        { title: "E-FILING", url: "https://efiling.ecourts.gov.in/", category: "Filing" }
      ];
    }

    return [];
  };

  const renderContent = () => {
    switch (view) {
      case 'splash':
        return (
          <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50 p-6 overflow-hidden">
            <div className="shimmer-container relative scale-90 sm:scale-100">
              <Logo size="lg" light />
              <div className="shimmer-beam"></div>
            </div>
            <div className="splash-subtext mt-8 sm:mt-12 space-y-3 text-center">
              <p className="text-zinc-500 font-black tracking-[0.2em] sm:tracking-[0.4em] text-[10px] sm:text-[11px] uppercase">
                Neural Drafting Protocol
              </p>
            </div>
          </div>
        );

      case 'onboarding':
        return (
          <div className="min-h-screen bg-zinc-50 dark:bg-black p-8 flex flex-col justify-center animate-in fade-in slide-in-from-bottom duration-1000">
            <div className="max-w-md mx-auto w-full space-y-12">
              <div className="text-center space-y-3">
                <div className="w-20 h-20 bg-blue-600 rounded-[2rem] mx-auto flex items-center justify-center text-white shadow-2xl shadow-blue-500/20 mb-8">
                  <Shield size={36} />
                </div>
                <h2 className="text-5xl font-black dark:text-white uppercase tracking-tighter italic leading-none">Registration</h2>
                <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em]">Practitioner Node Authorization</p>
              </div>

              <div className="space-y-6">
                <input 
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Full Name (e.g. Adv. Vikram Singh)"
                  className="w-full px-8 py-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl outline-none focus:border-blue-500 dark:text-white transition-all font-bold shadow-sm"
                />
                <input 
                  value={barId}
                  onChange={(e) => setBarId(e.target.value)}
                  placeholder="Bar Enrollment ID"
                  className="w-full px-8 py-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl outline-none focus:border-blue-500 dark:text-white transition-all font-bold shadow-sm"
                />
                <div className="space-y-4">
                   <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">Select Jurisdiction</label>
                   <div ref={scrollRef} className="flex gap-3 overflow-x-auto pb-6 no-scrollbar snap-x">
                    {INDIAN_JURISDICTIONS.map(s => (
                      <button key={s} onClick={() => setSelectedState(s)} className={`snap-center flex-shrink-0 px-8 py-5 rounded-2xl text-[11px] font-black border uppercase tracking-tight transition-all ${selectedState === s ? 'bg-blue-600 border-blue-600 text-white shadow-xl scale-105' : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-400'}`}>
                        {s}
                      </button>
                    ))}
                   </div>
                </div>
                <button 
                  onClick={handleOnboarding}
                  disabled={!userName || !barId || !selectedState || isAuthLoading}
                  className="w-full py-6 bg-blue-600 text-white rounded-[2rem] font-black uppercase text-xs tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-blue-700 shadow-2xl shadow-blue-600/30 disabled:opacity-50 transition-all hover:scale-[1.02] active:scale-95"
                >
                  {isAuthLoading ? <Loader2 className="animate-spin" /> : "Authorize Workspace"}
                </button>
              </div>
            </div>
          </div>
        );

      case 'home':
        return (
          <div className="min-h-screen bg-zinc-50 dark:bg-black p-6 transition-colors selection:bg-blue-600/30">
            <header className="flex justify-between items-start mb-12">
              <div className="space-y-1">
                <Logo />
                <div className="flex items-center gap-3">
                  <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">
                    Node: {selectedState.toUpperCase()}
                  </p>
                  <div className="flex items-center gap-1.5 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[8px] font-black text-emerald-500 uppercase">Neural Link Online</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setView('profile')} className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm text-zinc-600 dark:text-zinc-400 hover:scale-105 transition-all"><UserIcon size={20} /></button>
                <ThemeToggle isDarkMode={isDarkMode} onToggle={toggleTheme} />
              </div>
            </header>

            <div className="grid grid-cols-2 gap-6 max-w-4xl mx-auto">
              <GridCard accent icon={<RefreshCw className="text-blue-400 animate-spin-slow" />} title="Law Bridge" subtitle="IPC ↔ BNS Transition" onClick={() => setView('law-comparison')} />
              <GridCard icon={<Zap className="text-blue-600" />} title="Drafting Node" subtitle="Architect v3.0" onClick={() => setView('ai-drafting')} />
              <GridCard icon={<Briefcase className="text-blue-600" />} title="Case Vault" subtitle="Private Intelligence" onClick={() => setView('case-vault')} />
              <GridCard icon={<Building2 className="text-zinc-900 dark:text-white" />} title="Supreme Court" tag="SC Master" onClick={() => setView('sc-view')} />
              <GridCard icon={<Scale className="text-emerald-600" />} title="High Court" tag="State HC" onClick={() => setView('hc-view')} />
              <GridCard icon={<Gavel className="text-amber-600" />} title="District Court" tag="Lower Court" onClick={() => setView('dc-view')} />
              <GridCard icon={<FileText className="text-red-600" />} title="Forms Library" tag="Templates" onClick={() => setView('library-view')} />
              
              <button onClick={handleLogout} className="bg-zinc-100 dark:bg-zinc-900/50 border border-transparent dark:border-zinc-800 p-8 rounded-[2.5rem] flex flex-col items-center justify-center gap-3 text-zinc-400 hover:text-red-500 transition-all hover:bg-red-50 dark:hover:bg-red-900/10">
                <LogOut className="text-red-500" size={28} />
                <span className="text-[10px] font-black uppercase tracking-[0.3em]">De-Authorize</span>
              </button>
            </div>
          </div>
        );

      case 'profile': return <UserProfile onBack={() => setView('home')} isDarkMode={isDarkMode} onThemeToggle={toggleTheme} userName={userName} selectedState={selectedState} onUpdate={(name, state, bId) => { setUserName(name); setSelectedState(state); setBarId(bId); }} />;
      case 'sc-view': return <ResourcesList title="Supreme Court" onBack={() => setView('home')} onThemeToggle={toggleTheme} isDarkMode={isDarkMode} resources={getSCResources()} />;
      case 'hc-view': return <ResourcesList title={`${selectedState} High Court`} onBack={() => setView('home')} onThemeToggle={toggleTheme} isDarkMode={isDarkMode} stateOverride={selectedState} resources={getHCResources(selectedState)} />;
      case 'dc-view': return <DistrictCourts onBack={() => setView('home')} onThemeToggle={toggleTheme} isDarkMode={isDarkMode} stateOverride={selectedState} />;
      case 'library-view': return <LegalLibrary onBack={() => setView('home')} onThemeToggle={toggleTheme} isDarkMode={isDarkMode} />;
      case 'ai-drafting': return <AIDrafting onBack={() => setView('home')} isDarkMode={isDarkMode} onThemeToggle={toggleTheme} stateOverride={selectedState} />;
      case 'case-vault': return <CaseVault onBack={() => setView('home')} isDarkMode={isDarkMode} onThemeToggle={toggleTheme} />;
      case 'law-comparison': return <LawComparison onBack={() => setView('home')} isDarkMode={isDarkMode} onThemeToggle={toggleTheme} />;
      case 'disclaimer':
        return (
          <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-black">
            <div className="max-w-md text-center space-y-8 animate-in fade-in zoom-in duration-500">
              <div className="w-24 h-24 bg-blue-900/20 rounded-[2.5rem] flex items-center justify-center mx-auto border border-blue-500/20 shadow-2xl shadow-blue-500/10">
                <Globe className="text-blue-600 animate-spin-slow" size={48} />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">Initializing Node</h2>
                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.5em]">Establishing Secure Neural Matrix</p>
              </div>
              <div className="w-full h-1 bg-zinc-900 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 animate-[progress_3s_linear]" />
              </div>
            </div>
          </div>
        );
      default: return null;
    }
  };

  const PinOverlay: React.FC = () => {
    const [pinInput, setPinInput] = useState('');
    const [setupStep, setSetupStep] = useState<'create' | 'confirm' | 'verify'>(
      appPin ? 'verify' : 'create'
    );
    const [tempPin, setTempPin] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [shake, setShake] = useState(false);

    const handleNumberClick = (num: string) => {
      setErrorMsg('');
      if (pinInput.length < 4) {
        const newVal = pinInput + num;
        setPinInput(newVal);
        
        // Auto submit when 4 digits are reached
        if (newVal.length === 4) {
          handlePinSubmit(newVal);
        }
      }
    };

    const handleBackspace = () => {
      setErrorMsg('');
      setPinInput(prev => prev.slice(0, -1));
    };

    const handleClear = () => {
      setErrorMsg('');
      setPinInput('');
    };

    const handlePinSubmit = (val: string) => {
      if (setupStep === 'create') {
        setTempPin(val);
        setPinInput('');
        setSetupStep('confirm');
      } else if (setupStep === 'confirm') {
        if (val === tempPin) {
          localStorage.setItem('juritix-app-pin', val);
          setAppPin(val);
          setIsLocked(false);
          setPinInput('');
        } else {
          setErrorMsg('PINs do not match. Restarting setup.');
          setPinInput('');
          setSetupStep('create');
          triggerShake();
        }
      } else {
        // verify
        if (val === appPin) {
          setIsLocked(false);
          setPinInput('');
          lastActiveRef.current = Date.now(); // Reset active time upon unlock
        } else {
          setErrorMsg('Incorrect Security PIN');
          setPinInput('');
          triggerShake();
        }
      }
    };

    const triggerShake = () => {
      setShake(true);
      setTimeout(() => setShake(false), 500);
    };

    return (
      <div className="fixed inset-0 z-[100] backdrop-blur-3xl bg-zinc-950/95 flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
        <style>
          {`
            @keyframes shake {
              0%, 100% { transform: translateX(0); }
              10%, 30%, 50%, 70%, 90% { transform: translateX(-6px); }
              20%, 40%, 60%, 80% { transform: translateX(6px); }
            }
            .shake-anim {
              animation: shake 0.5s ease-in-out;
            }
          `}
        </style>
        <div className={`max-w-md w-full flex flex-col items-center space-y-8 ${shake ? 'shake-anim' : ''}`}>
          
          {/* Brand header */}
          <div className="flex flex-col items-center space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="text-blue-500 animate-pulse" size={28} />
              <span className="font-black tracking-[0.2em] text-white uppercase italic text-sm">Juritix Secure</span>
            </div>
            <div className="flex items-center gap-1.5 bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20">
              <Lock className="text-blue-500" size={12} />
              <span className="text-[9px] font-black text-blue-500 uppercase tracking-widest">
                {setupStep === 'create' ? 'Create Security PIN' : setupStep === 'confirm' ? 'Confirm Security PIN' : 'Workstation Locked'}
              </span>
            </div>
          </div>

          {/* Title & Instructions */}
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-black text-white tracking-tight uppercase italic">
              {setupStep === 'create' && 'Establish PIN'}
              {setupStep === 'confirm' && 'Re-enter PIN'}
              {setupStep === 'verify' && 'Terminal Locked'}
            </h2>
            <p className="text-xs text-zinc-400 font-medium max-w-xs mx-auto">
              {setupStep === 'create' && 'Secure your local workstation node by creating a 4-digit terminal access PIN.'}
              {setupStep === 'confirm' && 'Confirm your 4-digit code to complete workstation authorization.'}
              {setupStep === 'verify' && 'Authorized session paused. Authenticate your practitioner credentials.'}
            </p>
          </div>

          {/* Dot Indicators */}
          <div className="flex justify-center gap-4 py-4">
            {[0, 1, 2, 3].map(i => (
              <div 
                key={i} 
                className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                  i < pinInput.length 
                    ? 'bg-blue-500 border-blue-500 scale-125 shadow-lg shadow-blue-500/50' 
                    : 'border-zinc-700 bg-transparent'
                }`}
              />
            ))}
          </div>

          {/* Error message */}
          <div className="h-4 text-center">
            {errorMsg && (
              <span className="text-red-500 text-[10px] font-black uppercase tracking-widest animate-pulse">
                {errorMsg}
              </span>
            )}
          </div>

          {/* Keypad */}
          <div className="grid grid-cols-3 gap-4 max-w-xs w-full pb-8">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
              <button
                key={num}
                onClick={() => handleNumberClick(num)}
                className="w-16 h-16 rounded-full bg-zinc-900/50 hover:bg-zinc-800/80 active:scale-95 transition-all flex items-center justify-center text-white text-xl font-bold border border-zinc-800/50 backdrop-blur-md hover:border-blue-500/30"
              >
                {num}
              </button>
            ))}
            
            {/* Clear Button */}
            <button
              onClick={handleClear}
              className="w-16 h-16 rounded-full hover:bg-zinc-900/30 active:scale-95 transition-all flex items-center justify-center text-zinc-500 hover:text-white text-xs font-black uppercase tracking-wider"
            >
              Clear
            </button>

            {/* Zero Button */}
            <button
              onClick={() => handleNumberClick('0')}
              className="w-16 h-16 rounded-full bg-zinc-900/50 hover:bg-zinc-800/80 active:scale-95 transition-all flex items-center justify-center text-white text-xl font-bold border border-zinc-800/50 backdrop-blur-md hover:border-blue-500/30"
            >
              0
            </button>

            {/* Delete / Backspace Button */}
            <button
              onClick={handleBackspace}
              className="w-16 h-16 rounded-full hover:bg-zinc-900/30 active:scale-95 transition-all flex items-center justify-center text-zinc-500 hover:text-white text-lg"
            >
              ⌫
            </button>
          </div>

          {/* Emergency / Logout Option */}
          <button
            onClick={() => {
              if (confirm("De-authorize and reset your profile to clear this lock? This will sign you out and reset workspace local cache.")) {
                handleLogout();
                setIsLocked(false);
              }
            }}
            className="text-zinc-500 hover:text-zinc-300 text-[9px] font-black uppercase tracking-widest hover:underline"
          >
            Emergency Reset / Logout
          </button>

        </div>
      </div>
    );
  };

  const showFloatingBar = view !== 'splash' && view !== 'onboarding' && view !== 'disclaimer' && userName && selectedState;
  const showPinOverlay = (view !== 'splash' && view !== 'onboarding' && view !== 'disclaimer' && userName && selectedState) && (isLocked || !appPin);

  return (
    <div className="transition-all duration-700 min-h-screen relative bg-zinc-50 dark:bg-black">
      <div className={showFloatingBar ? 'pb-28' : ''}>
        {renderContent()}
      </div>

      {showPinOverlay && <PinOverlay />}

      {showFloatingBar && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-md">
          {/* Popover for location selection */}
          {showLocationPopover && (
            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 w-full backdrop-blur-2xl bg-white/90 dark:bg-zinc-950/90 border border-zinc-200/60 dark:border-zinc-800/60 rounded-3xl p-5 shadow-2xl animate-in slide-in-from-bottom-4 duration-300 z-50">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3 mb-3">
                <div className="flex items-center gap-2">
                  <MapPin className="text-blue-500 animate-pulse" size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Change Jurisdiction Node</span>
                </div>
                <button 
                  onClick={() => setShowLocationPopover(false)} 
                  className="text-zinc-400 hover:text-zinc-600 dark:hover:text-white p-1 hover:scale-110 active:scale-95 transition-all"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1 no-scrollbar">
                {INDIAN_JURISDICTIONS.map(state => (
                  <button
                    key={state}
                    onClick={async () => {
                      await handleQuickStateChange(state);
                      setShowLocationPopover(false);
                    }}
                    className={`px-3 py-2.5 rounded-xl text-[10px] font-black uppercase text-left truncate transition-all ${
                      selectedState === state
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                        : 'hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {state}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Floating glass bar */}
          <div className="backdrop-blur-xl bg-white/70 dark:bg-zinc-900/70 border border-zinc-200/50 dark:border-zinc-800/50 rounded-full px-4 py-2.5 shadow-[0_15px_30px_-5px_rgba(0,0,0,0.15)] dark:shadow-[0_15px_30px_-5px_rgba(0,0,0,0.6)] flex items-center justify-between gap-2">
            
            {/* Dashboard / Home */}
            <button
              onClick={() => {
                setView('home');
                setShowLocationPopover(false);
              }}
              className={`flex flex-col items-center gap-1 flex-1 py-1 px-3 rounded-full transition-all ${
                view === 'home'
                  ? 'text-blue-600 dark:text-blue-400 font-bold scale-105'
                  : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:scale-105 active:scale-95'
              }`}
            >
              <Home size={18} />
              <span className="text-[8px] font-black uppercase tracking-widest leading-none">Home</span>
            </button>

            {/* Jurisdiction Changer */}
            <button
              onClick={() => setShowLocationPopover(!showLocationPopover)}
              className={`flex flex-col items-center gap-1 flex-1 py-1 px-3 rounded-full transition-all relative ${
                showLocationPopover
                  ? 'text-blue-600 dark:text-blue-400 font-bold scale-105'
                  : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:scale-105 active:scale-95'
              }`}
            >
              <MapPin size={18} className={showLocationPopover ? 'animate-bounce' : ''} />
              <span className="text-[8px] font-black uppercase tracking-widest leading-none truncate max-w-[80px]">
                {selectedState || 'Node'}
              </span>
            </button>

            {/* Profile */}
            <button
              onClick={() => {
                setView('profile');
                setShowLocationPopover(false);
              }}
              className={`flex flex-col items-center gap-1 flex-1 py-1 px-3 rounded-full transition-all ${
                view === 'profile'
                  ? 'text-blue-600 dark:text-blue-400 font-bold scale-105'
                  : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:scale-105 active:scale-95'
              }`}
            >
              <UserIcon size={18} />
              <span className="text-[8px] font-black uppercase tracking-widest leading-none">Profile</span>
            </button>

            {/* Logout */}
            <button
              onClick={() => {
                setShowLocationPopover(false);
                if (confirm("De-authorize and exit from this terminal?")) {
                  handleLogout();
                }
              }}
              className="flex flex-col items-center gap-1 flex-1 py-1 px-3 rounded-full text-zinc-400 hover:text-red-500 hover:scale-105 active:scale-95 transition-all"
            >
              <LogOut size={18} />
              <span className="text-[8px] font-black uppercase tracking-widest leading-none">Logout</span>
            </button>

          </div>
        </div>
      )}
    </div>
  );
};

export default App;
