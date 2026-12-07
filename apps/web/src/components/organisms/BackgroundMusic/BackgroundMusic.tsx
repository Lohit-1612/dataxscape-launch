import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ASSETS } from '@/constants/assets';

const AUDIO_SRC = ASSETS.audio.bgm;
const BGM_START_SECONDS = 0;
const BGM_END_SECONDS = 120; // Loop strictly from 0:00 to 2:00
const DEFAULT_VOLUME = 0.35;

export const BackgroundMusic: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cleanupAudioListenersRef = useRef<(() => void) | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);

  const resetAudioWindow = (audio: HTMLAudioElement) => {
    if (audio.currentTime < BGM_START_SECONDS || audio.currentTime >= BGM_END_SECONDS) {
      audio.currentTime = BGM_START_SECONDS;
    }
  };

  const ensureAudio = () => {
    if (!audioRef.current) {
      const audio = new Audio(AUDIO_SRC);
      audio.loop = false;
      audio.preload = 'none';
      audio.volume = DEFAULT_VOLUME;

      const loopToStart = () => {
        audio.currentTime = BGM_START_SECONDS;
        if (!audio.paused || audio.ended) {
          audio.play().catch(() => {});
        }
      };

      const handleTimeUpdate = () => {
        if (audio.currentTime >= BGM_END_SECONDS) {
          loopToStart();
        }
      };

      audio.addEventListener('timeupdate', handleTimeUpdate);
      audio.addEventListener('ended', loopToStart);
      cleanupAudioListenersRef.current = () => {
        audio.removeEventListener('timeupdate', handleTimeUpdate);
        audio.removeEventListener('ended', loopToStart);
      };
      audioRef.current = audio;
    }
    return audioRef.current;
  };

  useEffect(() => {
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
        resetAudioWindow(audio);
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

    return () => {
      cleanupGestures();
      cleanupAudioListenersRef.current?.();
      cleanupAudioListenersRef.current = null;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
  }, []);

  const toggleBgm = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const audio = ensureAudio();

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      try {
        localStorage.setItem('dataxscape_bgm_enabled', 'false');
      } catch {}
    } else {
      resetAudioWindow(audio);
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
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
        className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-50 select-none"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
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
      </motion.div>
    </>
  );
};
