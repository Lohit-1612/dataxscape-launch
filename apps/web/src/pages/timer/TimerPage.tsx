import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ParticleBackground } from '@/components/organisms/ParticleBackground';
import { BackgroundMusic, type BackgroundMusicHandle } from '@/components/organisms/BackgroundMusic';
import { CountdownTimer } from '@/components/organisms/CountdownSection';
import { useSiteData } from '@/app/providers/SiteDataProvider';
import { ASSETS } from '@/constants/assets';
import { DataLaunchOverlay } from './DataLaunchOverlay';
import { DATA_LAUNCH_LAYERS } from './dataLaunchLayers';
import { LogoShatterOverlay } from './LogoShatterOverlay';
import { LogoParticleRevealOverlay } from './LogoParticleRevealOverlay';
import { timerAudio } from './timerAudioEngine';

interface TimerPageProps {
  onBackToSite: () => void;
}

const LAUNCH_LOGO_SRC = '/assets/images/branding/dataxscape-launch-logo.png?v=2';
const LOGO_2K27_SRC = '/assets/images/branding/dataxscape-2k27-logo.png';
const INTRO_VIDEO_SRC = '/assets/videos/countdown-10s-voice.mp4';

type LaunchPhase = 'idle' | 'introVideo' | 'shattering' | 'launching' | 'logo2k27';

export const TimerPage: React.FC<TimerPageProps> = ({ onBackToSite }) => {
  const { siteData, startCountdown, triggerBirthAnimation, lastStartSignalAt } = useSiteData();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [launchPhase, setLaunchPhase] = useState<LaunchPhase>('idle');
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
  const introVideoRef = useRef<HTMLVideoElement | null>(null);
  const bgmRef = useRef<BackgroundMusicHandle | null>(null);
  const startCountdownRef = useRef(startCountdown);
  startCountdownRef.current = startCountdown;
  const triggerBirthAnimationRef = useRef(triggerBirthAnimation);
  triggerBirthAnimationRef.current = triggerBirthAnimation;
  const launchPhaseRef = useRef<LaunchPhase>('idle');
  const launchSourceRef = useRef<'local' | 'remote'>('local');
  const consumedSignalRef = useRef<number>(0);
  const wasSettledPausedRef = useRef<boolean>(false);

  const isRunning = Boolean(siteData.countdown.isRunning);
  const isCondensing = Boolean(siteData.countdown.animateBirth);
  const isAnimating = launchPhase !== 'idle';

  const startPostVideoAnimation = () => {
    if (launchPhaseRef.current !== 'introVideo') return;
    if (introVideoRef.current) {
      introVideoRef.current.pause();
    }
    timerAudio.unlock();
    setActiveLayerIdx(0);
    setProgressPct(DATA_LAUNCH_LAYERS[0].progress);
    launchPhaseRef.current = 'launching';
    setLaunchPhase('launching');
  };

  const startPostVideoRef = useRef(startPostVideoAnimation);
  startPostVideoRef.current = startPostVideoAnimation;

  const startIntroVideo = () => {
    if (launchPhaseRef.current !== 'shattering') return;
    launchPhaseRef.current = 'introVideo';
    setLaunchPhase('introVideo');

    const video = introVideoRef.current;
    if (!video) {
      startPostVideoRef.current();
      return;
    }

    try {
      video.currentTime = 0;
      video.muted = timerAudio.isMuted();
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Fallback to muted only if unattended browser tab blocks unmuted autoplay
          video.muted = true;
          video.play().catch(() => {
            startPostVideoRef.current();
          });
        });
      }
    } catch {
      startPostVideoRef.current();
    }
  };

  const startIntroVideoRef = useRef(startIntroVideo);
  startIntroVideoRef.current = startIntroVideo;

  const beginLaunchSequence = (source: 'local' | 'remote') => {
    if (launchPhaseRef.current !== 'idle') return;
    launchPhaseRef.current = 'shattering';
    launchSourceRef.current = source;

    timerAudio.unlock();
    timerAudio.playShatterSound();
    bgmRef.current?.play();

    // Capture exact logo position while visible so shards split from where it sits
    const rect = logoImgRef.current?.getBoundingClientRect();
    setShatterRect(
      rect
        ? {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
          }
        : null
    );

    // Prime the hidden video inside the click gesture so unmuted playback after shatter works across Safari/Chrome
    const video = introVideoRef.current;
    if (video) {
      try {
        video.muted = true;
        const p = video.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (launchPhaseRef.current === 'shattering') {
              video.pause();
              video.currentTime = 0;
            }
          }).catch(() => {});
        }
      } catch {}
    }

    setDidLaunch(false);
    setActiveLayerIdx(0);
    setProgressPct(DATA_LAUNCH_LAYERS[0].progress);
    setLaunchPhase('shattering');
  };

  const beginLaunchRef = useRef(beginLaunchSequence);
  beginLaunchRef.current = beginLaunchSequence;

  useEffect(() => {
    const preload = new Image();
    preload.src = LOGO_2K27_SRC;

    const unlockOnce = () => timerAudio.unlock();
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    // Check if Admin/Remote clicked Start right before opening /timer (< 12s ago)
    try {
      const pendingTs = Number(localStorage.getItem('dataxscape_pending_timer_launch') || '0');
      if (pendingTs > consumedSignalRef.current && Date.now() - pendingTs < 12000) {
        consumedSignalRef.current = pendingTs;
        localStorage.removeItem('dataxscape_pending_timer_launch');
        beginLaunchRef.current('remote');
      }
    } catch {}

    // Cross-tab instant storage signal when Admin clicks Start in another tab
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'dataxscape_pending_timer_launch' || !e.newValue) return;
      const ts = Number(e.newValue);
      if (!isNaN(ts) && ts > consumedSignalRef.current && Date.now() - ts < 15000) {
        consumedSignalRef.current = ts;
        try {
          localStorage.removeItem('dataxscape_pending_timer_launch');
        } catch {}
        beginLaunchRef.current('remote');
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
      window.removeEventListener('storage', onStorage);
      if (introVideoRef.current) {
        introVideoRef.current.pause();
      }
      timerAudio.stopAll();
    };
  }, []);

  // Trigger launch animation immediately when Admin/Remote emits a live START signal
  useEffect(() => {
    if (
      lastStartSignalAt > 0 &&
      lastStartSignalAt > consumedSignalRef.current &&
      Date.now() - lastStartSignalAt < 15000
    ) {
      consumedSignalRef.current = lastStartSignalAt;
      try {
        localStorage.removeItem('dataxscape_pending_timer_launch');
      } catch {}
      beginLaunchRef.current('remote');
    }
  }, [lastStartSignalAt]);

  // Fallback transition detector: if /timer sits paused and Admin resumes/starts it
  useEffect(() => {
    if (!isRunning && launchPhase === 'idle') {
      wasSettledPausedRef.current = true;
      setDidLaunch(false);
    } else if (wasSettledPausedRef.current && isRunning && launchPhase === 'idle' && !didLaunch) {
      wasSettledPausedRef.current = false;
      beginLaunchRef.current('remote');
    }
  }, [isRunning, launchPhase, didLaunch]);

  // Step 1: Glass shatter phase -> 10-second spoken countdown video phase
  useEffect(() => {
    launchPhaseRef.current = launchPhase;
    if (launchPhase !== 'shattering') return;
    const shatterDuration = prefersReducedMotion ? 250 : 900;
    const id = setTimeout(() => {
      startIntroVideoRef.current();
    }, shatterDuration);
    return () => clearTimeout(id);
  }, [launchPhase, prefersReducedMotion]);

  // Step 2: 10-second spoken countdown video safety fallback (normally advances via onEnded)
  useEffect(() => {
    if (launchPhase !== 'introVideo') return;
    const failsafeId = setTimeout(() => {
      startPostVideoRef.current();
    }, 15000);
    return () => clearTimeout(failsafeId);
  }, [launchPhase]);

  // Step 2: Advance sequentially through all 10 layers one rendered frame at a time (never skipped/batched)
  useEffect(() => {
    if (launchPhase !== 'launching') return;
    timerAudio.playLayerCue(activeLayerIdx);

    const stepDelay = prefersReducedMotion ? 320 : 900;
    const id = setTimeout(() => {
      if (activeLayerIdx < DATA_LAUNCH_LAYERS.length - 1) {
        const nextIdx = activeLayerIdx + 1;
        setActiveLayerIdx(nextIdx);
        setProgressPct(DATA_LAUNCH_LAYERS[nextIdx].progress);
      } else {
        launchPhaseRef.current = 'logo2k27';
        setLaunchPhase('logo2k27');
      }
    }, stepDelay);
    return () => clearTimeout(id);
  }, [launchPhase, activeLayerIdx, prefersReducedMotion]);

  // Step 3: 2K27 logo reveal -> particle dissolve -> live countdown
  useEffect(() => {
    if (launchPhase !== 'logo2k27') return;
    const reveal2k27Duration = prefersReducedMotion ? 650 : 2850;
    timerAudio.playReveal2k27Sound(reveal2k27Duration);

    const id = setTimeout(async () => {
      timerAudio.playCountdownStartChime();
      try {
        confetti({
          particleCount: 110,
          spread: 90,
          origin: { y: 0.55 },
          colors: ['#00D2FF', '#38BDF8', '#3B82F6', '#FFFFFF'],
          disableForReducedMotion: true,
        });
      } catch {}

      if (launchSourceRef.current === 'local') {
        await startCountdownRef.current({ skipStageIntro: true });
      } else {
        triggerBirthAnimationRef.current();
      }
      setDidLaunch(true);
      launchPhaseRef.current = 'idle';
      setLaunchPhase('idle');
    }, reveal2k27Duration);
    return () => clearTimeout(id);
  }, [launchPhase, prefersReducedMotion]);

  // After full countdown finishes revealing (DAYS+HOURS+MINUTES+SECONDS visible), wait 3s and return to main page
  useEffect(() => {
    if (!didLaunch || !isRunning || launchPhase !== 'idle' || isCondensing) return;

    const redirectTimer = setTimeout(() => {
      onBackToSite();
    }, 3000);

    return () => clearTimeout(redirectTimer);
  }, [didLaunch, isRunning, launchPhase, isCondensing, onBackToSite]);

  const handleStartSequence = () => {
    beginLaunchSequence('local');
  };

  return (
    <div className="relative min-h-screen w-full bg-[#020617] text-white flex flex-col justify-between overflow-x-clip select-none selection:bg-cyan-500 selection:text-black">
      <ParticleBackground />

      {/* 1. 10-Second Spoken Countdown Video Overlay (preloaded & kept active for instant audio unmute) */}
      <div
        className={`fixed inset-0 z-50 w-screen h-screen bg-black flex items-center justify-center transition-opacity duration-300 ${
          launchPhase === 'introVideo'
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none invisible'
        }`}
        aria-hidden={launchPhase !== 'introVideo'}
      >
        <video
          ref={introVideoRef}
          src={INTRO_VIDEO_SRC}
          preload="auto"
          playsInline
          onEnded={() => startPostVideoRef.current()}
          onError={() => startPostVideoRef.current()}
          className="w-full h-full object-contain"
        />
      </div>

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
            layerLabel={DATA_LAUNCH_LAYERS[activeLayerIdx]?.label || 'DATA INGESTION'}
            layerMetric={DATA_LAUNCH_LAYERS[activeLayerIdx]?.metric || ''}
            progressPct={progressPct}
            totalLayers={DATA_LAUNCH_LAYERS.length}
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

        <div className="flex items-center gap-2.5">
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
              {launchPhase === 'introVideo'
                ? 'COUNTDOWN VIDEO'
                : launchPhase === 'launching'
                ? 'CALIBRATING DATA LAYERS'
                : launchPhase === 'logo2k27'
                ? 'INITIALIZING 2K27'
                : isRunning
                ? 'LIVE TIMER'
                : 'PAUSED'}
            </span>
          </div>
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

      <BackgroundMusic
        ref={bgmRef}
        src={ASSETS.audio.timerBgm}
        compact
        autoPlayOnGesture={false}
        onToggle={(playing) => {
          timerAudio.setMuted(!playing);
          if (introVideoRef.current) {
            introVideoRef.current.muted = !playing;
          }
        }}
      />
    </div>
  );
};
