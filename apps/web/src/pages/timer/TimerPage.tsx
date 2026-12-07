import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ParticleBackground } from '@/components/organisms/ParticleBackground';
import { CountdownTimer } from '@/components/organisms/CountdownSection';
import { useSiteData } from '@/app/providers/SiteDataProvider';
import { DataLaunchOverlay } from './DataLaunchOverlay';
import { LogoShatterOverlay } from './LogoShatterOverlay';
import { LogoParticleRevealOverlay } from './LogoParticleRevealOverlay';

interface TimerPageProps {
  onBackToSite: () => void;
}

const LAUNCH_LOGO_SRC = '/assets/images/branding/dataxscape-launch-logo.png?v=2';
const LOGO_2K27_SRC = '/assets/images/branding/dataxscape-2k27-logo.png';

const DATA_LAYERS = [
  { label: 'DATA INGESTION', metric: '1.2M RECORDS/S' },
  { label: 'FEATURE PIPELINE', metric: '256-D EMBEDDINGS' },
  { label: 'NEURAL INFERENCE', metric: 'ATTENTION HEADS x16' },
  { label: 'SYSTEM CONVERGED', metric: '100% SYNCHRONIZED' },
];

export const TimerPage: React.FC<TimerPageProps> = ({ onBackToSite }) => {
  const { siteData, startCountdown } = useSiteData();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [launchPhase, setLaunchPhase] = useState<'idle' | 'shattering' | 'launching' | 'logo2k27'>('idle');
  const [didLaunch, setDidLaunch] = useState(false);
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [shatterRect, setShatterRect] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const isRunning = Boolean(siteData.countdown.isRunning);
  const isCondensing = Boolean(siteData.countdown.animateBirth);
  const isAnimating = launchPhase !== 'idle';

  useEffect(() => {
    const preload = new Image();
    preload.src = LOGO_2K27_SRC;

    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, []);

  // After full countdown finishes revealing (DAYS+HOURS+MINUTES+SECONDS visible), wait 3s and return to main page
  useEffect(() => {
    if (!didLaunch || !isRunning || launchPhase !== 'idle' || isCondensing) return;

    const redirectTimer = setTimeout(() => {
      onBackToSite();
    }, 3000);

    return () => clearTimeout(redirectTimer);
  }, [didLaunch, isRunning, launchPhase, isCondensing, onBackToSite]);

  const handleStartSequence = () => {
    if (launchPhase !== 'idle') return;
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];

    // Capture exact logo position so pieces split seamlessly from where it sits
    const rect = logoImgRef.current?.getBoundingClientRect();
    if (rect) {
      setShatterRect({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      });
    }

    setLaunchPhase('shattering');
    setActiveLayerIdx(0);
    setProgressPct(18);

    const shatterDuration = prefersReducedMotion ? 250 : 900;
    const stepDelay = prefersReducedMotion ? 200 : 1050;
    const reveal2k27Duration = prefersReducedMotion ? 650 : 2850;
    const dataCompleteAt = shatterDuration + stepDelay * 4;

    timersRef.current.push(
      setTimeout(() => {
        setLaunchPhase('launching');
      }, shatterDuration),
      setTimeout(() => {
        setActiveLayerIdx(1);
        setProgressPct(46);
      }, shatterDuration + stepDelay),
      setTimeout(() => {
        setActiveLayerIdx(2);
        setProgressPct(78);
      }, shatterDuration + stepDelay * 2),
      setTimeout(() => {
        setActiveLayerIdx(3);
        setProgressPct(100);
      }, shatterDuration + stepDelay * 3),
      setTimeout(() => {
        setLaunchPhase('logo2k27');
      }, dataCompleteAt),
      setTimeout(async () => {
        try {
          confetti({
            particleCount: 110,
            spread: 90,
            origin: { y: 0.55 },
            colors: ['#00D2FF', '#38BDF8', '#3B82F6', '#FFFFFF'],
            disableForReducedMotion: true,
          });
        } catch {}

        await startCountdown();
        setDidLaunch(true);
        setLaunchPhase('idle');
      }, dataCompleteAt + reveal2k27Duration)
    );
  };

  return (
    <div className="relative min-h-screen w-full bg-[#020617] text-white flex flex-col justify-between overflow-x-clip select-none selection:bg-cyan-500 selection:text-black">
      <ParticleBackground />

      {/* 1A. Logo Shatter & Zoom-In Pieces Overlay */}
      <AnimatePresence>
        {launchPhase === 'shattering' && (
          <LogoShatterOverlay logoSrc={LAUNCH_LOGO_SRC} originRect={shatterRect} />
        )}
      </AnimatePresence>

      {/* 1B. Full-Page Data Layers Launch Overlay */}
      <AnimatePresence>
        {launchPhase === 'launching' && (
          <DataLaunchOverlay
            activeLayerIdx={activeLayerIdx}
            layerLabel={DATA_LAYERS[activeLayerIdx]?.label || 'DATA INGESTION'}
            layerMetric={DATA_LAYERS[activeLayerIdx]?.metric || ''}
            progressPct={progressPct}
          />
        )}
      </AnimatePresence>

      {/* 1C. 2K27 Logo Reveal -> Particle Disintegration Overlay */}
      <AnimatePresence>
        {launchPhase === 'logo2k27' && (
          <LogoParticleRevealOverlay
            logoSrc={LOGO_2K27_SRC}
            durationMs={prefersReducedMotion ? 650 : 2850}
          />
        )}
      </AnimatePresence>

      {/* Top Stage Header */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-8 pt-5 sm:pt-7 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 hover:border-cyan-400/40 text-xs sm:text-sm font-semibold text-white/85 hover:text-cyan-300 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Site</span>
        </button>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#04182b]/90 border border-cyan-400/35 text-[11px] font-mono font-bold tracking-widest uppercase">
          <span
            className={`w-2 h-2 rounded-full ${
              isRunning
                ? 'bg-cyan-400 animate-pulse shadow-[0_0_8px_#00D2FF]'
                : isAnimating
                ? 'bg-sky-300 animate-ping'
                : 'bg-amber-400'
            }`}
          />
          <span
            className={
              isRunning || isAnimating ? 'text-cyan-300' : 'text-amber-300'
            }
          >
            {launchPhase === 'launching'
              ? 'CALIBRATING DATA LAYERS'
              : launchPhase === 'logo2k27'
              ? 'INITIALIZING 2K27'
              : isRunning
              ? 'LIVE TIMER'
              : 'PAUSED'}
          </span>
        </div>
      </header>

      {/* Main Centered Stage */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-3 sm:px-6 py-8 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-[10px] sm:text-xs font-mono font-semibold tracking-[0.2em] uppercase mb-6 shadow-[0_0_20px_rgba(0,210,255,0.2)]">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>DATAXSCAPE 2K27 • NATIONAL HACKATHON</span>
        </div>

        <AnimatePresence mode="wait">
          {/* 1. STOPPED STATE: Uploaded DataXscape Logo as Interactive Start Trigger */}
          {!isRunning && launchPhase === 'idle' && (
            <motion.div
              key="timer-start-gate"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.06, filter: 'blur(6px)' }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center justify-center py-8 px-4"
            >
              <button
                type="button"
                onClick={handleStartSequence}
                aria-label="Start DataXscape Countdown"
                className="group relative flex items-center justify-center p-4 sm:p-6 mb-8 rounded-3xl cursor-pointer transition-transform duration-300 hover:scale-105 active:scale-95 focus:outline-none"
              >
                {/* Ambient Holographic Aura behind Uploaded Logo */}
                <div className="absolute -inset-4 sm:-inset-8 bg-gradient-to-r from-red-500/20 via-cyan-400/25 to-blue-600/20 rounded-full blur-3xl opacity-75 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                <img
                  ref={logoImgRef}
                  src={LAUNCH_LOGO_SRC}
                  alt="DATAXSCAPE Launch Trigger"
                  className="relative w-[86vw] max-w-lg sm:max-w-xl md:max-w-2xl h-auto object-contain drop-shadow-[0_10px_35px_rgba(0,210,255,0.45)] group-hover:drop-shadow-[0_14px_50px_rgba(0,210,255,0.75)] transition-all duration-300"
                />
              </button>

              <h2 className="text-xl sm:text-2xl font-bold font-display tracking-wide text-white mb-2">
                Neural Clock Standing By
              </h2>
              <p className="text-xs sm:text-sm font-mono text-cyan-300/75 max-w-md">
                Click the DataXscape logo to initialize the data science layers and launch the live countdown.
              </p>
            </motion.div>
          )}

          {/* 3. RUNNING STATE: Show Live Countdown */}
          {isRunning && launchPhase === 'idle' && (
            <motion.div
              key="timer-live-countdown"
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="w-full"
            >
              <CountdownTimer />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Branding Footer */}
      <footer className="relative z-20 pb-5 sm:pb-7 px-4 text-center">
        <p className="text-[11px] sm:text-xs font-mono tracking-widest uppercase text-white/45">
          Panimalar Engineering College • Dept. of AI &amp; DS • Data Science Club
        </p>
      </footer>
    </div>
  );
};
