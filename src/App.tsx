import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Smartphone, 
  Wrench, 
  Instagram, 
  Youtube, 
  Facebook, 
  Cpu, 
  ExternalLink,
  CheckCircle2,
  Globe,
  ChevronDown,
  BrainCircuit,
  Loader2,
  Users,
  RefreshCcw,
  Settings,
  HelpCircle,
  X,
  Key,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { getUnifiedAnalysis, type UnifiedAnalysis } from './services/gemini';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const LANGUAGES = [
  { code: 'English', label: 'English' },
  { code: 'Malayalam', label: 'മലയാളം' },
  { code: 'Hindi', label: 'हिन्दी' },
  { code: 'Tamil', label: 'தமிழ்' },
];

export default function App() {
  const [model, setModel] = useState('');
  const [problem, setProblem] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [language, setLanguage] = useState('Malayalam');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<UnifiedAnalysis | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [customKey, setCustomKey] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('CUSTOM_GEMINI_API_KEY') || '';
    }
    return '';
  });

  const saveApiKey = (key: string) => {
    setCustomKey(key);
    if (key.trim()) {
      localStorage.setItem('CUSTOM_GEMINI_API_KEY', key.trim());
    } else {
      localStorage.removeItem('CUSTOM_GEMINI_API_KEY');
    }
  };

  useEffect(() => {
    if (showResults && model && problem) {
      performAnalysis();
    }
  }, [language]);

  const performAnalysis = async () => {
    setAnalyzing(true);
    try {
      const result = await getUnifiedAnalysis(model, problem, language);
      setAnalysisResult(result);
    } catch (error) {
      console.error(error);
      alert('Analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSearch = () => {
    if (!model.trim() || !problem.trim()) {
      alert('Please enter both Phone Model and Problem');
      return;
    }
    
    setShowResults(true);
    setAnalysisResult(null);
    performAnalysis();
  };

  const openPlatform = (platform: string) => {
    const query = `${model} ${problem} repair solution`;
    const encodedQuery = encodeURIComponent(query);
    let url = '';

    switch (platform) {
      case 'Instagram':
        url = `https://www.google.com/search?q=site:instagram.com+${encodedQuery}`;
        break;
      case 'YouTube':
        url = `https://www.youtube.com/results?search_query=${encodeURIComponent(model)}+${encodeURIComponent(problem)}+repair`;
        break;
      case 'Facebook':
        url = `https://www.facebook.com/groups/borneoschematic/search/?q=${encodedQuery}`;
        break;
    }

    if (url) {
      window.open(url, '_blank');
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white font-sans selection:bg-blue-500/30 relative overflow-x-hidden">
      {/* Background Image */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img 
          src="https://images.aistudio.google.com/b/hv66fauimh7evh4pbre7tp/7106560412674332308/0.png" 
          alt="Background"
          className="w-full h-full object-cover opacity-20"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0B]/50 via-[#0A0A0B]/80 to-[#0A0A0B]" />
      </div>

      {/* Content Wrapper */}
      <div className="relative z-10">
        {/* Top Header */}
      <header className="border-b border-white/5 bg-[#111114]/80 backdrop-blur-md sticky top-0 z-20 px-6 py-4">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
              <Cpu className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">ODOX FIND SOLUTION AI</h1>
              <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] font-mono">Mobile Repair Assistant</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowHelp(true)}
              className="p-1.5 hover:bg-white/5 rounded-full transition-colors text-white/40 hover:text-blue-400"
              title="Help"
            >
              <HelpCircle size={18} />
            </button>
            <button 
              onClick={() => setShowSettings(true)}
              className="p-1.5 hover:bg-white/5 rounded-full transition-colors text-white/40 hover:text-blue-400"
              title="Settings"
            >
              <Settings size={18} />
            </button>
            <button 
              onClick={() => setLanguage('Malayalam')}
              className="p-1.5 hover:bg-white/5 rounded-full transition-colors text-white/40 hover:text-blue-400"
              title="Reset Language"
            >
              <RefreshCcw size={14} />
            </button>
            <div className="relative group">
              <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/10 hover:border-white/20 transition-all cursor-pointer">
                <Globe size={14} className="text-blue-400" />
                <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-transparent text-[10px] font-bold uppercase tracking-wider appearance-none pr-4 focus:outline-none cursor-pointer"
                >
                  {LANGUAGES.map(lang => (
                    <option key={lang.code} value={lang.code} className="text-black">{lang.label}</option>
                  ))}
                </select>
                <ChevronDown size={10} className="absolute right-3 pointer-events-none opacity-50" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-xl mx-auto p-6 space-y-8 pb-24">
        {/* Input Section */}
        <section className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-mono uppercase tracking-widest text-white/30 ml-1">Phone Model</label>
            <div className="relative group">
              <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-blue-500 transition-colors" />
              <input
                type="text"
                placeholder="e.g. Samsung A73"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all placeholder:text-white/10 text-lg"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-mono uppercase tracking-widest text-white/30 ml-1">Problem / Complaint</label>
            <div className="relative group">
              <Wrench className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-blue-500 transition-colors" />
              <input
                type="text"
                placeholder="e.g. No Service"
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all placeholder:text-white/10 text-lg"
              />
            </div>
          </div>
        </section>

        {/* Search Button */}
        <button
          onClick={handleSearch}
          disabled={analyzing}
          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-[0.1em] py-6 rounded-2xl transition-all active:scale-[0.98] shadow-2xl shadow-blue-600/30 flex items-center justify-center gap-3 group disabled:opacity-50"
        >
          {analyzing ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <Search className="w-6 h-6 group-hover:scale-110 transition-transform" />
          )}
          <span className="text-xl">{analyzing ? 'Analyzing...' : 'Search Solution'}</span>
        </button>

        {/* Results Section */}
        <AnimatePresence>
          {showResults && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6 pt-4"
            >
              {/* AI Analysis Sections */}
              <div className="space-y-4">
                {/* 1. Technical Analysis */}
                <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                  <div className="bg-blue-600/20 px-5 py-3 border-b border-white/10 flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-blue-400" />
                    <h3 className="font-black uppercase tracking-wider text-xs">1. Technical Analysis</h3>
                  </div>
                  <div className="p-5">
                    {analyzing ? (
                      <div className="flex items-center gap-3 text-white/20 py-4">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-[10px] font-mono uppercase tracking-widest">Generating Technical Guide...</span>
                      </div>
                    ) : (
                      <div className="prose prose-invert prose-sm max-w-none text-white/70 leading-relaxed whitespace-pre-line">
                        {analysisResult?.technical || "No technical analysis available."}
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. PCB Analysis */}
                <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                  <div className="bg-emerald-600/20 px-5 py-3 border-b border-white/10 flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-emerald-400" />
                    <h3 className="font-black uppercase tracking-wider text-xs">2. PCB Analysis</h3>
                  </div>
                  <div className="p-5">
                    {analyzing ? (
                      <div className="flex items-center gap-3 text-white/20 py-4">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-[10px] font-mono uppercase tracking-widest">Extracting Hardware Specs...</span>
                      </div>
                    ) : (
                      <div className="prose prose-invert prose-sm max-w-none text-white/70 leading-relaxed whitespace-pre-line">
                        {analysisResult?.pcb || "No PCB analysis available."}
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. Software Analysis */}
                <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                  <div className="bg-purple-600/20 px-5 py-3 border-b border-white/10 flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-purple-400" />
                    <h3 className="font-black uppercase tracking-wider text-xs">3. Software Analysis</h3>
                  </div>
                  <div className="p-5">
                    {analyzing ? (
                      <div className="flex items-center gap-3 text-white/20 py-4">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-[10px] font-mono uppercase tracking-widest">Checking Software Info...</span>
                      </div>
                    ) : (
                      <div className="prose prose-invert prose-sm max-w-none text-white/70 leading-relaxed whitespace-pre-line">
                        {analysisResult?.software || "No software analysis available."}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Platform Search Buttons */}
              <div className="pt-4 space-y-4">
                <h3 className="text-[10px] font-mono uppercase tracking-[0.3em] text-white/20 text-center">External Search Resources</h3>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => openPlatform('Instagram')}
                    className="flex flex-col items-center gap-2 p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-pink-500/10 hover:border-pink-500/30 transition-all group"
                  >
                    <Instagram className="w-6 h-6 text-pink-500 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Instagram</span>
                  </button>
                  <button
                    onClick={() => openPlatform('YouTube')}
                    className="flex flex-col items-center gap-2 p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-red-500/10 hover:border-red-500/30 transition-all group"
                  >
                    <Youtube className="w-6 h-6 text-red-500 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-bold uppercase tracking-tighter">YouTube</span>
                  </button>
                  <button
                    onClick={() => openPlatform('Facebook')}
                    className="flex flex-col items-center gap-2 p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-blue-500/10 hover:border-blue-500/30 transition-all group"
                  >
                    <Facebook className="w-6 h-6 text-blue-500 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Facebook</span>
                  </button>
                </div>
              </div>

              {/* ODOX Button */}
              <button
                onClick={() => window.open('https://odox.in', '_blank')}
                className="w-full bg-[#F27D26] hover:bg-[#ff8c3a] text-white font-black uppercase tracking-widest py-4 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-lg shadow-[#F27D26]/20"
              >
                <Globe className="w-5 h-5" />
                <span>Open ODOX Website</span>
              </button>

              {/* Community Section */}
              <section className="bg-blue-600/10 border border-blue-500/20 rounded-3xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                    <Users className="text-white w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm uppercase tracking-wider">BORNEO SOLUTION COMMUNITY</h4>
                    <p className="text-[10px] text-white/40 uppercase tracking-wider">Join 10k+ Technicians</p>
                  </div>
                </div>
                <p className="text-xs text-white/60 leading-relaxed">
                  Join our Facebook group to see more repair solutions and discussions.
                </p>
                <button
                  onClick={() => window.open('https://www.facebook.com/groups/794321951308616/', '_blank')}
                  className="w-full bg-white text-blue-600 font-bold py-3 rounded-xl hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
                >
                  <Facebook className="w-4 h-4" />
                  <span>Open Facebook Group</span>
                </button>
              </section>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Branding */}
      <footer className="max-w-xl mx-auto p-8 text-center border-t border-white/5">
        <p className="text-[10px] font-mono text-white/20 uppercase tracking-[0.4em]">ODOX FIND SOLUTION AI • Professional Hardware Terminal</p>
      </footer>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md bg-[#111114] border border-white/10 rounded-3xl p-8 shadow-2xl"
            >
              <button 
                onClick={() => setShowSettings(false)}
                className="absolute right-6 top-6 text-white/20 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-blue-600/20 rounded-xl flex items-center justify-center">
                  <Key className="text-blue-400 w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold">API Settings</h2>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex gap-3">
                  <Info className="text-blue-400 w-5 h-5 shrink-0" />
                  <p className="text-xs text-blue-200/70 leading-relaxed">
                    By default, the app uses a built-in Gemini API key. You can provide your own key here to override it.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-white/30 ml-1">Gemini API Key</label>
                  <input
                    type="password"
                    placeholder="Enter your API key"
                    value={customKey}
                    onChange={(e) => saveApiKey(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-white/10"
                  />
                </div>

                <button
                  onClick={() => setShowSettings(false)}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl transition-all mt-2"
                >
                  Save & Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Help Modal */}
      <AnimatePresence>
        {showHelp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHelp(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md bg-[#111114] border border-white/10 rounded-3xl p-8 shadow-2xl max-h-[80vh] overflow-y-auto"
            >
              <button 
                onClick={() => setShowHelp(false)}
                className="absolute right-6 top-6 text-white/20 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-emerald-600/20 rounded-xl flex items-center justify-center">
                  <HelpCircle className="text-emerald-400 w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold">How to Use</h2>
              </div>

              <div className="space-y-6 text-sm text-white/70 leading-relaxed">
                <section className="space-y-2">
                  <h3 className="text-white font-bold uppercase tracking-wider text-xs">1. Enter Details</h3>
                  <p>Type the phone model (e.g., iPhone 13) and the specific problem (e.g., No Power) in the input fields.</p>
                </section>

                <section className="space-y-2">
                  <h3 className="text-white font-bold uppercase tracking-wider text-xs">2. AI Analysis</h3>
                  <p>Click "Search Solution" to get a detailed technical guide, PCB specifications, and software troubleshooting steps generated by AI.</p>
                </section>

                <section className="space-y-2">
                  <h3 className="text-white font-bold uppercase tracking-wider text-xs">3. External Resources</h3>
                  <p>Use the Instagram, YouTube, and Facebook buttons to find visual guides and community discussions for your specific repair.</p>
                </section>

                <section className="space-y-2">
                  <h3 className="text-white font-bold uppercase tracking-wider text-xs">4. Language Support</h3>
                  <p>You can switch between Malayalam, English, Hindi, and Tamil using the language selector in the header.</p>
                </section>

                <div className="pt-4 border-t border-white/5">
                  <p className="text-[10px] text-white/30 text-center uppercase tracking-widest">ODOX FIND SOLUTION AI v1.0</p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
