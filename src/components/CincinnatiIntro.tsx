import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Play, Volume2, VolumeX, Flame, ArrowRight, Star } from 'lucide-react';
import { AudioEngine } from '../utils/audio';

interface CincinnatiIntroProps {
  onStartFuse: () => void;
  isMuted: boolean;
  toggleMute: () => void;
}

type CinematicStage = 
  | 'welcome' 
  | 'heritage' 
  | 'partnership' 
  | 'faith' 
  | 'career' 
  | 'family' 
  | 'birthday' 
  | 'interactive-street';

export default function CincinnatiIntro({ onStartFuse, isMuted, toggleMute }: CincinnatiIntroProps) {
  const [stage, setStage] = useState<CinematicStage>('welcome');
  const [hasStartedAmbient, setHasStartedAmbient] = useState(false);

  // Background image generated previously
  const bgImage = '/src/assets/images/cincinnati_night_aftermath_1783281869500.jpg';

  // Automated cinematic flow timing
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (stage === 'welcome' || stage === 'interactive-street') return;

    if (stage === 'heritage') {
      timer = setTimeout(() => {
        setStage('partnership');
      }, 3833);
    } else if (stage === 'partnership') {
      timer = setTimeout(() => {
        setStage('faith');
      }, 3833);
    } else if (stage === 'faith') {
      timer = setTimeout(() => {
        setStage('career');
      }, 3833);
    } else if (stage === 'career') {
      timer = setTimeout(() => {
        setStage('family');
      }, 3833);
    } else if (stage === 'family') {
      timer = setTimeout(() => {
        setStage('birthday');
      }, 3833);
    } else if (stage === 'birthday') {
      timer = setTimeout(() => {
        // Start the beautiful night wind and crickets, transition to interactive scene
        AudioEngine.playAmbient();
        setStage('interactive-street');
        setHasStartedAmbient(true);
      }, 4333);
    }

    return () => clearTimeout(timer);
  }, [stage]);

  const handleStartAmbient = () => {
    AudioEngine.init();
    AudioEngine.playChime(440);
    setStage('heritage'); // Start cinematic!
  };

  const handleSkipIntro = () => {
    AudioEngine.init();
    AudioEngine.stopBootsySolo();
    AudioEngine.playAmbient();
    AudioEngine.playChime(700);
    setStage('interactive-street');
    setHasStartedAmbient(true);
  };

  const isCinematicRunning = stage !== 'welcome' && stage !== 'interactive-street';

  // Dynamic content configuration based on current stage
  const getStageDetails = (currentStage: CinematicStage) => {
    switch (currentStage) {
      case 'welcome':
        return {
          context: "Archive 01 // Cincinnati Roots",
          title: "Historical Archive",
          story: "Cincinnati G.E. history, Landmark Church faith, hardworking parents, sibling laughs, and daughters' love. Before we locate the leftover rocket, let's look back at the beautiful storybook of Uncle Kurt & Aunt Catherine's heritage.",
          themes: "Faith, Labor, Family, Celebration",
          buttonText: "Read Story",
          buttonAction: 'start' as const
        };
      case 'heritage':
        return {
          context: "Legacy 01 // Roots",
          title: "Kurt Edwin Lawrence",
          story: "Honoring Kurt Edwin Lawrence: a hardworking, devoted Cincinnati man whose life is a testament to integrity, strong family roots, and high-contrast character.",
          themes: "Queen City Roots, Integrity, Respect",
          buttonText: "Skip Prologue",
          buttonAction: 'skip' as const
        };
      case 'partnership':
        return {
          context: "Legacy 02 // Companionship",
          title: "Kurt & Catherine",
          story: "A beautiful partnership built on love, mutual respect, and faith. Together, they have created a warm haven filled with laughter, inspiring everyone who steps through their doors.",
          themes: "True Love, Devotion, Lifelong Partnership",
          buttonText: "Skip Prologue",
          buttonAction: 'skip' as const
        };
      case 'faith':
        return {
          context: "Legacy 03 // Spiritual Roots",
          title: "Landmark Faith & Family",
          story: "Grounded in deep Christian faith, carrying on the beautiful Rawlings lineage. Guided by the values of Landmark Baptist Church, faith is the anchor of his life.",
          themes: "Rawlings Heritage, Landmark Church, Christian Faith",
          buttonText: "Skip Prologue",
          buttonAction: 'skip' as const
        };
      case 'career':
        return {
          context: "Legacy 04 // Pillar of Strength",
          title: "General Electric Aviation",
          story: "Pouring heart and soul into his work at General Electric Aviation. A blue-collar pillar of strength, always providing for his loved ones with quiet dignity and pride.",
          themes: "G.E. Aviation, Industry, Work Ethic",
          buttonText: "Skip Prologue",
          buttonAction: 'skip' as const
        };
      case 'family':
        return {
          context: "Legacy 05 // Sibling & Family Bonds",
          title: "Daughters' Love & Laughter",
          story: "Blessed with sibling laughs that fill the room, and the everlasting pride and love of his daughters. Uncle Kurt's warmth is the heartbeat of this beautiful family circle.",
          themes: "Daughters' Pride, Sibling Laughter, Deep Love",
          buttonText: "Skip Prologue",
          buttonAction: 'skip' as const
        };
      case 'birthday':
        return {
          context: "Legacy 06 // Birthday Milestone",
          title: "Happy Birthday, Uncle Kurt!",
          story: "Happy Birthday to Uncle Kurt on this beautiful July 5th! We honor you, we celebrate you, and we love you beyond words.",
          themes: "Milestone, Celebration, Family Union",
          buttonText: "Skip Prologue",
          buttonAction: 'skip' as const
        };
      case 'interactive-street':
        return {
          context: "Discovery // Interactive Street",
          title: "The Leftover Rocket",
          story: "The boisterous 4th of July sparklers have finished, leaving dewy lawns. Spot the leftover bottle rocket in the gutter and click it below or tap it on-screen to light the fuse!",
          themes: "Aftermath, Discovery, Sparkler Ashes",
          buttonText: "Launch Rocket",
          buttonAction: 'launch' as const
        };
    }
  };

  const details = getStageDetails(stage);

  return (
    <div className="relative w-full h-screen overflow-hidden flex flex-col md:grid md:grid-cols-[80px_1fr_350px] md:grid-rows-[1fr_60px] bg-[#0c0c0e] text-[#e4e4e7] font-mono">
      
      {/* MOBILE HEADER */}
      <div className="md:hidden flex items-center justify-between px-6 py-4 bg-[#0c0c0e] border-b border-white/[0.12] w-full z-30">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 bg-[#ff4d00] rounded-full shadow-[0_0_8px_#ff4d00]" />
          <span className="text-xs tracking-widest uppercase font-bold text-zinc-100">BIRTH-RECORD // ARCHIVE 2026</span>
        </div>
        <button 
          onClick={toggleMute}
          className="p-1.5 bg-white/5 border border-white/10 rounded-lg text-zinc-300 hover:text-white"
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-green-400" />}
        </button>
      </div>

      {/* LEFT SIDEBAR (Desktop only) */}
      <aside className="border-r border-white/[0.12] flex flex-col items-center justify-between py-8 h-full bg-[#0c0c0e] z-20 md:flex hidden">
        <div className="w-3 h-3 bg-[#ff4d00] rounded-full shadow-[0_0_8px_#ff4d00]" />
        <div className="[writing-mode:vertical-rl] text-[10px] tracking-[0.3em] uppercase text-[#ff4d00] font-bold py-4">
          BIRTH-RECORD // ARCHIVE 2026
        </div>
        <button 
          onClick={toggleMute}
          className="text-[#e4e4e7] hover:text-[#ff4d00] transition-colors cursor-pointer p-2 rounded-full hover:bg-white/5"
          title={isMuted ? "Unmute sounds" : "Mute sounds"}
        >
          {isMuted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-green-400" />}
        </button>
      </aside>

      {/* CENTER MAIN STAGE */}
      <main className="relative border-r border-white/[0.12] h-full overflow-hidden flex flex-col justify-end bg-black z-10 min-h-[350px]">
        
        {/* Background Image with Ambient Dark Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-[6000ms] ease-out scale-100 select-none"
          style={{ 
            backgroundImage: `url(${bgImage})`,
            filter: stage !== 'interactive-street' ? 'brightness(0.12) contrast(1.1) saturate(0.5)' : 'brightness(0.38) contrast(1.15) saturate(0.85)'
          }}
        />

        {/* Atmospheric Smoke Overlay */}
        <div className="absolute inset-0 pointer-events-none mix-blend-screen opacity-35">
          <div className="absolute top-1/2 left-0 w-full h-[50%] bg-gradient-to-t from-slate-950/60 to-transparent blur-3xl animate-pulse" />
        </div>

        {/* Subtle, atmospheric background emblems for G.E. and Liberty University during cinematic slides */}
        {stage !== 'interactive-street' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.35 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none"
          >
            <style>{`
              @keyframes ultra-slow-spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
              .animate-ultra-slow-spin {
                animation: ultra-slow-spin 180s linear infinite;
              }
            `}</style>

            {/* Left background: G.E. Aviation */}
            <div className="absolute left-[6%] top-[10%] md:left-[10%] md:top-[12%] flex flex-col items-center">
              <svg viewBox="0 0 100 100" className="w-16 h-16 md:w-20 md:h-20 stroke-cyan-500/25 fill-none text-cyan-400/10">
                <circle cx="50" cy="50" r="46" strokeWidth="0.5" strokeDasharray="2 3" />
                <circle cx="50" cy="50" r="40" strokeWidth="0.75" />
                <circle cx="50" cy="50" r="34" strokeWidth="0.5" strokeDasharray="4 2" />
                <g className="animate-ultra-slow-spin" style={{ transformOrigin: '50px 50px' }}>
                  <path d="M50 50 Q40 30 50 10 Q60 30 50 50" strokeWidth="0.75" />
                  <path d="M50 50 Q70 40 90 50 Q70 60 50 50" strokeWidth="0.75" />
                  <path d="M50 50 Q60 70 50 90 Q40 70 50 50" strokeWidth="0.75" />
                  <path d="M50 50 Q30 60 10 50 Q30 40 50 50" strokeWidth="0.75" />
                </g>
                <circle cx="50" cy="50" r="8" fill="rgba(6, 182, 212, 0.05)" strokeWidth="0.75" />
              </svg>
              <div className="text-center mt-2 opacity-50">
                <span className="text-[6.5px] md:text-[7.5px] tracking-[0.25em] font-mono font-bold text-cyan-400/50 uppercase block">G.E. AVIATION</span>
                <span className="text-[5px] md:text-[5.5px] tracking-[0.15em] font-mono text-zinc-500/50 uppercase block">Cincinnati Propulsion</span>
              </div>
            </div>

            {/* Right background: Liberty University */}
            <div className="absolute right-[6%] top-[12%] md:right-[10%] md:top-[14%] flex flex-col items-center">
              <svg viewBox="0 0 100 100" className="w-16 h-16 md:w-20 md:h-20 stroke-amber-500/25 fill-none text-amber-400/10">
                <path d="M25 20 C25 20 50 15 50 15 C50 15 75 20 75 20 C75 20 78 60 50 85 C22 60 25 20 25 20 Z" strokeWidth="0.75" />
                <path d="M29 24 C29 24 50 20 50 20 C50 20 71 24 71 24 C71 24 73 57 50 79 C27 57 29 24 29 24 Z" strokeWidth="0.5" strokeDasharray="2 2" />
                <path d="M50 35 Q44 26 50 20 Q56 26 50 35" fill="rgba(245, 158, 11, 0.05)" strokeWidth="0.75" className="animate-pulse" />
                <path d="M50 35 L50 52" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M38 52 C44 50 50 53 50 53 C50 53 56 50 62 52 L62 62 C56 60 50 63 50 63 C50 63 44 60 38 62 Z" strokeWidth="0.75" />
                <line x1="50" y1="53" x2="50" y2="63" strokeWidth="0.75" />
              </svg>
              <div className="text-center mt-2 opacity-50">
                <span className="text-[6.5px] md:text-[7.5px] tracking-[0.25em] font-mono font-bold text-amber-500/50 uppercase block">LIBERTY UNIVERSITY</span>
                <span className="text-[5px] md:text-[5.5px] tracking-[0.15em] font-mono text-zinc-500/50 uppercase block">Family Faith & Divinity</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* 1. CINEMATIC OVERLAY ON BLACK BACKDROP (inside Center main-stage) */}
        <AnimatePresence mode="wait">
          {isCinematicRunning && (
            <motion.div 
              key={stage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#050508]/95 px-6 text-center select-none"
            >
              {/* Skip Intro button top right of center stage */}
              <button 
                onClick={handleSkipIntro}
                className="absolute top-6 right-6 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-[10px] font-mono uppercase tracking-widest text-zinc-400 hover:text-white transition-all cursor-pointer"
              >
                Skip Prologue ⏭
              </button>

              {/* Stage content */}
              <div className="max-w-xl w-full flex flex-col items-center justify-center min-h-[180px]">
                {stage === 'heritage' && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="space-y-3"
                  >
                    <span className="text-[10px] font-mono tracking-[0.25em] text-[#ff4d00] block uppercase font-bold">CINCINNATI LEGACY</span>
                    <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-white font-syne uppercase">
                      Kurt Edwin Lawrence
                    </h1>
                    <p className="text-xs text-zinc-400 font-mono tracking-widest uppercase">
                      A legacy of devotion and integrity
                    </p>
                  </motion.div>
                )}

                {stage === 'partnership' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8 }}
                    className="space-y-3"
                  >
                    <span className="text-[10px] font-mono tracking-[0.25em] text-[#ff4d00] block uppercase font-bold">LIFELONG COMPANIONSHIP</span>
                    <h2 className="text-xl md:text-3xl font-extrabold text-[#d6c3a2] font-syne uppercase">
                      Kurt & Catherine
                    </h2>
                    <p className="text-xs text-zinc-400 font-mono tracking-wide max-w-sm mx-auto">
                      A beautiful partnership built on love, respect, and shared laughter
                    </p>
                  </motion.div>
                )}

                {stage === 'faith' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="space-y-3"
                  >
                    <span className="text-[10px] font-mono tracking-[0.25em] text-[#ff4d00] block uppercase font-bold">FOUNDATION OF FAITH</span>
                    <h2 className="text-xl md:text-3xl font-extrabold text-white font-syne uppercase">
                      Landmark Faith & Family
                    </h2>
                    <p className="text-xs text-[#d6c3a2] font-mono max-w-sm mx-auto">
                      "Grounded in deep faith and carrying on the beautiful Rawlings lineage."
                    </p>
                  </motion.div>
                )}

                {stage === 'career' && (
                  <motion.div
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    className="space-y-3"
                  >
                    <span className="text-[9px] font-mono tracking-[0.25em] text-[#ff4d00] block uppercase font-bold">PILLAR OF STRENGTH</span>
                    <h2 className="text-xl md:text-3xl font-extrabold text-white font-syne uppercase">
                      General Electric Aviation
                    </h2>
                    <span className="text-[9px] font-mono text-cyan-300 bg-cyan-950/40 px-3 py-1 rounded-lg border border-cyan-800/30 inline-block uppercase tracking-wider font-bold">
                      🔧 G.E. Aviation — Retired with Honor
                    </span>
                  </motion.div>
                )}

                {stage === 'family' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8 }}
                    className="space-y-3"
                  >
                    <span className="text-[10px] font-mono tracking-[0.25em] text-[#ff4d00] block uppercase font-bold">A HEARTFELT CIRCLE</span>
                    <h2 className="text-xl md:text-3xl font-extrabold text-white font-syne uppercase">
                      Daughters' Love & Sibling Laughs
                    </h2>
                    <p className="text-xs text-zinc-400 font-mono max-w-sm mx-auto">
                      The everlasting pride of his daughters and the heartbeat of a loving home.
                    </p>
                  </motion.div>
                )}

                {stage === 'birthday' && (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1.05, opacity: 1 }}
                    transition={{ duration: 0.8 }}
                    className="space-y-4"
                  >
                    <div className="flex justify-center gap-1.5 text-orange-500">
                      <Star className="w-5 h-5 fill-current animate-spin" style={{ animationDuration: '6s' }} />
                      <span className="text-3xl">🎂</span>
                      <Star className="w-5 h-5 fill-current animate-spin" style={{ animationDuration: '6s' }} />
                    </div>
                    <h1 className="text-3xl md:text-5xl font-black tracking-widest text-[#fef08a] font-syne uppercase">
                      Happy Birthday
                    </h1>
                    <p className="text-xs font-mono tracking-[0.3em] text-[#d6c3a2] uppercase font-bold">
                      Honoring Uncle Kurt // July 5, 2026
                    </p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 2. INITIAL WELCOME CONTENT OVERLAY IN CENTER STAGE */}
        {stage === 'welcome' && (
          <div className="absolute inset-0 z-20 flex flex-col justify-end p-8 md:p-12 bg-gradient-to-t from-[#0c0c0e]/95 via-black/30 to-transparent">
            <span className="text-[11px] uppercase tracking-[0.25em] text-[#ff4d00] font-black mb-4 block">
              Subject 01
            </span>
            <h1 className="font-syne text-[40px] sm:text-6xl md:text-[68px] lg:text-[76px] uppercase font-black tracking-tight leading-[0.82] text-zinc-100 max-w-2xl select-none">
              Celebrating<br />
              Uncle<br />
              Kurt's<br />
              Birthday
            </h1>
          </div>
        )}

        {/* 3. GLOWING SCENERY BILLBOARDS (GE, Daughters, & Landmark Church) */}
        {stage === 'interactive-street' && (
          <div className="absolute inset-0 z-0 pointer-events-none">
            {/* G.E. NEON SIGN (Left Background) */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 0.8, scale: 1 }}
              transition={{ delay: 0.6, duration: 1.2 }}
              className="absolute left-[4%] top-[20%] md:left-[10%] md:top-[22%] flex flex-col items-center select-none"
            >
              <div className="w-14 h-14 rounded-full border-2 border-cyan-400/40 bg-cyan-950/40 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.4)] relative">
                <span className="text-[#22d3ee] font-serif text-xl font-black italic tracking-tighter select-none font-sans">GE</span>
                <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
              </div>
              <div className="w-[2px] h-32 bg-gradient-to-b from-slate-800 to-black/20" />
              <div className="absolute top-[72px] bg-slate-950/90 border border-cyan-500/20 px-2 py-0.5 rounded text-[7px] font-mono text-cyan-300 tracking-wide whitespace-nowrap">
                🔧 G.E. CINCINNATI RETIRED
              </div>
            </motion.div>

            {/* DAUGHTERS' NEON MARQUEE BILLBOARD (Center Background) */}
            <motion.div 
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 0.95, y: 0, scale: 1 }}
              transition={{ delay: 0.7, duration: 1.2 }}
              className="absolute left-[3%] right-[3%] top-[4%] sm:left-[22%] sm:right-[22%] md:left-[32%] md:right-[32%] md:top-[6%] flex flex-col items-center select-none"
            >
              <div className="bg-[#0b0a14]/95 border-2 border-pink-500/50 rounded-2xl p-3 shadow-[0_0_25px_rgba(236,72,153,0.35)] text-center w-full max-w-[270px] relative">
                {/* Marquee decorative bulb lights */}
                <div className="absolute -top-1.5 inset-x-0 flex justify-between px-3 pointer-events-none">
                  <span className="w-2 h-2 bg-pink-500 rounded-full animate-ping" style={{ animationDuration: '1.2s' }} />
                  <span className="w-2 h-2 bg-purple-500 rounded-full animate-ping" style={{ animationDuration: '1.8s' }} />
                  <span className="w-2 h-2 bg-yellow-400 rounded-full animate-ping" style={{ animationDuration: '1.4s' }} />
                  <span className="w-2 h-2 bg-rose-500 rounded-full animate-ping" style={{ animationDuration: '2.2s' }} />
                </div>

                <span className="text-[7.5px] font-mono text-pink-400 tracking-[0.25em] block uppercase font-bold animate-pulse">
                  🌸 DAUGHTERS' LIGHTS SYSTEM
                </span>

                {/* 2x2 Glowing Neon Lights for each daughter's name */}
                <div className="grid grid-cols-2 gap-1.5 mt-2.5">
                  {/* Sarah */}
                  <div className="bg-rose-950/40 border border-rose-500/30 rounded-lg py-1.5 px-2 flex flex-col items-center justify-center shadow-[0_0_10px_rgba(244,63,94,0.1)]">
                    <span className="text-[5.5px] text-rose-400/50 font-bold tracking-widest block uppercase">Daughter 01</span>
                    <span className="text-[11px] font-bold text-white tracking-widest uppercase drop-shadow-[0_0_5px_#f43f5e] animate-pulse [animation-duration:1.1s]">
                      SARAH
                    </span>
                  </div>
                  {/* Hannah */}
                  <div className="bg-pink-950/40 border border-pink-500/30 rounded-lg py-1.5 px-2 flex flex-col items-center justify-center shadow-[0_0_10px_rgba(236,72,153,0.1)]">
                    <span className="text-[5.5px] text-pink-400/50 font-bold tracking-widest block uppercase">Daughter 02</span>
                    <span className="text-[11px] font-bold text-white tracking-widest uppercase drop-shadow-[0_0_5px_#ec4899] animate-pulse [animation-duration:1.5s]">
                      HANNAH
                    </span>
                  </div>
                  {/* Rachel */}
                  <div className="bg-purple-950/40 border border-purple-500/30 rounded-lg py-1.5 px-2 flex flex-col items-center justify-center shadow-[0_0_10px_rgba(168,85,247,0.1)]">
                    <span className="text-[5.5px] text-purple-400/50 font-bold tracking-widest block uppercase">Daughter 03</span>
                    <span className="text-[11px] font-bold text-white tracking-widest uppercase drop-shadow-[0_0_5px_#a855f7] animate-pulse [animation-duration:1.3s]">
                      RACHEL
                    </span>
                  </div>
                  {/* Rebecca */}
                  <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-lg py-1.5 px-2 flex flex-col items-center justify-center shadow-[0_0_10px_rgba(99,102,241,0.1)]">
                    <span className="text-[5.5px] text-indigo-400/50 font-bold tracking-widest block uppercase">Daughter 04</span>
                    <span className="text-[11px] font-bold text-white tracking-widest uppercase drop-shadow-[0_0_5px_#6366f1] animate-pulse [animation-duration:1.7s]">
                      REBECCA
                    </span>
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                  <span className="text-[6.5px] text-zinc-400 tracking-wider font-mono">Daughters' Pride Active</span>
                </div>
              </div>

              {/* Supporting dual billboard post cables */}
              <div className="flex gap-16 justify-center">
                <div className="w-[1px] h-32 bg-gradient-to-b from-pink-500/20 to-black/5" />
                <div className="w-[1px] h-32 bg-gradient-to-b from-pink-500/20 to-black/5" />
              </div>
            </motion.div>

            {/* LANDMARK CHURCH BILLBOARD (Right Background) */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 0.8, scale: 1 }}
              transition={{ delay: 0.8, duration: 1.2 }}
              className="absolute right-[4%] top-[18%] md:right-[12%] md:top-[19%] flex flex-col items-center select-none"
            >
              <div className="bg-slate-950/90 border border-amber-500/30 rounded-xl p-2.5 shadow-[0_0_12px_rgba(245,158,11,0.25)] text-center max-w-[125px] relative">
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 flex gap-1 bg-black px-1 rounded-full border border-amber-400/20">
                  <span className="w-1 h-1 bg-amber-400 rounded-full animate-pulse" />
                  <span className="w-1 h-1 bg-amber-300 rounded-full animate-ping" />
                </div>
                <span className="text-[6px] font-mono text-amber-400 tracking-widest block uppercase font-bold">⛪ THE ROOTS</span>
                <p className="text-[9px] text-amber-200 font-serif font-bold leading-tight mt-1">Landmark Church</p>
                <p className="text-[7px] text-zinc-400 font-mono mt-0.5">Rawlings & Liberty Div</p>
              </div>
              <div className="flex gap-10 justify-center">
                <div className="w-[2px] h-32 bg-gradient-to-b from-slate-800 to-black/20" />
                <div className="w-[2px] h-32 bg-gradient-to-b from-slate-800 to-black/20" />
              </div>
            </motion.div>
          </div>
        )}

        {/* MAIN STREETSCAPE CHARACTERS & ROCKET */}
        <div className="relative w-full h-[180px] flex justify-center items-end select-none pb-4">
          
          {/* Silhouettes of Uncle Kurt & Aunt Catherine */}
          <div className="flex items-end gap-12 mr-16">
            {/* Lady Silhouette */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={hasStartedAmbient ? { opacity: 0.85, x: 0 } : { opacity: 0 }}
              transition={{ delay: 0.4, duration: 1.0 }}
              className="relative h-[135px] w-[45px] flex items-end justify-center"
            >
              <svg viewBox="0 0 100 300" className="w-full h-full fill-slate-900 drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
                <ellipse cx="50" cy="45" rx="20" ry="22" />
                <rect x="46" y="65" width="8" height="15" />
                <path d="M 35 80 L 65 80 L 72 200 L 28 200 Z" />
                <rect x="42" y="200" width="6" height="85" />
                <rect x="52" y="200" width="6" height="85" />
                <path d="M 35 80 C 25 100 28 140 32 160" stroke="#0f172a" strokeWidth="8" strokeLinecap="round" fill="none" />
                <path d="M 65 80 C 72 100 70 140 64 160" stroke="#0f172a" strokeWidth="8" strokeLinecap="round" fill="none" />
              </svg>
            </motion.div>

            {/* Man Silhouette */}
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={hasStartedAmbient ? { opacity: 0.85, x: 0 } : { opacity: 0 }}
              transition={{ delay: 0.5, duration: 1.0 }}
              className="relative h-[120px] w-[50px] flex items-end justify-center"
            >
              <svg viewBox="0 0 100 260" className="w-full h-full fill-slate-900 drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
                <circle cx="45" cy="40" r="18" />
                <path d="M 32 70 L 65 65 L 55 170 L 25 170 Z" />
                <path d="M 30 170 L 15 250 L 25 250 L 38 185 Z" />
                <path d="M 48 170 L 45 250 L 55 250 L 54 185 Z" />
                <path d="M 58 70 C 75 80 85 105 85 120" stroke="#0f172a" strokeWidth="9" strokeLinecap="round" fill="none" />
              </svg>
              {/* Burning match tip */}
              <motion.div 
                animate={{ scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
                transition={{ repeat: Infinity, duration: 1.2 }}
                className="absolute top-[52%] right-[-4px] w-2.5 h-2.5 bg-amber-500 rounded-full blur-[0.5px] shadow-[0_0_8px_#f97316] flex items-center justify-center"
              >
                <Flame className="w-2.5 h-2.5 text-orange-200" />
              </motion.div>
            </motion.div>
          </div>

          {/* Dogs */}
          <div className="absolute right-[52%] bottom-3 flex items-end gap-4">
            {/* Fluffy White Dog */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={hasStartedAmbient ? { opacity: 0.95, scale: 0.9 } : { opacity: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="relative w-10 h-10 flex items-end"
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <circle cx="50" cy="55" r="22" fill="#f8fafc" />
                <circle cx="40" cy="55" r="18" fill="#f1f5f9" />
                <circle cx="35" cy="35" r="15" fill="#f8fafc" />
                <path d="M 24 34 L 20 38 L 28 38 Z" fill="#cbd5e1" />
                <circle cx="20" cy="36" r="2" fill="#0f172a" />
                <circle cx="30" cy="32" r="1.5" fill="#0f172a" />
                <path d="M 32 23 C 35 15 42 15 40 23 Z" fill="#cbd5e1" />
                <path d="M 40 25 C 43 18 48 18 46 25 Z" fill="#e2e8f0" />
                <rect x="42" y="70" width="6" height="15" rx="3" fill="#cbd5e1" />
                <rect x="52" y="70" width="6" height="15" rx="3" fill="#cbd5e1" />
                <rect x="32" y="70" width="6" height="15" rx="3" fill="#f8fafc" />
                <motion.path 
                  animate={{ rotate: [-8, 12, -8] }}
                  transition={{ repeat: Infinity, duration: 0.3, ease: "easeInOut" }}
                  style={{ transformOrigin: "65px 55px" }}
                  d="M 65 55 C 75 45 80 35 75 25 C 70 30 68 45 65 55" 
                  fill="#f8fafc" 
                />
              </svg>
            </motion.div>

            {/* Dark Grey Frenchie */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={hasStartedAmbient ? { opacity: 0.95, scale: 0.85 } : { opacity: 0 }}
              transition={{ delay: 0.7, duration: 0.8 }}
              className="relative w-9 h-9 flex items-end"
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <rect x="35" y="45" width="38" height="26" rx="10" fill="#334155" />
                <ellipse cx="42" cy="58" rx="5" ry="12" fill="#f1f5f9" />
                <rect x="38" y="65" width="8" height="16" rx="4" fill="#1e293b" />
                <rect x="48" y="65" width="8" height="16" rx="4" fill="#334155" />
                <rect x="60" y="65" width="8" height="16" rx="4" fill="#1e293b" />
                <rect x="68" y="65" width="8" height="16" rx="4" fill="#334155" />
                <circle cx="32" cy="40" r="16" fill="#334155" />
                <ellipse cx="24" cy="44" rx="7" ry="5" fill="#1e293b" />
                <circle cx="22" cy="42" r="1.8" fill="#090d16" />
                <circle cx="28" cy="36" r="2" fill="#fcd34d" />
                <path d="M 24 28 C 18 10 30 10 30 25 Z" fill="#1e293b" />
                <path d="M 25 28 C 21 16 28 16 28 25 Z" fill="#f43f5e" opacity="0.3" />
                <path d="M 34 26 C 30 8 42 8 40 24 Z" fill="#1e293b" />
                <path d="M 35 26 C 32 14 39 14 38 24 Z" fill="#f43f5e" opacity="0.3" />
                <motion.path
                  animate={{ rotate: [-20, 20, -20] }}
                  transition={{ repeat: Infinity, duration: 0.25, ease: "easeInOut" }}
                  style={{ transformOrigin: "70px 50px" }}
                  d="M 71 52 L 80 50 L 76 56 Z" 
                  fill="#1e293b"
                />
              </svg>
            </motion.div>
          </div>

          {/* LONE BOTTLE ROCKET BUTTON */}
          {hasStartedAmbient && stage === 'interactive-street' && (
            <motion.button
              onClick={() => {
                AudioEngine.playChime(600);
                onStartFuse();
              }}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.95 }}
              className="absolute right-[22%] bottom-2 cursor-pointer focus:outline-none z-20 group"
              style={{ width: '44px', height: '58px' }}
            >
              <div className="absolute inset-0 bg-[#ff4d00]/20 blur-xl rounded-full scale-110 animate-ping group-hover:bg-[#ff4d00]/30" />
              
              <svg viewBox="0 0 100 130" className="w-full h-full drop-shadow-[0_0_12px_rgba(255,77,0,0.8)]">
                <path d="M 35 80 L 65 80 L 65 130 L 35 130 Z" fill="#64748b" opacity="0.4" />
                <path d="M 43 55 L 57 55 L 57 80 L 43 80 Z" fill="#64748b" opacity="0.4" />
                <line x1="50" y1="35" x2="50" y2="110" stroke="#b45309" strokeWidth="3" />
                <rect x="42" y="10" width="16" height="35" rx="1" fill="#ef4444" />
                <path d="M 42 20 L 58 10 L 58 18 L 42 28 Z" fill="#ffffff" />
                <path d="M 42 32 L 58 22 L 58 30 L 42 40 Z" fill="#ffffff" />
                <polygon points="42,10 58,10 50,0" fill="#1e3a8a" />
                <path d="M 50 45 Q 52 52 56 55" stroke="#ff4d00" strokeWidth="2.5" fill="none" className="animate-pulse" />
              </svg>
              
              <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-[#0c0c0e] border border-[#ff4d00]/30 text-[#ff4d00] text-[8px] font-mono py-1 px-2 rounded whitespace-nowrap opacity-95 tracking-widest font-bold group-hover:scale-105 transition-transform shadow-[0_4px_10px_rgba(0,0,0,0.5)]">
                🚀 IGNITE FUSE!
              </div>
            </motion.button>
          )}
        </div>
      </main>

      {/* RIGHT SIDE DATA PANEL */}
      <section className="bg-white/[0.02] p-8 flex flex-col justify-between h-full border-t border-white/[0.12] md:border-t-0 md:h-auto z-20 overflow-y-auto">
        <div className="space-y-6">
          <div className="border-t border-white/[0.12] pt-4">
            <span className="text-[10px] text-[#ff4d00] uppercase tracking-[0.22em] font-black block mb-2">
              {details.context}
            </span>
            <h1 className="text-[28px] md:text-[36px] font-syne uppercase font-black tracking-tight leading-[0.82] text-zinc-100 select-none">
              {details.title.split(' ').map((word, i) => (
                <span key={i} className="block">{word}</span>
              ))}
            </h1>
          </div>
          
          <div className="border-t border-white/[0.12] pt-4">
            <span className="text-[10px] text-[#ff4d00] uppercase tracking-[0.22em] font-black block mb-2">
              THE STORY
            </span>
            <p className="text-xs text-zinc-400 font-mono leading-relaxed">
              {details.story}
            </p>
          </div>

          <div className="border-t border-white/[0.12] pt-4">
            <span className="text-[10px] text-[#ff4d00] uppercase tracking-[0.22em] font-black block mb-2">
              THEMES
            </span>
            <p className="text-xs text-zinc-400 font-mono italic">
              {details.themes}
            </p>
          </div>
        </div>

        <div className="pt-8 mt-auto">
          {details.buttonAction === 'start' && (
            <button 
              onClick={handleStartAmbient}
              className="w-full bg-transparent hover:bg-[#e4e4e7] hover:text-[#0c0c0e] border border-[#e4e4e7] text-[#e4e4e7] p-4 font-mono uppercase font-bold tracking-wider text-xs transition-all duration-200 flex justify-between items-center cursor-pointer"
            >
              Read Story
              <span className="text-lg">→</span>
            </button>
          )}

          {details.buttonAction === 'skip' && (
            <button 
              onClick={handleSkipIntro}
              className="w-full bg-transparent hover:bg-white hover:text-black border border-white/30 text-zinc-300 p-4 font-mono uppercase font-bold tracking-wider text-xs transition-all duration-200 flex justify-between items-center cursor-pointer"
            >
              Skip Prologue
              <span className="text-md">⏭</span>
            </button>
          )}

          {details.buttonAction === 'launch' && (
            <button 
              onClick={() => {
                AudioEngine.playChime(600);
                onStartFuse();
              }}
              className="w-full bg-[#ff4d00]/15 hover:bg-[#ff4d00] border border-[#ff4d00] text-[#ff4d00] hover:text-white p-4 font-mono uppercase font-bold tracking-wider text-xs transition-all duration-300 flex justify-between items-center cursor-pointer shadow-[0_0_15px_rgba(255,77,0,0.15)] hover:shadow-[0_0_25px_rgba(255,77,0,0.4)]"
            >
              Launch Rocket
              <span className="text-lg">🚀</span>
            </button>
          )}
        </div>
      </section>

      {/* BOTTOM STATUS BAR (Desktop only) */}
      <footer className="col-span-3 border-t border-white/[0.12] flex items-center justify-between px-8 text-[10px] uppercase text-zinc-400 font-mono tracking-wider h-[60px] bg-[#0c0c0e] z-20 md:flex hidden">
        <div className="flex gap-8">
          <span className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-[#ff4d00] rounded-full shadow-[0_0_4px_#ff4d00]" /> Aftermath: Red Solo Cups
          </span>
          <span className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-[#ff4d00] rounded-full shadow-[0_0_4px_#ff4d00]" /> Sparkler Ashes
          </span>
        </div>
        <div>
          JULY 5, 2026 / CINCINNATI OH
        </div>
      </footer>

    </div>
  );
}
