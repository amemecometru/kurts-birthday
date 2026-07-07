import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Flame, Volume2, VolumeX, Moon, Rocket, ArrowRight } from 'lucide-react';
import { AppPhase } from './types';
import { AudioEngine } from './utils/audio';
import CincinnatiIntro from './components/CincinnatiIntro';
import ConstellationCanvas from './components/ConstellationCanvas';

export default function App() {
  const [phase, setPhase] = useState<AppPhase>('intro');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(3);
  const fuseStopRef = useRef<(() => void) | null>(null);

  // Mute toggle helper
  const toggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    AudioEngine.setMute(nextMute);
  };

  // State transitions
  const startFuse = () => {
    setPhase('fuse');
    setCountdown(3);
    
    // Play crackling fuse sound
    const stopFuseSound = AudioEngine.playFuse();
    fuseStopRef.current = stopFuseSound;
  };

  // Fuse Countdown timer
  useEffect(() => {
    if (phase !== 'fuse') return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // Stop fuse crackle
          if (fuseStopRef.current) {
            fuseStopRef.current();
            fuseStopRef.current = null;
          }
          // Proceed to launching
          setPhase('launching');
          return 0;
        }
        return prev - 1;
      });
    }, 900);

    return () => {
      clearInterval(timer);
      if (fuseStopRef.current) {
        fuseStopRef.current();
        fuseStopRef.current = null;
      }
    };
  }, [phase]);

  // Launching Phase timer
  useEffect(() => {
    if (phase !== 'launching') return;

    // Synthesize rocket whistle soaring sound
    AudioEngine.playLaunch();

    const timer = setTimeout(() => {
      setPhase('cosmic');
    }, 2000); // 2 seconds altitude climbing speed animation

    return () => clearTimeout(timer);
  }, [phase]);

  return (
    <div className="w-screen h-screen bg-[#080710] overflow-hidden flex flex-col relative text-white font-sans select-none">
      
      <AnimatePresence mode="wait">
        
        {/* PHASE 1: STORY CUE & STREET AFTERMATH */}
        {phase === 'intro' && (
          <motion.div 
            key="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full flex-1"
          >
            <CincinnatiIntro 
              onStartFuse={startFuse} 
              isMuted={isMuted} 
              toggleMute={toggleMute} 
            />
          </motion.div>
        )}

        {/* PHASE 2: LIGHTING THE FUSE (COUNTDOWN) */}
        {phase === 'fuse' && (
          <motion.div
            key="fuse"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full flex-1 flex flex-col items-center justify-center relative bg-[#04030a]"
          >
            {/* Dark Starry Background overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-950/15 via-[#080710] to-black opacity-90" />

            <div className="relative z-10 flex flex-col items-center text-center gap-8 px-6 max-w-md">
              <span className="text-xs tracking-widest font-mono text-amber-400 font-bold uppercase animate-pulse">
                🔥 Fuse is burning! stand back!
              </span>

              {/* The Rocket & Fuse graphic standing in bottle */}
              <div className="relative w-40 h-56 flex items-end justify-center my-4">
                <svg viewBox="0 0 100 130" className="w-full h-full drop-shadow-[0_0_20px_rgba(245,158,11,0.5)]">
                  {/* Bottle */}
                  <path d="M 35 80 L 65 80 L 65 130 L 35 130 Z" fill="#475569" opacity="0.6" />
                  <path d="M 43 55 L 57 55 L 57 80 L 43 80 Z" fill="#475569" opacity="0.6" />
                  {/* stick */}
                  <line x1="50" y1="35" x2="50" y2="110" stroke="#78350f" strokeWidth="3" />
                  {/* rocket body */}
                  <rect x="42" y="10" width="16" height="35" rx="1" fill="#ef4444" />
                  <path d="M 42 20 L 58 10 L 58 18 L 42 28 Z" fill="#ffffff" />
                  <path d="M 42 32 L 58 22 L 58 30 L 42 40 Z" fill="#ffffff" />
                  <polygon points="42,10 58,10 50,0" fill="#1d4ed8" />
                  
                  {/* Active Sparkling fuse */}
                  <path d="M 50 45 Q 52 52 56 55" stroke="#fbbf24" strokeWidth="2.5" fill="none" />
                </svg>

                {/* Animated Sparkler Sparks exploding from the fuse */}
                <div className="absolute bottom-[30%] right-[32%] w-10 h-10 flex items-center justify-center">
                  {[...Array(12)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{
                        scale: [0, 1.5, 0],
                        x: [0, (Math.random() - 0.5) * 60],
                        y: [0, (Math.random() - 0.5) * 60],
                        opacity: [1, 0.8, 0]
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 0.4 + Math.random() * 0.3,
                        delay: i * 0.03
                      }}
                      className="absolute w-1.5 h-1.5 rounded-full bg-amber-400 blur-[0.5px] shadow-[0_0_6px_#f59e0b]"
                    />
                  ))}
                  <Flame className="w-5 h-5 text-orange-500 animate-bounce" />
                </div>
              </div>

              {/* Countdown text */}
              <div className="flex flex-col items-center gap-1">
                <motion.span 
                  key={countdown}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1.4, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 10 }}
                  className="text-6xl font-black font-sans tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500"
                >
                  {countdown}
                </motion.span>
                <span className="text-sm text-gray-400 font-mono">Seconds to Celestial Burst</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* PHASE 3: THE HIGH-VELOCITY LAUNCHING (ANIMATED ALTITUDE PAN) */}
        {phase === 'launching' && (
          <motion.div
            key="launching"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full flex-1 flex flex-col items-center justify-between relative bg-[#020108] py-20"
          >
            {/* Cinematic Speed Lines falling down to simulate high altitude climbing */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
              {[...Array(30)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ y: -100, x: Math.random() * 1920 }}
                  animate={{ y: 1200 }}
                  transition={{
                    repeat: Infinity,
                    duration: 0.3 + Math.random() * 0.4,
                    ease: 'linear',
                    delay: Math.random() * 0.5
                  }}
                  className="absolute w-[1px] h-20 bg-gradient-to-b from-indigo-500/0 via-indigo-200/50 to-indigo-500/0"
                />
              ))}
            </div>

            {/* Clouds drifting down rapidly */}
            <div className="absolute inset-x-0 bottom-0 pointer-events-none opacity-20">
              <div className="h-60 bg-gradient-to-t from-indigo-950/20 to-transparent blur-2xl animate-pulse" />
            </div>

            <div className="z-10 text-center flex flex-col items-center gap-1">
              <span className="text-xs uppercase tracking-widest font-mono text-indigo-400 font-bold">Leaving Cincinnati Skyline Behind</span>
              <span className="text-sm font-serif text-gray-400">Pioneering the Zero-Gravity Sky...</span>
            </div>

            {/* The Soaring Rocket flying up */}
            <motion.div
              initial={{ y: 500, scale: 0.8 }}
              animate={{ y: -600, scale: 1.1 }}
              transition={{ duration: 2.0, ease: 'easeIn' }}
              className="relative w-12 h-24 flex flex-col items-center"
            >
              <svg viewBox="0 0 100 200" className="w-full h-full drop-shadow-[0_0_25px_#ef4444]">
                {/* Rocket body */}
                <rect x="40" y="20" width="20" height="80" rx="4" fill="#ffffff" />
                <rect x="40" y="35" width="20" height="50" fill="#ef4444" />
                <polygon points="40,20 60,20 50,0" fill="#1d4ed8" />
                {/* Tail wings */}
                <polygon points="40,80 30,100 40,100" fill="#1d4ed8" />
                <polygon points="60,80 70,100 60,100" fill="#1d4ed8" />
                {/* Wooden stick */}
                <line x1="50" y1="100" x2="50" y2="180" stroke="#78350f" strokeWidth="2.5" />
              </svg>

              {/* Fire jet blast particles */}
              <div className="absolute top-[80px] w-10 h-16 flex justify-center">
                {[...Array(15)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{
                      scale: [1, 1.8, 0],
                      x: [0, (Math.random() - 0.5) * 16],
                      y: [0, Math.random() * 80 + 30],
                      opacity: [1, 0.8, 0]
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 0.2 + Math.random() * 0.25,
                      delay: i * 0.015
                    }}
                    className="absolute w-2 h-2 rounded-full bg-gradient-to-t from-red-500 via-orange-400 to-yellow-300 blur-[0.5px]"
                  />
                ))}
              </div>
            </motion.div>

            <div className="z-10 flex items-center gap-2 font-mono text-[10px] text-indigo-300/60 uppercase">
              <span>Altitude: 3,500m</span>
              <ArrowRight className="w-3 h-3" />
              <span>Cosmic Ingress</span>
            </div>
          </motion.div>
        )}

        {/* PHASE 4: THE COSMIC INTERACTIVE PLAYGROUND (CONSTELLATION) */}
        {phase === 'cosmic' && (
          <motion.div
            key="cosmic"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full flex-1"
          >
            <ConstellationCanvas 
              onBackToIntro={() => setPhase('intro')} 
              isMuted={isMuted} 
              toggleMute={toggleMute}
              initialLaunch={true}
            />
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
