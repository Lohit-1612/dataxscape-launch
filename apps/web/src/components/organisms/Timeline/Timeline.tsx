import React, { useMemo } from 'react';
import { Sparkles, ArrowRight, Zap } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { VerticalTimeline } from '@/components/molecules/TimelineItem';
import { VERTICAL_TIMELINE_DATA } from '@/features/timeline';
import { useSiteData, resolveRegistrationUrl } from '@/app/providers/SiteDataProvider';

export const Timeline: React.FC = () => {
  const { siteData } = useSiteData();
  const registrationUrl = resolveRegistrationUrl(siteData.countdown.registrationUrl || siteData.registrationUrl);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const timelinePhases = useMemo(() => {
    const rawDate = siteData.countdown.targetDate;
    const kickoffDate = rawDate ? new Date(rawDate) : null;
    if (!kickoffDate || isNaN(kickoffDate.getTime())) {
      return VERTICAL_TIMELINE_DATA;
    }

    const finaleDate = new Date(kickoffDate.getTime() + 24 * 60 * 60 * 1000);
    const fmtDate = (d: Date) =>
      d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const fmtTime = (d: Date) =>
      d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

    return VERTICAL_TIMELINE_DATA.map((phase) => {
      if (phase.id === 'phase-4') {
        return { ...phase, when: `${fmtDate(kickoffDate)} · ${fmtTime(kickoffDate)}` };
      }
      if (phase.id === 'phase-5') {
        return { ...phase, when: `${fmtDate(finaleDate)} · 5:00 PM` };
      }
      return phase;
    });
  }, [siteData.countdown.targetDate]);

  return (
    <section id="timeline" className="relative py-16 sm:py-24 px-2.5 sm:px-6 max-w-[96%] xl:max-w-[1440px] mx-auto z-10 scroll-mt-20 overflow-visible">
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
          Follow the event from registration on <span className="text-cyan-300 font-semibold">Nov 30</span>, Prelims on <span className="text-cyan-300 font-semibold">Dec 22</span>, and Shortlist on <span className="text-cyan-300 font-semibold">Dec 25</span> to the final award. Select any phase to see its schedule.
        </motion.p>
      </div>

      {/* Scroll-Reactive Vertical Timeline */}
      <VerticalTimeline items={timelinePhases} />

      {/* Bottom Roadmap Action Card */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.65 }}
        className="mt-8 sm:mt-12 relative rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-[#061830]/95 via-[#08203f]/95 to-[#06152d]/95 border border-cyan-400/40 text-center shadow-xl overflow-hidden"
      >
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-widest uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 mb-2">
              <Zap className="w-3 h-3 text-cyan-400" />
              <span>REGISTRATIONS OPEN NOV 30</span>
            </div>
            <h4 className="text-lg sm:text-xl font-bold font-display text-white">
              Ready to Join DataXscape 2.0?
            </h4>
            <p className="text-xs sm:text-sm text-slate-300 font-normal mt-1 max-w-xl">
              Registration starts Nov 30, followed by Prelims on Dec 22 and Shortlisted Teams announcement on Dec 25.
            </p>
          </div>

          <a
            href={registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider text-black bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 transition-transform duration-300 shadow-[0_0_25px_rgba(0,210,255,0.45)] hover:shadow-[0_0_35px_rgba(0,210,255,0.7)] hover:scale-105 active:scale-95 whitespace-nowrap cursor-pointer flex-shrink-0"
          >
            <span>Register Your Team</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </motion.div>
    </section>
  );
};
