import React, { useMemo } from 'react';
import { CountdownTimer } from './CountdownTimer';
import { Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { useSiteData } from '../context/SiteDataContext';

const EXPO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const Hero: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { siteData } = useSiteData();

  const eventDateShort = useMemo(() => {
    try {
      const d = new Date(siteData.countdown.targetDate);
      if (isNaN(d.getTime())) return 'Jan 21, 2027';
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return 'Jan 21, 2027';
    }
  }, [siteData.countdown.targetDate]);

  return (
    <section id="home" className="relative min-h-[82vh] sm:min-h-[85vh] flex flex-col items-center justify-center pt-20 min-[400px]:pt-24 sm:pt-32 pb-8 sm:pb-14 px-3 sm:px-6 text-center z-10 overflow-hidden">
      {/* Luxury Floating Pill Badge */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: EXPO_EASE }}
        className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 max-w-[94vw] px-3 sm:px-4 py-1.5 rounded-full bg-gradient-to-r from-cyan-500/10 via-sky-400/20 to-blue-500/10 border border-cyan-400/30 text-cyan-300 text-[10px] sm:text-xs font-semibold tracking-wider sm:tracking-widest uppercase backdrop-blur-md mb-4 sm:mb-6 shadow-[0_0_20px_rgba(0,210,255,0.25)] hover:border-cyan-400/60 transition-colors"
      >
        <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '10s' }} />
        <span>National Level 24-Hour Hackathon • {eventDateShort}</span>
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#00D2FF]" />
      </motion.div>

      {/* DataXscape Logo with Luxury Electric Blue Halo Presentation */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.93 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.85, delay: 0.1, ease: EXPO_EASE }}
        className="relative mb-4 sm:mb-5 group cursor-pointer max-w-full"
      >
        {/* Outer Subtle Halo */}
        <div className="absolute -inset-6 sm:-inset-10 bg-gradient-to-r from-cyan-500/25 via-sky-400/20 to-blue-600/25 rounded-full blur-3xl opacity-60 group-hover:opacity-90 transition-opacity duration-700 pointer-events-none" />

        {/* High-Tech Reticle Accents */}
        <div className="relative p-2 sm:p-4">
          <img
            src="/images/datascapelogo.jpeg"
            alt="DATAXSCAPE 2K27 Official Logo"
            className="relative max-w-[92vw] sm:max-w-xl md:max-w-2xl lg:max-w-3xl h-auto object-contain mx-auto drop-shadow-[0_15px_45px_rgba(0,210,255,0.45)] transition-all duration-500 group-hover:scale-[1.03] group-hover:drop-shadow-[0_20px_60px_rgba(0,210,255,0.65)]"
          />
        </div>
      </motion.div>

      {/* In Collaboration With Hexaware */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.18, ease: EXPO_EASE }}
        className="inline-flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 px-4 sm:px-6 py-2 rounded-2xl bg-[#061326]/95 border border-cyan-400/35 hover:border-cyan-300/70 shadow-[0_0_25px_rgba(0,210,255,0.2)] mb-4 sm:mb-5 transition-colors max-w-full"
      >
        <span className="text-[10px] sm:text-xs font-mono font-bold tracking-[0.2em] uppercase text-cyan-300/85">
          In Collaboration With
        </span>
        <span className="hidden sm:inline-block w-px h-5 bg-cyan-400/35" />
        <img
          src="/images/hexaware-logo.png"
          alt="Hexaware Technologies"
          className="h-5 sm:h-6 w-auto object-contain drop-shadow-[0_0_14px_rgba(255,255,255,0.35)]"
        />
      </motion.div>

      {/* Institutional Subtitle with Metallic Cyan / Blue Gradient */}
      <motion.h2
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.22, ease: EXPO_EASE }}
        className="text-xs sm:text-base md:text-lg font-extrabold tracking-[0.2em] uppercase text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-sky-300 to-blue-200 mb-2 font-display px-2 max-w-xl mx-auto drop-shadow-sm"
      >
        Department of Artificial Intelligence and Data Science
      </motion.h2>

      {/* Vision Statement */}
      <motion.p
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.32, ease: EXPO_EASE }}
        className="text-[11px] sm:text-sm md:text-base text-white/75 max-w-xl mx-auto font-light leading-relaxed mb-4 sm:mb-6 px-3"
      >
        Unlocking possibilities through innovation, collaboration, and the power of data.
      </motion.p>

      {/* Live Vapor Countdown placed on the First Page (Seamless with no card) */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, delay: 0.42, ease: EXPO_EASE }}
        className="w-full max-w-full"
      >
        <CountdownTimer />
      </motion.div>
    </section>
  );
};
