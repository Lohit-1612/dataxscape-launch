import React from 'react';
import { Sparkles, Orbit, ArrowRight, Zap } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import RadialOrbitalTimeline from '@/components/ui/radial-orbital-timeline';
import { RADIAL_TIMELINE_DATA } from '../data/timelineData';
import { useSiteData } from '../context/SiteDataContext';

export const Timeline: React.FC = () => {
  const { siteData } = useSiteData();
  const registrationUrl = siteData.countdown.registrationUrl || siteData.registrationUrl || 'https://forms.google.com/';
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section id="timeline" className="relative py-16 sm:py-24 px-3 sm:px-6 lg:px-8 max-w-6xl xl:max-w-7xl mx-auto z-10 scroll-mt-20 overflow-visible">
      {/* Header */}
      <div className="text-center mb-6 sm:mb-10">
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold tracking-widest uppercase mb-3 shadow-[0_0_15px_rgba(0,210,255,0.2)]"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>ROADMAP &amp; MILESTONES</span>
        </motion.div>

        <motion.h2
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-3 font-display"
        >
          Event <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500">Timeline</span>
        </motion.h2>

        <motion.p
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-xs sm:text-sm md:text-base text-white/70 max-w-xl mx-auto font-normal leading-relaxed"
        >
          Interactive Orbital Roadmap — Hover or click any phase node along the orbit to explore schedule details.
        </motion.p>
      </div>

      {/* Radial Orbital Timeline Component */}
      <div className="relative w-full bg-transparent overflow-visible">
        <RadialOrbitalTimeline timelineData={RADIAL_TIMELINE_DATA} />

        {/* Footer Interaction Guide */}
        <div className="mt-2 text-center pb-3">
          <span className="inline-flex items-center gap-2 text-[11px] sm:text-xs text-cyan-400/80 font-mono">
            <Orbit className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '8s' }} />
            Hover any orbit node to preview details • Click to lock and center
          </span>
        </div>
      </div>

      {/* Bottom Roadmap Action Card */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.65 }}
        className="mt-10 sm:mt-14 relative rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-cyan-500/10 via-sky-500/15 to-blue-600/10 border border-cyan-400/40 text-center backdrop-blur-xl shadow-xl overflow-hidden"
      >
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-5 text-left">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-widest uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 mb-2">
              <Zap className="w-3 h-3 text-cyan-400" />
              <span>CHALLENGE AWAITS</span>
            </div>
            <h4 className="text-lg sm:text-xl font-bold font-display text-white">
              Ready to Join DataXscape 2.0?
            </h4>
            <p className="text-xs sm:text-sm text-slate-300 font-normal mt-1 max-w-xl">
              Registrations are currently open. Team submissions and domain selections are reviewed on a rolling basis.
            </p>
          </div>

          <a
            href={registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider text-black bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 transition-all duration-300 shadow-[0_0_25px_rgba(0,210,255,0.45)] hover:shadow-[0_0_35px_rgba(0,210,255,0.7)] hover:scale-105 active:scale-95 whitespace-nowrap cursor-pointer flex-shrink-0"
          >
            <span>Register Your Team</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </motion.div>
    </section>
  );
};
