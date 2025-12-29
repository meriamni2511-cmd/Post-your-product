
import React, { useState, useRef, useEffect } from 'react';
import { AppState, PosterStyle, AspectRatio, GeneratedPoster } from './types';
import { LOCATIONS, STYLES, RATIOS } from './constants';
import Header from './components/Header';
import StepIndicator from './components/StepIndicator';
import ShareModal from './components/ShareModal';
import { generatePosterPlacement, planCampaign } from './services/geminiService';

const SAMPLE_IMAGES = [
  { name: 'Swiss Watch', url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=400', icon: '⌚' },
  { name: 'Luxury Scent', url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=400', icon: '✨' },
  { name: 'Sport Shoe', url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400', icon: '👟' },
  { name: 'Tech Glass', url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&q=80&w=400', icon: '🕶️' }
];

const LOADING_PHASES = [
  "Analyzing Product...",
  "Contextualizing Scene...",
  "Calibrating Perspective...",
  "Simulating Light...",
  "Synthesizing Pixels...",
  "Finalizing Asset..."
];

const ResultCard: React.FC<{
  result: GeneratedPoster;
  onRetry: (id: string) => void;
  onShare: (poster: GeneratedPoster) => void;
  onDownload: (url: string, name: string) => void;
}> = ({ result, onRetry, onShare, onDownload }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [fakeProgress, setFakeProgress] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (result.status === 'loading') {
      const interval = setInterval(() => {
        setPhaseIndex(prev => (prev + 1) % LOADING_PHASES.length);
      }, 3000);
      
      const progressInterval = setInterval(() => {
        setFakeProgress(prev => Math.min(prev + (Math.random() * 0.5), 98));
      }, 100);

      return () => {
        clearInterval(interval);
        clearInterval(progressInterval);
      };
    } else {
      setFakeProgress(0);
      setPhaseIndex(0);
    }
  }, [result.status]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setMousePos({ x, y });
  };

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => {
    setMousePos({ x: 0.5, y: 0.5 });
    setIsHovered(false);
  };

  const cardTransform = {
    transform: `
      perspective(1200px) 
      rotateX(${(mousePos.y - 0.5) * -8}deg) 
      rotateY(${(mousePos.x - 0.5) * 8}deg)
      scale(${isHovered && result.status === 'completed' ? 1.04 : 1})
      translateZ(0)
    `,
    transition: isHovered 
      ? 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), border-color 0.3s ease, box-shadow 0.3s ease' 
      : 'transform 0.8s cubic-bezier(0.2, 0, 0.2, 1), border-color 0.3s ease, box-shadow 0.3s ease',
  };

  const layer1Transform = { transform: `translate3d(${(mousePos.x - 0.5) * 20}px, ${(mousePos.y - 0.5) * 20}px, 0)` };
  const layer2Transform = { transform: `translate3d(${(mousePos.x - 0.5) * -45}px, ${(mousePos.y - 0.5) * -45}px, 0)` };
  const layer3Transform = { transform: `translate3d(${(mousePos.x - 0.5) * 60}px, ${(mousePos.y - 0.5) * 60}px, 0)` };
  
  const reflectionStyle = {
    background: `linear-gradient(135deg, transparent 0%, rgba(255,255,255,0.05) 45%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.05) 55%, transparent 100%)`,
    transform: `translateX(${(mousePos.x - 0.5) * 80}%) skewX(-20deg) scale(1.2)`,
    width: '250%',
    height: '100%',
    position: 'absolute' as const,
    top: 0,
    left: '-75%',
    pointerEvents: 'none' as const,
    zIndex: 25,
    opacity: result.status === 'completed' ? 1 : 0,
    transition: 'opacity 0.5s ease',
  };

  return (
    <div 
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={cardTransform}
      className={`group relative glass-panel rounded-[2.5rem] overflow-hidden border-white/5 transition-all duration-300 ease-out min-h-[440px] flex flex-col cursor-default will-change-transform ${
        result.status === 'completed' ? 'hover:border-blue-500/40 hover:shadow-2xl hover:shadow-blue-500/30' : 
        result.status === 'error' ? 'border-red-500/20 bg-red-500/5 shadow-2xl shadow-red-500/10' : ''
      }`}
    >
      <div className="absolute inset-0 z-0 bg-slate-950 overflow-hidden pointer-events-none">
        <div 
          className={`absolute inset-[-50%] opacity-25 transition-opacity duration-1000 ${result.status === 'error' ? 'bg-red-500/10' : ''}`}
          style={{
            background: `radial-gradient(circle at ${mousePos.x * 100}% ${mousePos.y * 100}%, ${result.status === 'error' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(59, 130, 246, 0.5)'} 0%, transparent 65%)`,
            filter: 'blur(60px)',
          }}
        />

        <div className="absolute inset-[-10%] opacity-[0.07]" style={layer1Transform}>
           <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1.5px,transparent_1.5px)] [background-size:32px_32px]"></div>
        </div>

        <div className="absolute inset-0 opacity-[0.03]" style={layer2Transform}>
            <div className="absolute top-[10%] left-[15%] w-64 h-64 rounded-full border border-white"></div>
            <div className="absolute bottom-[20%] right-[10%] w-48 h-48 rounded-full border border-white"></div>
        </div>

        <div className="absolute inset-0 opacity-[0.08]" style={layer3Transform}>
          <div className="absolute top-12 left-12 w-16 h-1 bg-white/40 rounded-full"></div>
          <div className="absolute top-12 left-12 w-1 h-16 bg-white/40 rounded-full"></div>
          <div className="absolute bottom-24 right-24 w-8 h-8 border-2 border-white/40 rotate-45"></div>
        </div>

        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.02),rgba(0,255,0,0.01),rgba(0,0,255,0.02))] z-10 [background-size:100%_4px,3px_100%]"></div>
      </div>

      <div style={reflectionStyle} />

      <div className="aspect-video relative overflow-hidden flex-grow flex items-center justify-center z-20 rounded-t-[2.5rem]">
        {result.status === 'loading' ? (
          <div className="flex flex-col items-center justify-center w-full h-full p-8 text-center relative overflow-hidden bg-slate-950/80 backdrop-blur-lg">
            <div className="absolute inset-0 z-0 opacity-[0.15]">
              <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,rgba(59,130,246,0.3)_50%,transparent_100%)] h-1/4 w-full animate-scan" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.2)_0,transparent_70%)] animate-breathe" />
              <div className="absolute inset-[-100%] bg-[linear-gradient(135deg,transparent_45%,rgba(255,255,255,0.05)_50%,transparent_55%)] animate-shimmer-sweep pointer-events-none" />
              <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(255,255,255,0.05)_0,rgba(255,255,255,0.05)_1px,transparent_1px,transparent_20px)]" />
              <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.05)_0,rgba(255,255,255,0.05)_1px,transparent_1px,transparent_20px)]" />
            </div>

            <div className="relative z-10 flex flex-col items-center">
              <div className="w-28 h-28 relative mb-10 group">
                <div className="absolute inset-0 border-[2px] border-blue-500/10 rounded-full scale-125"></div>
                <div className="absolute inset-0 border-[2px] border-t-blue-500/60 border-transparent rounded-full animate-[spin_3s_linear_infinite]"></div>
                <div className="absolute inset-2 border-[2px] border-purple-500/10 rounded-full"></div>
                <div className="absolute inset-2 border-[2px] border-b-purple-500/60 border-transparent rounded-full animate-[spin_2s_linear_infinite_reverse]"></div>
                
                <div className="absolute inset-8 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-full shadow-[0_0_35px_rgba(59,130,246,0.6)] animate-pulse overflow-hidden">
                   <div className="absolute inset-0 bg-white/30 animate-shimmer" />
                   <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/10 to-transparent animate-shimmer-sweep opacity-50" />
                </div>
                
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[1px] bg-blue-400/50 blur-[2px] rotate-45 animate-glitch" />
              </div>
              
              <div className="space-y-3 px-6 w-full">
                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-[0.3em]">
                  <span className="text-blue-400 animate-pulse">{LOADING_PHASES[phaseIndex]}</span>
                  <span className="text-slate-500 font-mono">{Math.floor(fakeProgress)}%</span>
                </div>
                
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-white/5 p-[1px] shadow-inner">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-600 via-purple-500 to-blue-400 rounded-full transition-all duration-300 ease-out relative"
                    style={{ width: `${fakeProgress}%` }}
                  >
                    <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.4)_50%,transparent_100%)] animate-shimmer w-24" />
                  </div>
                </div>

                <div className="pt-2 flex flex-col items-center gap-2">
                   <p className="text-white font-black tracking-widest uppercase text-[10px] drop-shadow-md tracking-[0.2em]">{result.location}</p>
                </div>
              </div>
            </div>
          </div>
        ) : result.status === 'error' ? (
          <div className="flex flex-col items-center justify-center p-8 text-center h-full w-full bg-red-500/10 backdrop-blur-md relative overflow-hidden">
            <div className="absolute inset-0 z-0 opacity-10">
              <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(239,68,68,0.3)_0,rgba(239,68,68,0.3)_1px,transparent_1px,transparent_10px)] animate-scan" />
            </div>

            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center text-red-500 mb-6 animate-pulse shadow-[0_0_30px_rgba(239,68,68,0.3)] z-10 border border-red-500/30">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            
            <div className="space-y-4 max-w-[90%] z-10">
              <div className="space-y-1">
                <p className="text-red-400 text-[10px] font-black uppercase tracking-[0.4em] drop-shadow-sm">Synthesis Fault</p>
                <h4 className="text-white text-lg font-black uppercase tracking-tight">{result.location}</h4>
              </div>
              
              <div className="bg-slate-950/80 p-5 rounded-2xl border border-red-500/20 backdrop-blur-xl group shadow-inner">
                 <p className="text-slate-300 text-[11px] font-mono leading-relaxed text-left selection:bg-red-500/30">
                    <span className="text-red-500/80 font-bold mr-2 uppercase tracking-tighter">[Diagnostic Output]</span>
                    {result.error || "A critical error occurred while mapping the product pixels to the environment grid."}
                 </p>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => onRetry(result.id)}
                  className="flex-grow flex items-center justify-center gap-3 py-4 bg-red-600 hover:bg-red-500 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95 shadow-xl shadow-red-600/20"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Retry Synthesis
                </button>
              </div>
            </div>
          </div>
        ) : (
          <img 
            src={result.url} 
            alt={result.location} 
            className={`w-full h-full object-cover transition-transform duration-[1200ms] cubic-bezier(0.2, 0, 0.2, 1) z-10 ${isHovered ? 'scale-110' : 'scale-100'}`} 
          />
        )}
      </div>

      <div className="p-6 relative z-30 bg-slate-900/60 backdrop-blur-2xl border-t border-white/5 flex flex-col gap-4">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <h4 className={`text-lg font-black tracking-tight transition-colors duration-300 ${result.status === 'error' ? 'text-red-400' : 'text-white'}`}>{result.location}</h4>
            <div className="flex items-center gap-2">
               <span className={`w-1.5 h-1.5 rounded-full ${result.status === 'completed' ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]' : result.status === 'error' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-slate-700 animate-pulse'}`}></span>
               <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">{result.status === 'completed' ? 'Asset Ready' : result.status === 'error' ? 'Failed' : 'Processing...'}</p>
            </div>
          </div>
          {result.status === 'completed' && (
             <div className="flex gap-2">
                <button 
                  onClick={() => onDownload(result.url!, `${result.location.replace(/\s+/g, '-')}-ad.png`)}
                  className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-slate-300 hover:text-white transition-all border border-white/5"
                  title="Download Asset"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </button>
                <button 
                  onClick={() => onShare(result)}
                  className="p-2.5 bg-blue-500/10 hover:bg-blue-500/20 rounded-xl text-blue-400 transition-all border border-blue-500/10"
                  title="Share Campaign"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 100-2.684 3 3 0 000 2.684zm0 12.684a3 3 0 100-2.684 3 3 0 000 2.684z" />
                  </svg>
                </button>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    step: 0,
    productImage: null,
    selectedStyle: PosterStyle.MINIMAL,
    selectedRatio: AspectRatio.PORTRAIT,
    selectedLocations: [],
    isGenerating: false,
    results: [],
  });
  
  const [sharingPoster, setSharingPoster] = useState<GeneratedPoster | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [isUrlLoading, setIsUrlLoading] = useState(false);
  const [isArchitectPlanning, setIsArchitectPlanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setState(prev => ({ ...prev, productImage: event.target?.result as string, step: 1 }));
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const loadFromUrl = async (url: string) => {
    if (!url.trim()) return;
    setIsUrlLoading(true);
    setError(null);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("Connection failed. Source server rejected the request.");
      const blob = await response.blob();
      if (!blob.type.startsWith('image/')) throw new Error("Invalid asset type. The URL must point directly to an image file.");
      const reader = new FileReader();
      reader.onloadend = () => {
        setState(prev => ({ ...prev, productImage: reader.result as string, step: 1 }));
        setIsUrlLoading(false);
        setUrlInput('');
      };
      reader.readAsDataURL(blob);
    } catch (err: any) {
      setError("Import Restricted: The source server's security policy (CORS) prevents direct access. Please download the image and upload it manually via 'Local File'.");
      setIsUrlLoading(false);
    }
  };

  const selectSampleImage = async (url: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
      setState(prev => ({ ...prev, productImage: base64, step: 1 }));
      setError(null);
    } catch (error) {
      console.error("Error loading sample image:", error);
    }
  };

  const handleArchitectTrigger = async () => {
    if (!state.productImage) return;
    setIsArchitectPlanning(true);
    try {
      const plan = await planCampaign(state.productImage);
      // Automatically apply the plan and jump to generation
      const initialResults: GeneratedPoster[] = plan.locationIds.map(locId => ({
        id: Math.random().toString(36).substr(2, 9),
        location: LOCATIONS.find(l => l.id === locId)?.name || locId,
        timestamp: Date.now(),
        status: 'loading'
      }));

      setState(prev => ({ 
        ...prev, 
        selectedStyle: plan.style,
        selectedRatio: plan.ratio,
        selectedLocations: plan.locationIds,
        step: 3, 
        isGenerating: true, 
        results: initialResults 
      }));

      // Start actual generation for each planned location
      plan.locationIds.forEach(async (locId, index) => {
        const loc = LOCATIONS.find(l => l.id === locId)!;
        try {
          const url = await generatePosterPlacement(state.productImage!, plan.style, plan.ratio, loc.prompt);
          setState(prev => ({
            ...prev,
            results: prev.results.map((r, idx) => idx === index ? { ...r, status: 'completed', url } : r)
          }));
        } catch (err: any) {
          setState(prev => ({
            ...prev,
            results: prev.results.map((r, idx) => idx === index ? { ...r, status: 'error', error: err.message } : r)
          }));
        }
      });
    } catch (err: any) {
      setError("AI Architect failed to plan: " + err.message);
    } finally {
      setIsArchitectPlanning(false);
    }
  };

  const toggleLocation = (locId: string) => {
    setState(prev => {
      const selected = prev.selectedLocations.includes(locId)
        ? prev.selectedLocations.filter(id => id !== locId)
        : [...prev.selectedLocations, locId];
      return { ...prev, selectedLocations: selected };
    });
  };

  const generatePosters = async () => {
    if (state.selectedLocations.length === 0 || !state.productImage) return;
    const initialResults: GeneratedPoster[] = state.selectedLocations.map(locId => ({
      id: Math.random().toString(36).substr(2, 9),
      location: LOCATIONS.find(l => l.id === locId)?.name || locId,
      timestamp: Date.now(),
      status: 'loading'
    }));
    setState(prev => ({ ...prev, step: 3, isGenerating: true, results: initialResults }));
    state.selectedLocations.forEach(async (locId, index) => {
      const loc = LOCATIONS.find(l => l.id === locId)!;
      try {
        const url = await generatePosterPlacement(state.productImage!, state.selectedStyle, state.selectedRatio, loc.prompt);
        setState(prev => ({
          ...prev,
          results: prev.results.map((r, idx) => idx === index ? { ...r, status: 'completed', url } : r)
        }));
      } catch (err: any) {
        setState(prev => ({
          ...prev,
          results: prev.results.map((r, idx) => idx === index ? { ...r, status: 'error', error: err.message } : r)
        }));
      }
    });
    setState(prev => ({ ...prev, isGenerating: false }));
  };

  const retryPoster = async (id: string) => {
    const poster = state.results.find(r => r.id === id);
    if (!poster) return;
    const loc = LOCATIONS.find(l => l.name === poster.location);
    if (!loc) return;
    setState(prev => ({
      ...prev,
      results: prev.results.map(r => r.id === id ? { ...r, status: 'loading', error: undefined, url: undefined } : r)
    }));
    try {
      const url = await generatePosterPlacement(state.productImage!, state.selectedStyle, state.selectedRatio, loc.prompt);
      setState(prev => ({ ...prev, results: prev.results.map(r => r.id === id ? { ...r, status: 'completed', url } : r) }));
    } catch (err: any) {
      setState(prev => ({ ...prev, results: prev.results.map(r => r.id === id ? { ...r, status: 'error', error: err.message } : r) }));
    }
  };

  const handleDownload = (url: string, name: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-blue-500/30">
      <Header />
      <main className="max-w-6xl mx-auto px-6 py-12 space-y-12">
        <StepIndicator currentStep={state.step} />
        {state.step === 0 && (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="text-center space-y-4">
              <h2 className="text-5xl font-black tracking-tight uppercase">Upload Asset<br/><span className="gradient-text">Capture Attention.</span></h2>
              <p className="text-slate-400 text-lg max-w-2xl mx-auto font-medium">Instantly visualize your products as advertising assets in global locations.</p>
            </div>
            {error && (
              <div className="max-w-2xl mx-auto p-5 bg-red-500/5 border border-red-500/20 rounded-2xl text-red-400 text-[11px] font-mono leading-relaxed text-center uppercase tracking-widest animate-in zoom-in-95 duration-300">
                <span className="font-black text-red-500 mr-2">ALERT:</span> {error}
              </div>
            )}
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <label className="group relative glass-panel rounded-[2.5rem] p-12 flex flex-col items-center justify-center border-dashed border-2 border-white/10 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all cursor-pointer min-h-[300px]">
                  <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center text-blue-400 mb-6 group-hover:scale-110 transition-transform">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-8l-4-4m0 0l-4-4m4 4V4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" /></svg>
                  </div>
                  <h3 className="text-xl font-black uppercase tracking-tight mb-2">Local File</h3>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">PNG, JPG or WEBP (Max 5MB)</p>
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                </label>
                <div className="glass-panel rounded-[2.5rem] p-8 space-y-5">
                   <div className="flex justify-between items-center">
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Remote Import</p>
                      {urlInput && <button onClick={() => setUrlInput('')} className="text-[9px] font-bold uppercase text-slate-600 hover:text-white transition-colors">Clear</button>}
                   </div>
                   <form onSubmit={(e) => { e.preventDefault(); loadFromUrl(urlInput); }} className="flex flex-col gap-3">
                     <input 
                      type="url" 
                      placeholder="Paste high-res image URL..." 
                      value={urlInput}
                      onChange={(e) => { setUrlInput(e.target.value); if (error) setError(null); }}
                      className="w-full bg-slate-950 border border-white/5 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:border-blue-500/50 transition-all font-medium placeholder:text-slate-700"
                     />
                     <button 
                      type="submit" 
                      disabled={isUrlLoading || !urlInput.trim()}
                      className="w-full py-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:bg-slate-800 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95"
                     >
                       {isUrlLoading ? "Fetching Hub..." : "Import Remote URL"}
                     </button>
                   </form>
                </div>
              </div>
              <div className="glass-panel rounded-[2.5rem] p-10 space-y-6">
                <h3 className="text-xl font-black uppercase tracking-tight">Rapid Testing</h3>
                <div className="grid grid-cols-2 gap-4">
                  {SAMPLE_IMAGES.map((img) => (
                    <button key={img.name} onClick={() => selectSampleImage(img.url)} className="group relative h-32 rounded-2xl overflow-hidden border border-white/5 hover:border-blue-500/50 transition-all">
                      <img src={img.url} alt={img.name} className="w-full h-full object-cover opacity-30 group-hover:opacity-100 group-hover:scale-110 transition-all" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 to-transparent" />
                      <div className="absolute bottom-4 left-4 flex items-center gap-2">
                        <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">{img.name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        {state.step === 1 && (
          <div className="space-y-12 animate-in fade-in slide-in-from-right-4 duration-500">
             <div className="grid md:grid-cols-2 gap-12">
                <div className="space-y-8">
                  <div className="flex justify-between items-center">
                    <h3 className="text-2xl font-black flex items-center gap-3 uppercase tracking-tight">Style Aesthetic</h3>
                    <button 
                      onClick={handleArchitectTrigger}
                      disabled={isArchitectPlanning}
                      className="group flex items-center gap-3 px-6 py-3 bg-purple-600/10 border border-purple-500/30 rounded-xl hover:bg-purple-600 hover:text-white transition-all disabled:opacity-50"
                    >
                      <div className={`w-2 h-2 rounded-full bg-purple-400 ${isArchitectPlanning ? 'animate-ping' : ''}`} />
                      <span className="text-[10px] font-black uppercase tracking-widest">{isArchitectPlanning ? 'Planning...' : 'AI Architect'}</span>
                    </button>
                  </div>
                  <div className="grid gap-4">
                    {STYLES.map(style => (
                      <button key={style.id} onClick={() => setState(prev => ({ ...prev, selectedStyle: style.id }))} className={`p-6 rounded-2xl border-2 text-left transition-all ${state.selectedStyle === style.id ? "bg-blue-600/10 border-blue-500 shadow-lg shadow-blue-500/10" : "bg-slate-900/50 border-white/5 hover:border-white/10"}`}>
                        <div className={`font-black text-lg mb-1 uppercase tracking-tight ${state.selectedStyle === style.id ? 'text-blue-400' : 'text-white'}`}>{style.label}</div>
                        <div className="text-sm text-slate-400 font-medium">{style.description}</div>
                      </button>
                    ))}
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-2xl font-black flex items-center gap-3 uppercase tracking-tight">Display Ratio</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {RATIOS.map(ratio => (
                        <button key={ratio.id} onClick={() => setState(prev => ({ ...prev, selectedRatio: ratio.id }))} className={`p-5 rounded-2xl border-2 text-center font-black uppercase tracking-[0.2em] text-[10px] transition-all ${state.selectedRatio === ratio.id ? "bg-purple-600/10 border-purple-500 text-purple-400" : "bg-slate-900/50 border-white/5 text-slate-500"}`}>{ratio.label}</button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="space-y-6">
                   <div className="glass-panel rounded-[2.5rem] p-8 space-y-6 sticky top-8">
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Asset Verification</p>
                      <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-900 border border-white/10 relative shadow-2xl">
                        {state.productImage && <img src={state.productImage} alt="Product" className="w-full h-full object-contain p-6" />}
                      </div>
                      <button onClick={() => setState(prev => ({ ...prev, step: 2 }))} className="w-full py-5 rounded-2xl bg-blue-600 hover:bg-blue-500 font-black transition-all text-[11px] uppercase tracking-[0.3em]">Confirm & Next</button>
                   </div>
                </div>
             </div>
          </div>
        )}
        {state.step === 2 && (
          <div className="space-y-12 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-black uppercase tracking-tight">Channel Selection</h2>
              <p className="text-slate-400 max-w-xl mx-auto font-medium">Select iconic environments for your product placement.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {LOCATIONS.map(loc => (
                <button key={loc.id} onClick={() => toggleLocation(loc.id)} className={`group relative p-8 rounded-[2.5rem] border-2 text-left transition-all ${state.selectedLocations.includes(loc.id) ? "bg-blue-600/10 border-blue-500 shadow-xl" : "bg-slate-900/50 border-white/5 hover:border-white/20"}`}>
                  <div className="text-4xl mb-4 transition-transform duration-500">{loc.icon}</div>
                  <h4 className="text-xl font-black mb-2 uppercase tracking-tight transition-colors group-hover:text-blue-400">{loc.name}</h4>
                  <div className={`absolute top-8 right-8 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${state.selectedLocations.includes(loc.id) ? "bg-blue-500 border-blue-500 text-white" : "border-slate-700"}`}>
                    {state.selectedLocations.includes(loc.id) && "✓"}
                  </div>
                </button>
              ))}
            </div>
            <div className="flex justify-center pt-10 border-t border-white/5">
              <button disabled={state.selectedLocations.length === 0} onClick={generatePosters} className={`px-14 py-5 rounded-2xl font-black text-sm transition-all uppercase tracking-[0.3em] ${state.selectedLocations.length > 0 ? "bg-blue-600 hover:bg-blue-500 text-white shadow-xl shadow-blue-500/20 active:scale-95" : "bg-slate-800 text-slate-500 cursor-not-allowed"}`}>Launch Synthesis ({state.selectedLocations.length})</button>
            </div>
          </div>
        )}
        {state.step === 3 && (
          <div className="space-y-12 animate-in fade-in zoom-in-95 duration-500">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-10">
              <div className="space-y-3">
                <h2 className="text-5xl font-black uppercase tracking-tight">Active Campaign</h2>
                <p className="text-slate-400 font-medium max-w-2xl leading-relaxed">High-fidelity brand assets mapped across global hubs with perspective-perfect accuracy.</p>
              </div>
              <button onClick={() => setState({ step: 0, productImage: null, selectedStyle: PosterStyle.MINIMAL, selectedRatio: AspectRatio.PORTRAIT, selectedLocations: [], isGenerating: false, results: [] })} className="px-10 py-5 rounded-[2rem] bg-slate-900 border border-white/10 font-black text-[10px] uppercase tracking-[0.2em] hover:border-blue-500/50 transition-all shadow-2xl">New Project</button>
            </div>
            <div className="grid md:grid-cols-2 gap-10">
              {state.results.map(result => (
                <ResultCard key={result.id} result={result} onRetry={retryPoster} onShare={setSharingPoster} onDownload={handleDownload} />
              ))}
            </div>
          </div>
        )}
      </main>
      {sharingPoster && <ShareModal poster={sharingPoster} onClose={() => setSharingPoster(null)} />}
    </div>
  );
};

export default App;
