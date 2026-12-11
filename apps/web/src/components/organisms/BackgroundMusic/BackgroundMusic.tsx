import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ASSETS } from '@/constants/assets';

const DEFAULT_VOLUME = 0.35;

export interface BackgroundMusicHandle {
  play: () => void;
  pause: () => void;
  prime: () => void;
}

interface BackgroundMusicProps {
  src?: string;
  compact?: boolean;
  autoPlayOnGesture?: boolean;
  onToggle?: (isPlaying: boolean) => void;
}

export const BackgroundMusic = forwardRef<BackgroundMusicHandle, BackgroundMusicProps>(({
  src = ASSETS.audio.bgm,
  compact = false,
  autoPlayOnGesture = true,
  onToggle,
}, ref) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioSrcRef = useRef<string>(src);
  const wantPlayingRef = useRef<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);

  const ensureAudio = () => {
    if (audioRef.current && audioSrcRef.current !== src) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    if (!audioRef.current) {
      const audio = new Audio(src);
      audio.loop = true;
      audio.preload = 'none';
      audio.volume = DEFAULT_VOLUME;
      audioRef.current = audio;
      audioSrcRef.current = src;
    }
    return audioRef.current;
  };

  useImperativeHandle(ref, () => ({
    prime: () => {
      const audio = ensureAudio();
      wantPlayingRef.current = false;
      audio.muted = true;
      audio
        .play()
        .then(() => {
          if (!wantPlayingRef.current) {
            audio.pause();
            audio.currentTime = 0;
          }
          audio.muted = false;
        })
        .catch(() => {
          audio.muted = false;
        });
    },
    play: () => {
      const audio = ensureAudio();
      wantPlayingRef.current = true;
      audio.muted = false;
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          onToggle?.(true);
          try {
            localStorage.setItem('dataxscape_bgm_enabled', 'true');
          } catch {}
        })
        .catch((err) => {
          console.warn('Audio play failed:', err);
        });
    },
    pause: () => {
      wantPlayingRef.current = false;
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
      onToggle?.(false);
    },
  }));

  useEffect(() => {
    if (!autoPlayOnGesture) {
      return () => {
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.src = '';
          audioRef.current = null;
        }
      };
    }

    // Check if user previously muted/unmuted safely
    let shouldAutoPlay = true;
    try {
      const savedPref = localStorage.getItem('dataxscape_bgm_enabled');
      shouldAutoPlay = savedPref !== 'false';
    } catch {
      // Storage access disabled or restricted in private mode
    }

    // Handler to start playing on first user gesture (defers 5.5MB audio download until interaction)
    const handleFirstGesture = () => {
      setHasInteracted(true);
      if (shouldAutoPlay) {
        const audio = ensureAudio();
        audio
          .play()
          .then(() => {
            setIsPlaying(true);
            try {
              localStorage.setItem('dataxscape_bgm_enabled', 'true');
            } catch {}
          })
          .catch(() => {
            // Browser blocked autoplay; user can click the toggle button
            setIsPlaying(false);
          });
      }
      cleanupGestures();
    };

    const cleanupGestures = () => {
      window.removeEventListener('click', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
      window.removeEventListener('scroll', handleFirstGesture);
    };

    // Attach listeners for first user interaction
    window.addEventListener('click', handleFirstGesture, { once: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true });
    window.addEventListener('touchstart', handleFirstGesture, { once: true });
    window.addEventListener('scroll', handleFirstGesture, { once: true });

    // Also attempt immediate playback on mount (e.g. during LoadingScreen) if enabled
    if (shouldAutoPlay) {
      const audio = ensureAudio();
      audio
        .play()
        .then(() => {
          setHasInteracted(true);
          setIsPlaying(true);
          cleanupGestures();
          try {
            localStorage.setItem('dataxscape_bgm_enabled', 'true');
          } catch {}
        })
        .catch(() => {
          // Browser blocked un-gestured autoplay; fallback listeners above will start it on first interaction
        });
    }

    return () => {
      cleanupGestures();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
  }, [autoPlayOnGesture]);

  const toggleBgm = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const audio = ensureAudio();

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      onToggle?.(false);
      try {
        localStorage.setItem('dataxscape_bgm_enabled', 'false');
      } catch {}
    } else {
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          onToggle?.(true);
          try {
            localStorage.setItem('dataxscape_bgm_enabled', 'true');
          } catch {}
        })
        .catch((err) => {
          console.warn('Audio play failed:', err);
        });
    }
  };

  return (
    <>
      {/* Floating Cybernetic BGM Controller (Bottom-Right) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-[10000] select-none"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {compact ? (
          <button
            type="button"
            onClick={toggleBgm}
            aria-label={isPlaying ? 'Mute Background Music' : 'Play Background Music'}
            title={isPlaying ? 'Mute Background Music' : 'Play Background Music'}
            className={`inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 border border-white/15 hover:border-cyan-400/45 transition-all cursor-pointer ${
              isPlaying ? 'text-cyan-300' : 'text-white/50 hover:text-cyan-300'
            }`}
          >
            {isPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        ) : (
          <button
            onClick={toggleBgm}
            aria-label={isPlaying ? 'Mute Background Music' : 'Play Background Music'}
            className={`group relative flex items-center gap-2 sm:gap-2.5 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-full backdrop-blur-xl border transition-all duration-300 shadow-2xl cursor-pointer ${
              isPlaying
                ? 'bg-[#031528]/90 border-cyan-400/60 shadow-[0_0_25px_rgba(0,210,255,0.4)] hover:border-cyan-300 hover:shadow-[0_0_35px_rgba(0,210,255,0.65)] hover:scale-105'
                : 'bg-[#050e1c]/80 border-white/15 text-slate-400 hover:border-cyan-400/40 hover:text-white hover:bg-[#07172c]/90'
            }`}
          >
            {/* Active Ping Glow Aura */}
            {isPlaying && (
              <span className="absolute -inset-0.5 rounded-full bg-cyan-400 opacity-20 blur-sm group-hover:opacity-40 transition-opacity pointer-events-none" />
            )}

            {/* Equalizer Sound Waves or Mute Icon */}
            <div className="relative flex items-center justify-center w-5 h-5 flex-shrink-0">
              {isPlaying ? (
                <div className="flex items-end gap-[2px] h-3.5">
                  <span className="w-[3px] bg-cyan-400 rounded-full animate-[soundbar_0.8s_ease-in-out_infinite] h-3" />
                  <span className="w-[3px] bg-cyan-300 rounded-full animate-[soundbar_1.1s_ease-in-out_infinite_0.2s] h-4" />
                  <span className="w-[3px] bg-sky-400 rounded-full animate-[soundbar_0.9s_ease-in-out_infinite_0.4s] h-2" />
                  <span className="w-[3px] bg-cyan-400 rounded-full animate-[soundbar_1.2s_ease-in-out_infinite_0.1s] h-3.5" />
                </div>
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 transition-colors" />
              )}
            </div>

            {/* Text Badge (Expands on Hover or Shows Status) */}
            <div className="flex flex-col text-left pr-1">
              <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-cyan-300 leading-none">
                {isPlaying ? 'EPIC BGM' : 'BGM OFF'}
              </span>
              <span className="text-[8px] font-mono text-slate-400 tracking-tight leading-none mt-0.5">
                {isPlaying ? 'SOUND ON' : 'CLICK TO PLAY'}
              </span>
            </div>

            {/* Sound wave icon badge */}
            {isPlaying ? (
              <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
            ) : (
              <Music className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 transition-colors" />
            )}
          </button>
        )}
      </motion.div>
    </>
  );
});

BackgroundMusic.displayName = 'BackgroundMusic';
