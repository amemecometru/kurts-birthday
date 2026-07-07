import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Smartphone, Monitor, ChevronRight, Share, Plus, Sparkles, Check, HelpCircle, Download } from 'lucide-react';
import { AudioEngine } from '../utils/audio';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function InstallAppModal({ isOpen, onClose }: InstallAppModalProps) {
  const [activePlatform, setActivePlatform] = useState<'ios' | 'android' | 'desktop'>('ios');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);

  // Auto-detect user platform for better default tab
  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) {
      setActivePlatform('ios');
    } else if (/android/.test(ua)) {
      setActivePlatform('android');
    } else {
      setActivePlatform('desktop');
    }

    // Listen for the Chrome/Android native installation trigger
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Detect standalone display mode (app is already installed and opened as standalone)
    if (window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    AudioEngine.playChime(600);
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted the PWA install prompt');
      setIsInstalled(true);
      setDeferredPrompt(null);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Glassmorphic Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="relative w-full max-w-md bg-[#0d0b1a]/95 border border-indigo-500/20 rounded-2xl overflow-hidden shadow-2xl shadow-indigo-500/10 flex flex-col z-10 text-left"
        >
          {/* Header */}
          <div className="p-5 border-b border-white/5 flex justify-between items-center bg-gradient-to-r from-indigo-950/20 to-transparent">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-400/20 text-indigo-400">
                <Download className="w-4 h-4 animate-bounce" />
              </div>
              <div>
                <h3 className="text-sm font-serif font-bold text-white tracking-wide">
                  Get Kurt's Starry Sky App
                </h3>
                <p className="text-[10px] text-gray-400 font-mono">Install on phone, tablet or desktop</p>
              </div>
            </div>
            <button
              onClick={() => {
                AudioEngine.playChime(300);
                onClose();
              }}
              className="p-1.5 hover:bg-white/5 border border-transparent hover:border-white/10 rounded-lg text-gray-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Platform Tabs */}
          <div className="flex bg-white/5 p-1 mx-5 mt-4 rounded-xl gap-1 border border-white/5">
            <button
              onClick={() => {
                setActivePlatform('ios');
                AudioEngine.playChime(350);
              }}
              className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activePlatform === 'ios'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Apple iOS
            </button>
            <button
              onClick={() => {
                setActivePlatform('android');
                AudioEngine.playChime(350);
              }}
              className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activePlatform === 'android'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Android
            </button>
            <button
              onClick={() => {
                setActivePlatform('desktop');
                AudioEngine.playChime(350);
              }}
              className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activePlatform === 'desktop'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Desktop
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-5 flex-1 min-h-[220px] flex flex-col justify-between">
            {isInstalled ? (
              <div className="flex flex-col items-center justify-center text-center py-6 gap-3">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                  <Check className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs uppercase font-mono text-emerald-400 font-bold tracking-widest block">
                    Already Running as App
                  </span>
                  <span className="text-[10px] text-gray-400 font-sans mt-1 block px-4">
                    You've successfully launched or installed Kurt's Sky! Open it from your device home screen for the full cinematic standalone experience.
                  </span>
                </div>
              </div>
            ) : (
              <div>
                {/* iOS Instructions */}
                {activePlatform === 'ios' && (
                  <div className="flex flex-col gap-3">
                    <div className="text-[11px] text-gray-400 font-sans leading-relaxed border-b border-white/5 pb-2">
                      Apple Safari requires a quick manual addition to install web apps on your iPhone or iPad:
                    </div>
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-mono text-[10px] font-bold border border-indigo-500/20 shrink-0">
                          1
                        </span>
                        <div className="text-xs leading-relaxed">
                          Open this website in the <strong className="text-white font-semibold">Safari browser</strong> on your device.
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-mono text-[10px] font-bold border border-indigo-500/20 shrink-0">
                          2
                        </span>
                        <div className="text-xs leading-relaxed flex items-center gap-1.5 flex-wrap">
                          Tap the <strong className="text-white font-semibold flex items-center gap-1 bg-white/5 px-1.5 py-0.5 rounded border border-white/10"><Share className="w-3 h-3 text-indigo-400" /> Share</strong> button in Safari's bottom toolbar.
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-mono text-[10px] font-bold border border-indigo-500/20 shrink-0">
                          3
                        </span>
                        <div className="text-xs leading-relaxed flex items-center gap-1.5 flex-wrap">
                          Scroll down and select <strong className="text-white font-semibold flex items-center gap-1 bg-white/5 px-1.5 py-0.5 rounded border border-white/10"><Plus className="w-3 h-3 text-indigo-400" /> Add to Home Screen</strong>.
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-mono text-[10px] font-bold border border-indigo-500/20 shrink-0">
                          4
                        </span>
                        <div className="text-xs leading-relaxed">
                          Tap <strong className="text-indigo-400 font-semibold">Add</strong> in the top-right. The beautiful golden icon will appear on your screen!
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Android Instructions */}
                {activePlatform === 'android' && (
                  <div className="flex flex-col gap-4">
                    <div className="text-[11px] text-gray-400 font-sans leading-relaxed">
                      Install directly onto your Android device for instant launch and beautiful offline starry display:
                    </div>

                    {deferredPrompt ? (
                      <div className="bg-indigo-500/5 border border-indigo-500/20 p-3.5 rounded-xl flex flex-col gap-2.5">
                        <div className="text-xs font-semibold text-indigo-300">
                          ✨ Instant Install Available!
                        </div>
                        <button
                          onClick={handleInstallClick}
                          className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/20"
                        >
                          <Download className="w-4 h-4" />
                          Install Web App
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2.5">
                        <div className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-mono text-[10px] font-bold border border-indigo-500/20 shrink-0">
                            1
                          </span>
                          <div className="text-xs leading-relaxed">
                            Tap the <strong className="text-white font-semibold">three-dots menu icon (⋮)</strong> in Chrome's top right corner.
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-mono text-[10px] font-bold border border-indigo-500/20 shrink-0">
                            2
                          </span>
                          <div className="text-xs leading-relaxed">
                            Select <strong className="text-white font-semibold">"Install app"</strong> or <strong className="text-white font-semibold">"Add to Home Screen"</strong> from the menu list.
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-mono text-[10px] font-bold border border-indigo-500/20 shrink-0">
                            3
                          </span>
                          <div className="text-xs leading-relaxed">
                            Follow the on-screen confirmation to save the app with its high-quality rocket logo.
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Desktop Instructions */}
                {activePlatform === 'desktop' && (
                  <div className="flex flex-col gap-4">
                    <div className="text-[11px] text-gray-400 font-sans leading-relaxed">
                      Run Kurt's Sky in its own borderless window, keeping it handy on your taskbar or desktop:
                    </div>

                    {deferredPrompt ? (
                      <div className="bg-indigo-500/5 border border-indigo-500/20 p-3.5 rounded-xl flex flex-col gap-2.5">
                        <div className="text-xs font-semibold text-indigo-300">
                          ✨ Instant Install Available!
                        </div>
                        <button
                          onClick={handleInstallClick}
                          className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/20"
                        >
                          <Download className="w-4 h-4" />
                          Install Desktop App
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2.5">
                        <div className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-mono text-[10px] font-bold border border-indigo-500/20 shrink-0">
                            1
                          </span>
                          <div className="text-xs leading-relaxed">
                            In your desktop browser (Chrome, Edge, Brave, etc.), look at the far right of the address bar.
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-mono text-[10px] font-bold border border-indigo-500/20 shrink-0">
                            2
                          </span>
                          <div className="text-xs leading-relaxed">
                            Click the <strong className="text-white font-semibold">"Install" icon</strong> (typically looks like a computer monitor with an arrow, or a plus button).
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-mono text-[10px] font-bold border border-indigo-500/20 shrink-0">
                            3
                          </span>
                          <div className="text-xs leading-relaxed">
                            Alternatively, open the browser's main menu <strong className="text-white font-semibold">(⋮)</strong> and select <strong className="text-white font-semibold">"Save and share" → "Install page as app"</strong>.
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Bottom Footer Callout */}
            <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between text-[9px] text-gray-500 font-mono">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-400" /> Fully standalone offline mode
              </span>
              <span>v1.0.0</span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
