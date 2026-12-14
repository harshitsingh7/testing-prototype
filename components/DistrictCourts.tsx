
import React, { useState } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  ChevronDown, 
  ChevronUp, 
  ExternalLink, 
  Globe, 
  FileCheck,
  Map as MapIcon,
  Search,
  Copy,
  AlertCircle,
  Construction
} from 'lucide-react';
import { ThemeToggle } from '../App';

interface DistrictCourtsProps {
  onBack: () => void;
  onThemeToggle: () => void;
  isDarkMode: boolean;
  stateOverride?: string;
}

interface Judge {
  name: string;
  designation: string;
  courtRoom: string;
  vcLink: string;
  meetingId: string;
  email: string;
}

interface CourtLink {
  label: string;
  url: string;
}

interface CourtSection {
  title: string;
  links: CourtLink[];
}

interface CourtComplex {
  id: string;
  name: string;
  districts: string[];
  sections: CourtSection[];
}

const ROHINI_NORTH_JUDGES: Judge[] = [
  {
    name: "MS. PINKI KUMARI BHARDWAJ",
    designation: "PRINCIPAL DISTRICT & SESSIONS JUDGE (NORTH), ROHINI",
    courtRoom: "404",
    vcLink: "https://delhidistrictcourts.webex.com/meet/dj-north",
    meetingId: "176 756 4545",
    email: "pdj-north@delhi.gov.in"
  },
  {
    name: "SH. JAGDISH KUMAR",
    designation: "DISTRICT JUDGE (COMMERCIAL COURT)-01, NORTH, ROHINI",
    courtRoom: "307",
    vcLink: "https://delhidistrictcourts.webex.com/meet/djcomm-01-north",
    meetingId: "176 123 5667",
    email: "djcomm01-north@delhi.gov.in"
  },
  {
    name: "SH. RAKESH KUMAR-III",
    designation: "DISTRICT JUDGE (COMMERCIAL COURT)-02, NORTH, ROHINI",
    courtRoom: "305",
    vcLink: "https://delhidistrictcourts.webex.com/meet/djcomm-02-north",
    meetingId: "2514 067 8000",
    email: "djcomm02-north@delhi.gov.in"
  },
  {
    name: "SH. SIDHARTH MATHUR",
    designation: "DISTRICT JUDGE - 01 (LAND ACQUISITION ACT COURTS)",
    courtRoom: "303",
    vcLink: "https://delhidistrictcourts.webex.com/meet/dj-laa1-north",
    meetingId: "176 333 9282",
    email: "adj01-north@delhi.gov.in"
  }
];

const STANDARD_LINKS: CourtLink[] = [
  { label: "Judges List", url: "#judges-list" },
  { label: "Judges On Leave", url: "https://delhidistrictcourts.nic.in/judges-on-leave" },
  { label: "Bail Roster", url: "https://delhidistrictcourts.nic.in/bail-roster" },
  { label: "Duty Magistrate Roaster", url: "https://delhidistrictcourts.nic.in/duty-magistrate" },
  { label: "Case Status/Order", url: "https://delhidistrictcourts.nic.in/case-status" },
  { label: "Cause list", url: "https://delhidistrictcourts.nic.in/cause-list" }
];

const COURT_COMPLEXES: CourtComplex[] = [
  {
    id: "tis-hazari",
    name: "TIS HAZARI",
    districts: ["Central Delhi", "North Delhi"],
    sections: [
      { title: "CENTRAL", links: STANDARD_LINKS },
      { title: "NORTH", links: STANDARD_LINKS }
    ]
  },
  {
    id: "rohini",
    name: "ROHINI",
    districts: ["North West Delhi", "North Delhi"],
    sections: [
      { title: "NORTH", links: STANDARD_LINKS },
      { title: "NORTH WEST", links: STANDARD_LINKS }
    ]
  },
  {
    id: "karkardooma",
    name: "KARKARDOOMA",
    districts: ["East Delhi", "North East Delhi", "Shahdara"],
    sections: [
      { title: "EAST", links: STANDARD_LINKS },
      { title: "NORTH EAST", links: STANDARD_LINKS },
      { title: "SHAHDARA", links: STANDARD_LINKS }
    ]
  },
  {
    id: "dwarka",
    name: "DWARKA COURTS",
    districts: ["South West Delhi"],
    sections: [
      { title: "SOUTH WEST", links: STANDARD_LINKS }
    ]
  },
  {
    id: "saket",
    name: "SAKET COURTS",
    districts: ["South Delhi", "South East Delhi"],
    sections: [
      { title: "SOUTH", links: STANDARD_LINKS },
      { title: "SOUTH EAST", links: STANDARD_LINKS }
    ]
  },
  {
    id: "patiala",
    name: "PATIALA HOUSE",
    districts: ["New Delhi"],
    sections: [
      { title: "NEW DELHI", links: STANDARD_LINKS }
    ]
  },
  {
    id: "rouse-avenue",
    name: "ROUSE AVENUE COURTS",
    districts: ["West Delhi"],
    sections: [
      { title: "SPECIAL COURTS / WEST", links: STANDARD_LINKS }
    ]
  }
];

const JudgeCard: React.FC<{ judge: Judge }> = ({ judge }) => {
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("VC Link copied to clipboard!");
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-lg overflow-hidden shadow-sm mb-4">
      <div className="grid grid-cols-[100px_1fr] border-b border-zinc-200 dark:border-zinc-800">
        <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 flex items-center justify-center font-bold text-[10px] text-zinc-500 uppercase border-r border-zinc-200 dark:border-zinc-800">Name</div>
        <div className="p-3 font-bold text-[11px] text-zinc-900 dark:text-zinc-100 flex items-center uppercase">{judge.name}</div>
      </div>
      <div className="grid grid-cols-[100px_1fr] border-b border-zinc-200 dark:border-zinc-800">
        <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 flex items-center justify-center font-bold text-[10px] text-zinc-500 uppercase border-r border-zinc-200 dark:border-zinc-800 text-center leading-tight">Designation/<br/>Jurisdiction</div>
        <div className="p-3 text-[10px] font-bold text-zinc-700 dark:text-zinc-300 uppercase leading-tight">{judge.designation}</div>
      </div>
      <div className="grid grid-cols-[100px_1fr] border-b border-zinc-200 dark:border-zinc-800">
        <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 flex items-center justify-center font-bold text-[10px] text-zinc-500 uppercase border-r border-zinc-200 dark:border-zinc-800">Court Room</div>
        <div className="p-3 text-[11px] font-bold text-zinc-800 dark:text-zinc-200">{judge.courtRoom}</div>
      </div>
      <div className="grid grid-cols-[100px_1fr] border-b border-zinc-200 dark:border-zinc-800">
        <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 flex items-center justify-center font-bold text-[10px] text-zinc-500 uppercase border-r border-zinc-200 dark:border-zinc-800">VC Link</div>
        <div className="p-3 flex items-center justify-between gap-2 overflow-hidden">
          <a href={judge.vcLink} target="_blank" rel="noreferrer" className="text-blue-600 dark:text-blue-400 font-bold text-[9px] underline truncate">{judge.vcLink}</a>
          <button 
            onClick={() => handleCopy(judge.vcLink)}
            className="flex-shrink-0 flex items-center gap-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-1 rounded text-[9px] font-black uppercase tracking-tighter"
          >
            <Copy size={10} /> Copy Link
          </button>
        </div>
      </div>
      <div className="grid grid-cols-[100px_1fr]">
        <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 flex items-center justify-center font-bold text-[10px] text-zinc-500 uppercase border-r border-zinc-200 dark:border-zinc-800 text-center leading-tight">VC Meeting ID/<br/>Email ID</div>
        <div className="p-3 text-[10px] font-bold text-zinc-600 dark:text-zinc-400">
          <p className="mb-1">{judge.meetingId}</p>
          <p className="lowercase italic">{judge.email}</p>
        </div>
      </div>
    </div>
  );
};

const DistrictCourts: React.FC<DistrictCourtsProps> = ({ onBack, onThemeToggle, isDarkMode, stateOverride }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [hoveredDistrict, setHoveredDistrict] = useState<string | null>(null);
  const [viewingJudges, setViewingJudges] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleDistrictClick = (districtName: string) => {
    const complexIdx = COURT_COMPLEXES.findIndex(c => c.districts.some(d => districtName.includes(d) || d.includes(districtName)));
    if (complexIdx !== -1) {
      setOpenIndex(complexIdx);
      setTimeout(() => {
        document.getElementById(`complex-${complexIdx}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    }
  };

  const filteredJudges = ROHINI_NORTH_JUDGES.filter(j => 
    j.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    j.designation.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isMaintenance = stateOverride && stateOverride !== 'Delhi';

  if (viewingJudges) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black flex flex-col transition-colors">
        <header className="bg-[#1a4d7e] p-4 flex items-center gap-4 text-white sticky top-0 z-50">
          <button onClick={() => setViewingJudges(null)} className="p-1 hover:bg-white/10 rounded-full transition-colors">
            <ChevronLeft size={24} />
          </button>
          <h1 className="text-xl font-bold tracking-tight">Judges List</h1>
        </header>

        <div className="p-4 bg-white dark:bg-zinc-950 sticky top-[64px] z-40 border-b border-zinc-200 dark:border-zinc-800">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-blue-600" size={18} />
            <input 
              type="text"
              placeholder="Search Judges..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-100 dark:bg-zinc-900 pl-10 pr-4 py-3 rounded-lg text-sm font-medium outline-none border border-transparent focus:border-blue-500/30 transition-all"
            />
          </div>
        </div>

        <div className="flex-1 p-4 no-scrollbar">
          <div className="max-w-md mx-auto space-y-4">
            {filteredJudges.length > 0 ? (
              filteredJudges.map((judge, idx) => (
                <JudgeCard key={idx} judge={judge} />
              ))
            ) : (
              <div className="py-20 text-center opacity-30">
                <p className="text-sm font-bold uppercase tracking-widest">No judicial officers found</p>
              </div>
            )}
          </div>
        </div>

        <footer className="p-4 text-center opacity-30 bg-zinc-50 dark:bg-black">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] dark:text-white">Juritix Judicial Database</p>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black flex flex-col transition-colors relative">
      <header className="p-6 flex items-center justify-between bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack} 
            className="p-2 dark:text-white transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-full"
          >
            <ChevronLeft size={24} />
          </button>
          <h1 className="text-xl font-black dark:text-white tracking-tight uppercase">District Courts</h1>
        </div>
        <ThemeToggle isDarkMode={isDarkMode} onToggle={onThemeToggle} />
      </header>

      {isMaintenance ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-700">
          <div className="w-24 h-24 bg-zinc-100 dark:bg-zinc-900 rounded-[2.5rem] flex items-center justify-center text-zinc-400 mb-6 border border-zinc-200 dark:border-zinc-800">
            <Construction size={48} className="text-amber-600" />
          </div>
          <h2 className="text-2xl font-black dark:text-white uppercase tracking-tighter italic mb-3">Region Under Maintenance</h2>
          <p className="text-zinc-500 text-sm max-w-xs mx-auto leading-relaxed">
            District court modules for <span className="text-amber-600 font-bold">{stateOverride}</span> are currently being localized and verified. Access will be restored shortly.
          </p>
          <button 
            onClick={onBack}
            className="mt-8 px-8 py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-black uppercase text-[10px] tracking-widest"
          >
            Return to Dashboard
          </button>
        </div>
      ) : (
        <div className="flex-1 p-6 space-y-8 pb-24 no-scrollbar">
          {/* Interactive Map Section */}
          <section className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-[0.2em]">Judicial Jurisdiction Map</label>
              {hoveredDistrict && (
                 <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest animate-pulse">
                  Region: {hoveredDistrict}
                 </span>
              )}
            </div>
            
            <div className="bg-white dark:bg-zinc-900 rounded-[2.5rem] p-6 border border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden relative group">
              <div className="absolute top-4 right-6 pointer-events-none opacity-20 group-hover:opacity-100 transition-opacity">
                 <MapIcon size={40} className="text-zinc-400" />
              </div>
              
              <svg viewBox="0 0 800 600" className="w-full h-auto drop-shadow-2xl">
                <style>
                  {`
                    .district { cursor: pointer; transition: all 0.3s ease; stroke: #fff; stroke-width: 2; }
                    .district-label { pointer-events: none; font-family: 'Inter', sans-serif; font-weight: 900; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; fill: #1f2937; }
                    .dark .district-label { fill: #000; }
                    .district:hover { filter: brightness(1.1); transform: scale(1.02); transform-origin: center; }
                    .active-district { stroke: #2563eb; stroke-width: 4; z-index: 10; }
                  `}
                </style>

                <path 
                  d="M350,50 L550,50 L580,150 L500,220 L380,200 Z" 
                  fill="#fde2e4" 
                  className={`district ${hoveredDistrict === 'North Delhi' ? 'active-district' : ''}`}
                  onMouseEnter={() => setHoveredDistrict('North Delhi')}
                  onMouseLeave={() => setHoveredDistrict(null)}
                  onClick={() => handleDistrictClick('North Delhi')}
                />
                <text x="465" y="100" className="district-label">North</text>

                <path 
                  d="M150,150 L350,50 L380,200 L350,300 L180,280 Z" 
                  fill="#e2ece9" 
                  className="district"
                  onMouseEnter={() => setHoveredDistrict('North West Delhi')}
                  onMouseLeave={() => setHoveredDistrict(null)}
                  onClick={() => handleDistrictClick('North West Delhi')}
                />
                <text x="240" y="180" className="district-label">North West</text>

                <path 
                  d="M180,280 L350,300 L380,380 L300,450 L150,400 Z" 
                  fill="#dbeafe" 
                  className="district"
                  onMouseEnter={() => setHoveredDistrict('West Delhi')}
                  onMouseLeave={() => setHoveredDistrict(null)}
                  onClick={() => handleDistrictClick('West Delhi')}
                />
                <text x="250" y="350" className="district-label">West</text>

                <path 
                  d="M150,400 L300,450 L380,550 L100,530 L80,450 Z" 
                  fill="#fff1db" 
                  className="district"
                  onMouseEnter={() => setHoveredDistrict('South West Delhi')}
                  onMouseLeave={() => setHoveredDistrict(null)}
                  onClick={() => handleDistrictClick('South West Delhi')}
                />
                <text x="200" y="480" className="district-label">South West</text>

                <path 
                  d="M380,550 L550,550 L580,480 L450,450 L380,500 Z" 
                  fill="#ecfdf5" 
                  className="district"
                  onMouseEnter={() => setHoveredDistrict('South Delhi')}
                  onMouseLeave={() => setHoveredDistrict(null)}
                  onClick={() => handleDistrictClick('South Delhi')}
                />
                <text x="450" y="520" className="district-label">South</text>

                <path 
                  d="M580,480 L650,400 L550,320 L500,380 L450,450 Z" 
                  fill="#f5f3ff" 
                  className="district"
                  onMouseEnter={() => setHoveredDistrict('South East Delhi')}
                  onMouseLeave={() => setHoveredDistrict(null)}
                  onClick={() => handleDistrictClick('South East Delhi')}
                />
                <text x="540" y="420" className="district-label">South East</text>

                <path 
                  d="M380,380 L500,380 L550,320 L500,280 L380,300 Z" 
                  fill="#fff7ed" 
                  className="district"
                  onMouseEnter={() => setHoveredDistrict('New Delhi')}
                  onMouseLeave={() => setHoveredDistrict(null)}
                  onClick={() => handleDistrictClick('New Delhi')}
                />
                <text x="440" y="340" className="district-label">New Delhi</text>

                <path 
                  d="M380,200 L500,220 L550,220 L550,280 L500,280 L380,300 Z" 
                  fill="#dcfce7" 
                  className="district"
                  onMouseEnter={() => setHoveredDistrict('Central Delhi')}
                  onMouseLeave={() => setHoveredDistrict(null)}
                  onClick={() => handleDistrictClick('Central Delhi')}
                />
                <text x="440" y="260" className="district-label">Central</text>

                <path 
                  d="M550,280 L650,280 L700,350 L650,400 L550,320 Z" 
                  fill="#eff6ff" 
                  className="district"
                  onMouseEnter={() => setHoveredDistrict('East Delhi')}
                  onMouseLeave={() => setHoveredDistrict(null)}
                  onClick={() => handleDistrictClick('East Delhi')}
                />
                <text x="610" y="340" className="district-label">East</text>

                <path 
                  d="M550,280 L650,280 L700,350 L650,400 L550,320 Z" 
                  fill="#eff6ff" 
                  className="district"
                  onMouseEnter={() => setHoveredDistrict('Shahdara')}
                  onMouseLeave={() => setHoveredDistrict(null)}
                  onClick={() => handleDistrictClick('Shahdara')}
                />
                <text x="610" y="220" className="district-label">Shahdara</text>

                <path 
                  d="M550,50 L700,50 L720,150 L680,150 L580,150 Z" 
                  fill="#fffbeb" 
                  className="district"
                  onMouseEnter={() => setHoveredDistrict('North East Delhi')}
                  onMouseLeave={() => setHoveredDistrict(null)}
                  onClick={() => handleDistrictClick('North East Delhi')}
                />
                <text x="610" y="110" className="district-label">North East</text>
              </svg>
            </div>
          </section>

          {/* Centralized Filing Callout */}
          <section className="space-y-3">
            <label className="text-[10px] font-black uppercase text-zinc-400 tracking-[0.2em] px-1">Filing Protocol</label>
            <a
              href="https://filing.ecourts.gov.in/pdedev/"
              target="_blank"
              rel="noreferrer"
              className="w-full flex items-center justify-between p-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-3xl shadow-xl shadow-emerald-600/20 group transition-all transform active:scale-[0.98]"
            >
              <div className="flex items-center gap-4">
                <div className="bg-white/20 p-2.5 rounded-xl">
                  <FileCheck size={28} />
                </div>
                <div className="text-left">
                  <span className="block text-xs font-bold opacity-80 uppercase tracking-wider">E-Courts Portal</span>
                  <span className="text-lg font-black tracking-tight">CENTRALISED FILING</span>
                </div>
              </div>
              <ExternalLink size={24} className="opacity-60 group-hover:opacity-100 transition-opacity" />
            </a>
          </section>

          {/* Accordion Complexes - Globally styled for all courts */}
          <section className="space-y-4">
            <label className="text-[10px] font-black uppercase text-zinc-400 tracking-[0.2em] px-1">Directory Listings</label>
            <div className="space-y-4">
              {COURT_COMPLEXES.map((complex, idx) => {
                const isOpen = openIndex === idx;

                return (
                  <div 
                    key={idx} 
                    id={`complex-${idx}`}
                    className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
                      isOpen 
                        ? 'border-[#1a4d7e] shadow-xl' 
                        : 'border-zinc-200 dark:border-zinc-800 shadow-sm bg-white dark:bg-zinc-900'
                    }`}
                  >
                    <button
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className={`w-full flex items-center justify-between p-5 text-left transition-colors ${
                        isOpen 
                          ? 'bg-[#1a4d7e] text-white' 
                          : 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className={`font-black tracking-tight text-sm uppercase ${isOpen ? 'text-white' : ''}`}>
                          {complex.name}
                        </span>
                        {!isOpen && (
                          <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest mt-0.5">
                            {complex.districts.join(" • ")}
                          </span>
                        )}
                      </div>
                      {isOpen ? <ChevronUp size={20} className="text-white opacity-80" /> : <ChevronDown size={20} className="text-zinc-400" />}
                    </button>
                    
                    {isOpen && (
                      <div className="p-4 space-y-5 animate-in slide-in-from-top-2 duration-200 bg-white dark:bg-zinc-950">
                        {complex.sections.map((section, sIdx) => (
                          <div key={sIdx} className="space-y-4">
                            <div className="bg-[#2196f3] text-white py-2.5 px-4 rounded-lg text-center font-black text-xs tracking-[0.15em] shadow-md uppercase">
                              {section.title}
                            </div>
                            <div className="grid grid-cols-2 gap-x-4 gap-y-4 px-2">
                              {section.links.map((link, lIdx) => (
                                <button
                                  key={lIdx}
                                  onClick={() => {
                                    if (link.label === "Judges List" && complex.id === "rohini" && section.title === "NORTH") {
                                      setViewingJudges(section.title);
                                    } else if (link.url !== "#judges-list") {
                                      window.open(link.url, "_blank");
                                    }
                                  }}
                                  className="flex items-center justify-center py-4 px-3 bg-[#e0e0e0] dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-full hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-all text-[11px] font-bold text-center leading-tight shadow-sm active:scale-95"
                                >
                                  {link.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                        
                        <div className="pt-2">
                          <a 
                            href="https://delhidistrictcourts.nic.in/"
                            target="_blank"
                            rel="noreferrer"
                            className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-400 hover:border-blue-500 hover:text-blue-500 transition-all text-[10px] font-bold uppercase"
                          >
                            <Globe size={14} /> View District Portal
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      <footer className="p-8 text-center bg-white dark:bg-black border-t border-zinc-200 dark:border-zinc-800">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] dark:text-white opacity-30">Juritix AI Protocol</p>
      </footer>
    </div>
  );
};

export default DistrictCourts;
