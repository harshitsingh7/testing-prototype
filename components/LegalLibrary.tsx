
import React, { useState } from 'react';
import { ChevronLeft, Search, FileDown, Download, Info, Printer, FileCheck } from 'lucide-react';
import { ThemeToggle } from '../App';

interface LegalLibraryProps {
  onBack: () => void;
  onThemeToggle: () => void;
  isDarkMode: boolean;
}

interface LegalForm {
  title: string;
  category: 'General' | 'Criminal' | 'Civil' | 'Bail' | 'Certified Copy';
  url: string;
  isLocal?: boolean;
}

const DISTRICT_COURT_FORMS: LegalForm[] = [
  { 
    title: "FORM NO. 45 - BAIL BOND & AFFIDAVIT (SEC 436/437/438/441)", 
    category: "Bail", 
    url: "#local-form-45", 
    isLocal: true 
  },
  { title: "ADDRESS FORM", category: "General", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "AFFIDAVIT FORM CONVICT", category: "Criminal", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "ANNEXURE B FORM BAIL BOND", category: "Bail", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "APPLICATION FOR CERTIFIED COPY", category: "Certified Copy", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "APPLICATION FOR INSPECTION", category: "General", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "BAIL BOND 116 (3) CRPC", category: "Bail", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "BAIL BOND 437A CRPC", category: "Bail", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "BAIL PERFORMA FORM", category: "Bail", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "CASE INFORMATION FORM", category: "General", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "CERTIFIED FORM CRIMINAL C.A.I.", category: "Criminal", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "CHECK LIST 138 NI ACT", category: "Criminal", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "CHECK LIST CIVIL", category: "Civil", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "CIVIL CERTIFIED COPY FORM", category: "Certified Copy", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "DELHI HIGH COURT VAKALATNAMA", category: "General", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "EXTRA PARTY INFORMATION FORM", category: "General", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "GATE PASS DELHI HIGH COURT", category: "General", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "INDEX FORM", category: "General", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "INSPECTION FORM", category: "General", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "LIST OF DOCUMENTS", category: "Civil", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "LIST OF DOCUMENTS COMMERCIAL COURTS", category: "Civil", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "LISTING PERFORMA DELHI HIGH COURT", category: "General", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "MEMORANDUM OF APPEARANCE", category: "General", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "META DATA FORM 138 NI ACT", category: "Criminal", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "PROCESS FEE FORM", category: "Civil", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "RTI APPLICATION FORM", category: "General", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "SUPREME COURT OF INDIA VAKALATNAMA", category: "General", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "URGENT MENTIONING FORM DELHI HIGH COURT", category: "General", url: "https://southeastdelhi.dcourts.gov.in/forms/" },
  { title: "VAKALATNAMA DISTRICT COURTS", category: "General", url: "https://southeastdelhi.dcourts.gov.in/forms/" }
];

const LegalLibrary: React.FC<LegalLibraryProps> = ({ onBack, onThemeToggle, isDarkMode }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredForms = DISTRICT_COURT_FORMS.filter(form => 
    form.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    form.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const generateForm45Text = () => {
    return `FORM NO. 45
Bond and Bail Bond for Attendance Before 
Office Incharge of Police Station of Court 
(Section 436, 437, 438 (3) and 441)

In the court of Shri: ____________________________________________________________________
Police Station: ____________________       Next date of hearing: ____________________
Under Section: ____________________       Sent to Jail on: ____________________
F.I.R. No. : ____________________

BAIL BOND
I ___________________________________ Son of Shri ___________________________________
Residence __________________________________________________________________________
having been arrested or detained without warrant by the Officer In charge of ___________________
Police Station for having been brought before this Honorable Court charged with the offence of 
_________________________________________________________________ and required to give surety for my attendance 
before such Officer of Court on condition that I shall attend such Officer or Court on every day on 
which any investigation or trial is held with regard to such charge and in case of my making default here 
in myself to forfeit to Government the sum of Rs. __________________________________________

DELHI                                                         Signature: ________________
DATED: ________________

I ___________________________________ Son of Shri ___________________________________
Residence __________________________________________________________________________
hereby declare myself for the above said Shri __________________________________________
That he shall attend the Officer-in-charge of __________________________________________
Police Station or the Court of Shri _________________________________________________
every day on which any investigation in the charge is made or any trial on such charge is held that he 
shall be and re-appear before such officer or court for the purpose of such investigation to answer the 
charge against him ( as the case may be ) and in the case or his making default herein I have bound myself 
to forfeit to Govt. the sum of Rs. __________________________________________

Dated this ________ Day of ________ 20____                     Signature: ________________

Witness:
1. _______________________________________
2. _______________________________________

-------------------------------------------------------------------------
                                 AFFIDAVIT
-------------------------------------------------------------------------

I _________________________________ son / daughter / wife of _________________________
Aged about ____________ R/o _________________________________________________________
do hereby solemnly affirm and declare as under:

1. That deponent is the resident of above said address and having his/her Ration Card no. is ________ 
   and Election Card No. __________________________________ . 
2. That accused is ___________________________________________________________ of 
   the deponent and deponent has full control over him/her and capable to produce him/her 
   before this hon'ble court. 
3. That deponent is working as ________________________ at ____________________________
   T/C. No. _____________________ earns Rs. _____________________ per month. 
4. That deponent is the owner of household articles valued about of Rs. __________________
5. That deponent is the owner of the immovable property bearing No. _____________________
   Measuring _____________________ sq. yards situated at ______________________________ 
   valued not less than Rs. _____________________
6. That deponent undertakes to produce the accused before the honourable court on every date 
   of hearing. 
7. That I have an F.D.R. No. _________________________ Issued by _____________________
   For Rs. _________________________
8. That I own a vehicle No. __________________ make ____________ R/C no ______________
   at present valued not less than Rs. ___________________________

                                                               DEPONENT
VERIFICATION:
Verified at Delhi on this ________ day of 20____ that the contents of this Affidavit are true 
and correct to the best of my knowledge & nothing material has been concealed therefrom, no part of it 
is untrue. 

                                                               DEPONENT`;
  };

  const handleDownload = (form: LegalForm) => {
    if (form.isLocal) {
      const content = generateForm45Text();
      const element = document.createElement("a");
      const file = new Blob([content], {type: 'text/plain'});
      element.href = URL.createObjectURL(file);
      element.download = `FORM_45_BAIL_BOND_AND_AFFIDAVIT.txt`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    } else {
      window.open(form.url, "_blank");
    }
  };

  const printForm45 = () => {
    const content = generateForm45Text();
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Juritix - FORM 45</title>
          <style>
            body { 
              font-family: 'Times New Roman', Times, serif; 
              padding: 40px; 
              line-height: 1.6; 
              font-size: 14px; 
              max-width: 800px;
              margin: 0 auto;
            }
            pre { 
              white-space: pre-wrap; 
              word-wrap: break-word; 
              font-family: 'Times New Roman', Times, serif;
            }
            .header { text-align: center; font-weight: bold; margin-bottom: 20px; }
            @media print { 
              .no-print { display: none; } 
              body { padding: 0; }
            }
          </style>
        </head>
        <body onload="window.print()">
          <pre>${content}</pre>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black flex flex-col transition-colors">
      <header className="p-6 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-20 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-full transition-colors">
              <ChevronLeft size={24} />
            </button>
            <div>
              <h1 className="text-xl font-black dark:text-white uppercase">Legal Library</h1>
              <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest flex items-center gap-1">
                <Info size={10} /> Precision Archive Core
              </p>
            </div>
          </div>
          <ThemeToggle isDarkMode={isDarkMode} onToggle={onThemeToggle} />
        </div>
        
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-blue-600 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search forms and templates..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-100 dark:bg-zinc-900 border border-transparent focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 dark:text-white pl-12 pr-4 py-4 rounded-2xl outline-none transition-all text-sm font-medium"
          />
        </div>
      </header>

      <div className="flex-1 p-6 space-y-4 pb-24 no-scrollbar">
        <div className="px-2 mb-2 flex justify-between items-center">
          <label className="text-[10px] font-black uppercase text-zinc-400 tracking-[0.2em]">Resource Index</label>
          <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest">{filteredForms.length} Nodes Indexed</span>
        </div>

        {filteredForms.length > 0 ? (
          filteredForms.map((form, idx) => (
            <div
              key={idx}
              className="w-full flex items-center justify-between p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl group transition-all hover:border-blue-500 hover:shadow-xl hover:-translate-y-1 active:scale-[0.99]"
            >
              <div className="flex items-center gap-4 flex-1 overflow-hidden">
                <div className={`w-12 h-12 rounded-2xl flex-shrink-0 flex items-center justify-center transition-all ${
                  form.isLocal 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                  : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-400 group-hover:text-blue-600'
                }`}>
                  {form.isLocal ? <FileCheck size={20} /> : <FileDown size={20} />}
                </div>
                <div className="text-left overflow-hidden">
                  <div className="flex items-center gap-2">
                    <span className="block font-black text-zinc-900 dark:text-zinc-100 text-xs tracking-tight uppercase leading-tight group-hover:text-blue-600 transition-colors truncate">
                      {form.title}
                    </span>
                    {form.isLocal && (
                      <span className="bg-blue-600 text-white text-[7px] font-black px-1.5 py-0.5 rounded uppercase tracking-widest animate-pulse flex-shrink-0">Premium</span>
                    )}
                  </div>
                  <div className="mt-1.5">
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-tighter bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-400">
                      {form.category}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 ml-4">
                {form.isLocal && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); printForm45(); }}
                    className="p-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-blue-600 rounded-xl transition-colors"
                    title="Print / Save as PDF"
                  >
                    <Printer size={18} />
                  </button>
                )}
                <button 
                  onClick={() => handleDownload(form)}
                  className="flex items-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-blue-600/20 transition-all active:scale-95"
                >
                  <Download size={14} />
                  <span>{form.isLocal ? 'Save PDF' : 'Download'}</span>
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="py-20 text-center opacity-30">
            <p className="text-xs font-bold uppercase tracking-widest">No resources found in current node</p>
          </div>
        )}
      </div>

      <footer className="p-8 text-center bg-zinc-100 dark:bg-zinc-950/50">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] dark:text-white opacity-40">Juritix Intelligence Network • 2025</p>
      </footer>
    </div>
  );
};

export default LegalLibrary;
