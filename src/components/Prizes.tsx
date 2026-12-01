import React from 'react';
import {
  Sparkles,
  Trophy,
  Award,
  CheckCircle2,
  Crown,
  Medal,
  Star
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';

const EXPO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const Prizes: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const handleChampionClick = () => {
    try {
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#F59E0B', '#FCD34D', '#FBBF24', '#00D2FF', '#FFFFFF', '#38BDF8'],
        disableForReducedMotion: true,
      });
    } catch (e) {
      // Graceful fallback if canvas is restricted
    }
  };

  return (
    <section id="prizes" className="relative py-14 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-10 scroll-mt-20 overflow-hidden">
      {/* Background Radial Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-[900px] h-[320px] sm:h-[450px] bg-gradient-to-r from-amber-500/5 via-cyan-500/10 to-blue-500/5 rounded-full blur-[110px] pointer-events-none" />

      {/* Header with Olympic Flare Reveal */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 22 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: EXPO_EASE }}
        className="text-center mb-16 sm:mb-24"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500/15 via-cyan-500/15 to-blue-500/15 border border-amber-400/30 text-amber-300 text-xs font-bold tracking-widest uppercase mb-4 shadow-[0_0_20px_rgba(245,158,11,0.25)]">
          <Crown className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span>OLYMPIC OF INNOVATION</span>
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
        </div>
        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight mb-4 font-display">
          ₹1,50,000+{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-500 drop-shadow-[0_0_30px_rgba(245,158,11,0.5)]">
            Prize Pool
          </span>
        </h2>
        <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto font-normal px-2 leading-relaxed">
          Celebrate extraordinary engineering. Compete for massive cash awards, rolling champion trophies, corporate internship fast-tracks, and verified industry prestige.
        </p>
      </motion.div>

      {/* 3-Tier Luxury Olympic Podium Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-8 items-stretch md:items-end max-w-6xl mx-auto mb-16 pt-4">
        {/* ========================================================= */}
        {/* RUNNER UP (2ND PLACE - SILVER CHROME - LEFT)              */}
        {/* ========================================================= */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 50, scale: 0.95 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, delay: 0.15, ease: EXPO_EASE }}
          whileHover={prefersReducedMotion ? undefined : { y: -8, scale: 1.02, transition: { duration: 0.25 } }}
          className="group relative order-2 md:order-1 flex flex-col rounded-3xl bg-gradient-to-b from-[#111827]/90 via-[#0a0f1d]/95 to-[#030712]/98 border border-slate-400/30 hover:border-slate-300/60 p-6 sm:p-8 shadow-[0_15px_40px_rgba(148,163,184,0.12)] hover:shadow-[0_20px_50px_rgba(148,163,184,0.25)] backdrop-blur-xl transition-all duration-300"
        >
          {/* Top Glass Reflection Beam */}
          <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-slate-300/60 to-transparent" />

          {/* Place Tag */}
          <div className="flex justify-center mb-4">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-300/10 border border-slate-300/25 text-slate-200 text-[11px] font-mono font-bold tracking-widest uppercase">
              <Star className="w-3 h-3 text-slate-300" />
              <span>2ND PLACE • RUNNER UP</span>
            </div>
          </div>

          {/* Silver Olympic Crest (Inside Card Flow) */}
          <div className="flex justify-center mb-4">
            <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-tr from-slate-400 via-slate-200 to-zinc-400 p-[2px] shadow-[0_0_25px_rgba(203,213,225,0.35)] group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-[#0a0f1d] rounded-[14px] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-slate-200/10 to-transparent" />
                <Medal className="w-9 h-9 text-slate-200 drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]" />
                <span className="text-[9px] font-black tracking-widest text-slate-300 uppercase mt-0.5">SILVER</span>
              </div>
            </div>
          </div>

          {/* Title & Amount */}
          <div className="text-center mb-6">
            <h3 className="text-lg font-black text-white tracking-wider uppercase mb-1 font-display">
              RUNNER UP
            </h3>
            <div className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-100 via-white to-slate-300 font-mono tracking-tight drop-shadow-[0_2px_15px_rgba(255,255,255,0.3)]">
              ₹50,000
            </div>
            <span className="text-[11px] text-slate-400 font-medium tracking-wide">Direct Cash Award</span>
          </div>

          {/* Perks list */}
          <div className="space-y-3 border-t border-slate-700/50 pt-5 text-left flex-1">
            <div className="flex items-start gap-3 text-xs sm:text-sm text-slate-200">
              <div className="p-1 rounded-full bg-slate-400/15 border border-slate-400/30 flex-shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-slate-200" />
              </div>
              <span className="leading-snug"><strong className="text-white">Runner-Up Rolling Trophy</strong> + Official Silver Medals</span>
            </div>
            <div className="flex items-start gap-3 text-xs sm:text-sm text-slate-200">
              <div className="p-1 rounded-full bg-slate-400/15 border border-slate-400/30 flex-shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-slate-200" />
              </div>
              <span className="leading-snug"><strong className="text-white">Direct Industry Mentorship</strong> &amp; Startup Incubation Session</span>
            </div>
            <div className="flex items-start gap-3 text-xs sm:text-sm text-slate-200">
              <div className="p-1 rounded-full bg-slate-400/15 border border-slate-400/30 flex-shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-slate-200" />
              </div>
              <span className="leading-snug">Curated Executive Swag Box + Individual Certificates</span>
            </div>
          </div>

          {/* Bottom Accent Line */}
          <div className="w-full h-1 bg-gradient-to-r from-transparent via-slate-400/50 to-transparent mt-6" />
        </motion.div>

        {/* ========================================================= */}
        {/* CHAMPION (1ST PLACE - RADIANT GOLD CROWN - CENTER ELEVATED)*/}
        {/* ========================================================= */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 70, scale: 0.93 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, delay: 0.3, ease: EXPO_EASE }}
          whileHover={prefersReducedMotion ? undefined : { y: -12, scale: 1.03, transition: { duration: 0.25 } }}
          onClick={handleChampionClick}
          className="group relative order-1 md:order-2 flex flex-col rounded-3xl bg-gradient-to-b from-[#261805]/95 via-[#180f03]/98 to-[#090500]/98 border-2 border-amber-400/90 hover:border-yellow-300 p-7 sm:p-9 shadow-[0_20px_70px_rgba(245,158,11,0.35)] hover:shadow-[0_25px_80px_rgba(245,158,11,0.55)] backdrop-blur-2xl transition-all duration-300 z-20 md:-translate-y-4 cursor-pointer"
        >
          {/* Top Glass Reflection Beam */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-300 to-transparent" />

          {/* Champion Crown Ribbon (Inside Card Flow) */}
          <div className="flex justify-center mb-4">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500/25 via-yellow-400/30 to-amber-500/25 border border-amber-400/60 text-amber-300 text-xs font-mono font-black tracking-widest uppercase shadow-[0_0_20px_rgba(245,158,11,0.4)]">
              <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>★ 1ST PLACE • GRAND CHAMPION ★</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            </span>
          </div>

          {/* 3D Gold Olympic Medallion (Inside Card Flow) */}
          <div className="flex justify-center mb-4">
            <div className="relative w-22 h-22 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-tr from-amber-500 via-yellow-300 to-amber-600 p-[3px] shadow-[0_0_35px_rgba(245,158,11,0.7)] group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-[#180f03] rounded-[13px] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-yellow-300/20 to-transparent animate-pulse" />
                <Trophy className="w-11 h-11 text-yellow-300 drop-shadow-[0_0_15px_rgba(251,191,36,0.9)]" />
                <span className="text-[9px] font-black tracking-widest text-amber-300 uppercase mt-0.5">GOLD CREST</span>
              </div>
            </div>
          </div>

          {/* Title & Amount */}
          <div className="text-center mb-6">
            <h3 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 tracking-wider uppercase mb-1 font-display">
              CHAMPION
            </h3>
            <div className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-yellow-300 to-amber-400 font-mono tracking-tight drop-shadow-[0_0_25px_rgba(245,158,11,0.6)]">
              ₹75,000
            </div>
            <span className="text-xs text-amber-300/80 font-bold tracking-wide">Direct Cash Award + Fast Track</span>
          </div>

          {/* Perks list */}
          <div className="space-y-3.5 border-t border-amber-400/30 pt-5 text-left flex-1">
            <div className="flex items-start gap-3 text-xs sm:text-sm text-slate-100">
              <div className="p-1 rounded-full bg-amber-400/20 border border-amber-400/50 flex-shrink-0 mt-0.5 shadow-[0_0_8px_rgba(245,158,11,0.4)]">
                <CheckCircle2 className="w-4 h-4 text-amber-300" />
              </div>
              <span className="leading-snug"><strong className="text-amber-200">Grand Champion Rotating Trophy</strong> + Pure Gold Medals</span>
            </div>
            <div className="flex items-start gap-3 text-xs sm:text-sm text-slate-100">
              <div className="p-1 rounded-full bg-amber-400/20 border border-amber-400/50 flex-shrink-0 mt-0.5 shadow-[0_0_8px_rgba(245,158,11,0.4)]">
                <CheckCircle2 className="w-4 h-4 text-amber-300" />
              </div>
              <span className="leading-snug"><strong className="text-amber-200">Fast-Track Industry Internship Interviews</strong> with hiring partners</span>
            </div>
            <div className="flex items-start gap-3 text-xs sm:text-sm text-slate-100">
              <div className="p-1 rounded-full bg-amber-400/20 border border-amber-400/50 flex-shrink-0 mt-0.5 shadow-[0_0_8px_rgba(245,158,11,0.4)]">
                <CheckCircle2 className="w-4 h-4 text-amber-300" />
              </div>
              <span className="leading-snug">Exclusive Premium Tech Goodies + Custom Winner Shield</span>
            </div>
          </div>

          {/* Click to celebrate hint */}
          <div className="mt-6 pt-3 border-t border-amber-500/20 text-center">
            <span className="text-[11px] text-amber-400/80 group-hover:text-amber-300 font-mono tracking-wider transition-colors inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              CLICK FOR CELEBRATION CONFETTI
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            </span>
          </div>

          {/* Bottom Accent Line */}
          <div className="w-full h-1.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent mt-3" />
        </motion.div>

        {/* ========================================================= */}
        {/* 2ND RUNNER UP (3RD PLACE - BRONZE COPPER - RIGHT)         */}
        {/* ========================================================= */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 50, scale: 0.95 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, delay: 0.2, ease: EXPO_EASE }}
          whileHover={prefersReducedMotion ? undefined : { y: -8, scale: 1.02, transition: { duration: 0.25 } }}
          className="group relative order-3 md:order-3 flex flex-col rounded-3xl bg-gradient-to-b from-[#1c1208]/90 via-[#120a03]/95 to-[#080400]/98 border border-amber-700/40 hover:border-orange-500/60 p-6 sm:p-8 shadow-[0_15px_40px_rgba(234,88,12,0.12)] hover:shadow-[0_20px_50px_rgba(234,88,12,0.25)] backdrop-blur-xl transition-all duration-300"
        >
          {/* Top Glass Reflection Beam */}
          <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-orange-400/50 to-transparent" />

          {/* Place Tag */}
          <div className="flex justify-center mb-4">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-500/10 border border-orange-500/25 text-orange-400 text-[11px] font-mono font-bold tracking-widest uppercase">
              <Star className="w-3 h-3 text-orange-400" />
              <span>3RD PLACE • 2ND RUNNER UP</span>
            </div>
          </div>

          {/* Bronze Olympic Crest (Inside Card Flow) */}
          <div className="flex justify-center mb-4">
            <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-tr from-amber-800 via-amber-600 to-orange-500 p-[2px] shadow-[0_0_25px_rgba(217,119,6,0.35)] group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-[#120a03] rounded-[14px] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-orange-400/10 to-transparent" />
                <Award className="w-9 h-9 text-amber-500 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
                <span className="text-[9px] font-black tracking-widest text-amber-500 uppercase mt-0.5">BRONZE</span>
              </div>
            </div>
          </div>

          {/* Title & Amount */}
          <div className="text-center mb-6">
            <h3 className="text-lg font-black text-white tracking-wider uppercase mb-1 font-display">
              2ND RUNNER UP
            </h3>
            <div className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-orange-300 to-amber-400 font-mono tracking-tight drop-shadow-[0_2px_15px_rgba(249,115,22,0.3)]">
              ₹30,000
            </div>
            <span className="text-[11px] text-orange-300/80 font-medium tracking-wide">Direct Cash Award</span>
          </div>

          {/* Perks list */}
          <div className="space-y-3 border-t border-amber-900/40 pt-5 text-left flex-1">
            <div className="flex items-start gap-3 text-xs sm:text-sm text-slate-200">
              <div className="p-1 rounded-full bg-orange-500/15 border border-orange-500/30 flex-shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-orange-400" />
              </div>
              <span className="leading-snug"><strong className="text-white">2nd Runner-Up Trophy</strong> + Official Bronze Medals</span>
            </div>
            <div className="flex items-start gap-3 text-xs sm:text-sm text-slate-200">
              <div className="p-1 rounded-full bg-orange-500/15 border border-orange-500/30 flex-shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-orange-400" />
              </div>
              <span className="leading-snug"><strong className="text-white">Expert Panel Project Feedback</strong> &amp; Evaluation Debrief</span>
            </div>
            <div className="flex items-start gap-3 text-xs sm:text-sm text-slate-200">
              <div className="p-1 rounded-full bg-orange-500/15 border border-orange-500/30 flex-shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-orange-400" />
              </div>
              <span className="leading-snug">Curated Executive Swag Box + Individual Certificates</span>
            </div>
          </div>

          {/* Bottom Accent Line */}
          <div className="w-full h-1 bg-gradient-to-r from-transparent via-orange-500/50 to-transparent mt-6" />
        </motion.div>
      </div>
    </section>
  );
};
export default Prizes;
