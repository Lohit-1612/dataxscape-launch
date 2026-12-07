import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

const BOOT_MESSAGES = [
  'INITIALIZING NEURAL CORE...',
  'CALIBRATING ORBITAL TELEMETRY...',
  'LOADING 3D DATAXSCAPE MATRIX...',
  'SYSTEM ONLINE — WELCOME',
];

interface LoadingScreenProps {
  onComplete?: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Lock vertical scroll while preloader is active
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const minDuration = prefersReducedMotion ? 250 : 650;
    const maxDuration = 1500;
    const startTime = performance.now();
    let pageLoaded = document.readyState === 'complete';
    let rafId = 0;
    let finishTimer: ReturnType<typeof setTimeout> | null = null;
    let finished = false;

    const handleLoad = () => {
      pageLoaded = true;
    };
    window.addEventListener('load', handleLoad);

    const tick = (now: number) => {
      if (finished) return;
      const elapsed = now - startTime;
      const timeRatio = Math.min(1, elapsed / minDuration);

      // Ease-out progress up to 92% until both minDuration & pageLoaded (or maxDuration) pass
      const readyToFinish = (elapsed >= minDuration && pageLoaded) || elapsed >= maxDuration;

      if (readyToFinish) {
        finished = true;
        setProgress(100);
        finishTimer = setTimeout(() => {
          setIsVisible(false);
          document.body.style.overflow = prevOverflow;
          onComplete?.();
        }, prefersReducedMotion ? 100 : 320);
        return;
      }

      // Smooth curve to 92%
      const eased = 1 - Math.pow(1 - timeRatio, 3);
      const targetProgress = Math.min(92, Math.round(eased * 92));
      setProgress(targetProgress);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      finished = true;
      cancelAnimationFrame(rafId);
      if (finishTimer) clearTimeout(finishTimer);
      window.removeEventListener('load', handleLoad);
      document.body.style.overflow = prevOverflow;
    };
  }, [prefersReducedMotion, onComplete]);

  const handleSkip = () => {
    setProgress(100);
    setIsVisible(false);
    document.body.style.overflow = '';
    onComplete?.();
  };

  const messageIndex =
    progress >= 98
      ? 3
      : progress >= 68
      ? 2
      : progress >= 35
      ? 1
      : 0;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="dataxscape-preloader"
          initial={{ opacity: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.25 } }
              : {
                  opacity: 0,
                  scale: 1.04,
                  filter: 'blur(8px)',
                  transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
                }
          }
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#020617] text-white select-none overflow-hidden"
          aria-label="Loading DataXscape 2K27"
          role="status"
        >
          {/* Subtle Cyber Grid & Ambient Cyan Glow */}
          <div
            className="absolute inset-0 opacity-[0.07] pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(0,210,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,210,255,0.4) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />
          <div className="absolute w-[340px] h-[340px] sm:w-[520px] sm:h-[520px] rounded-full bg-cyan-500/15 blur-[110px] pointer-events-none" />
          <div className="absolute w-[220px] h-[220px] rounded-full bg-blue-600/20 blur-[80px] pointer-events-none" />

          {/* Orbital Core Animation */}
          <div className="relative flex items-center justify-center w-44 h-44 sm:w-52 sm:h-52 mb-8">
            {/* Outer Dashed Ring */}
            <div
              className={`absolute inset-0 rounded-full border border-dashed border-cyan-400/35 ${
                prefersReducedMotion ? '' : 'animate-[spin_14s_linear_infinite]'
              }`}
            />
            {/* Middle Arc Ring */}
            <div
              className={`absolute inset-3 rounded-full border-2 border-transparent border-t-cyan-400 border-r-sky-400/60 shadow-[0_0_25px_rgba(0,210,255,0.35)] ${
                prefersReducedMotion ? '' : 'animate-[spin_3s_linear_infinite]'
              }`}
            />
            {/* Inner Counter-Rotating Ring */}
            <div
              className={`absolute inset-6 rounded-full border-2 border-transparent border-b-blue-400 border-l-cyan-300/70 ${
                prefersReducedMotion ? '' : 'animate-[spin_2.2s_linear_infinite_reverse]'
              }`}
            />

            {/* Center Emblem / Monogram */}
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#061224]/90 border border-cyan-400/40 flex flex-col items-center justify-center shadow-[0_0_35px_rgba(0,210,255,0.35)] backdrop-blur-md">
              <img
                src="/assets/images/branding/ds-club-logo.png"
                alt="Data Science Club"
                className="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-[0_0_12px_rgba(0,210,255,0.75)]"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          </div>

          {/* Brand Title Lockup */}
          <div className="text-center px-4 mb-6 relative z-10 max-w-[94vw]">
            <div className="text-[9px] min-[380px]:text-[10px] sm:text-xs font-mono tracking-[0.22em] sm:tracking-[0.35em] text-cyan-400/80 uppercase mb-2">
              PANIMALAR ENGINEERING COLLEGE • DEPT. OF AI &amp; DS
            </div>
            <h1 className="text-xl min-[380px]:text-2xl sm:text-4xl font-black tracking-[0.14em] sm:tracking-[0.18em] font-display text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-sky-400 drop-shadow-[0_0_25px_rgba(0,210,255,0.45)]">
              DATAXSCAPE <span className="text-cyan-400">2K27</span>
            </h1>
          </div>

          {/* Progress Bar & Telemetry Status */}
          <div className="w-[82vw] max-w-[20rem] px-2 relative z-10">
            <div className="flex items-center justify-between text-[11px] font-mono mb-2">
              <span className="text-cyan-300/90 tracking-wider truncate pr-2">
                {BOOT_MESSAGES[messageIndex]}
              </span>
              <span className="text-white font-bold tabular-nums">{progress}%</span>
            </div>

            <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden border border-white/5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-sky-200 shadow-[0_0_14px_rgba(0,210,255,0.9)] transition-[width] duration-150 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Subtle Skip Action */}
          <button
            type="button"
            onClick={handleSkip}
            className="mt-8 px-4 py-1.5 rounded-full text-[11px] font-mono tracking-widest uppercase text-white/40 hover:text-cyan-300 hover:bg-cyan-500/10 border border-transparent hover:border-cyan-500/30 transition-all cursor-pointer"
          >
            Skip Intro &raquo;
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LoadingScreen;
