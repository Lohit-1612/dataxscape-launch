import React, { useEffect, useMemo } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import { VaporCountdown } from '@/components/ui/countdown-vapor-digits';
import { Users, Sparkles, ExternalLink, Calendar, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

export const CountdownTimer: React.FC = () => {
  const { siteData, clearBirthAnimation } = useSiteData();
  const { countdown } = siteData;

  const hasStarted = Boolean(countdown.hasStarted || countdown.isRunning);
  const animateBirth = Boolean(countdown.animateBirth);
  const isDormant = !hasStarted && !animateBirth;

  // Safety fallback: ensure birth animation completes and reveals CTAs
  useEffect(() => {
    if (animateBirth) {
      const timer = setTimeout(() => {
        clearBirthAnimation();
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [animateBirth, clearBirthAnimation]);

  const targetDateForVapor = countdown.targetDate || '2027-01-21T09:00:00';
  const targetEpoch = countdown.targetEpoch || new Date(targetDateForVapor).getTime();
  const remainingSeconds = countdown.remainingSeconds !== undefined
    ? countdown.remainingSeconds
    : Math.max(0, Math.ceil((targetEpoch - Date.now()) / 1000));

  // Formatted event date & time strings that update dynamically when targetDate changes
  const { eventDateStr, eventTimeStr } = useMemo(() => {
    try {
      const d = new Date(targetDateForVapor);
      if (isNaN(d.getTime())) {
        return { eventDateStr: 'JAN 21, 2027', eventTimeStr: '09:00 AM' };
      }
      const dateFormatted = d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const timeFormatted = d.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
      return { eventDateStr: dateFormatted.toUpperCase(), eventTimeStr: timeFormatted };
    } catch {
      return { eventDateStr: 'JAN 21, 2027', eventTimeStr: '09:00 AM' };
    }
  }, [targetDateForVapor]);

  const communityUrl = countdown.communityUrl || siteData.communityUrl || 'https://chat.whatsapp.com/';
  const registrationUrl = countdown.registrationUrl || siteData.registrationUrl || 'https://forms.google.com/';

  return (
    <div
      id="countdown"
      className="relative w-full max-w-5xl mx-auto my-6 sm:my-8 text-center z-10 bg-transparent min-h-[140px] sm:min-h-[180px] flex flex-col justify-center items-center"
      style={{
        visibility: isDormant ? 'hidden' : 'visible',
        opacity: isDormant ? 0 : 1,
        transition: 'opacity 0.7s ease-out, visibility 0.7s ease-out',
      }}
    >
      {/* Heading in Electric Cyan (Smoothly reveals when countdown begins) */}
      <h3
        className={`relative text-xs sm:text-sm font-mono font-bold tracking-[0.3em] text-cyan-400 uppercase mb-2.5 transition-all duration-700 ${
          isDormant ? 'opacity-0 pointer-events-none -translate-y-2' : 'opacity-100 translate-y-0'
        }`}
      >
        {countdown.headline || 'COUNTDOWN TO EVENT'}
      </h3>

      {/* Dynamic Event Date & Time Badge */}
      <div
        className={`relative inline-flex items-center gap-2 sm:gap-3 px-4 sm:px-5 py-1.5 sm:py-2 rounded-full bg-cyan-950/50 border border-cyan-400/40 text-cyan-300 text-xs sm:text-sm font-mono tracking-wider mb-4 sm:mb-5 shadow-[0_0_20px_rgba(0,210,255,0.2)] backdrop-blur-md transition-all duration-700 ${
          isDormant ? 'opacity-0 pointer-events-none -translate-y-2' : 'opacity-100 translate-y-0'
        }`}
      >
        <span className="flex items-center gap-1.5 text-cyan-400 font-bold tracking-wide">
          <Calendar className="w-3.5 h-3.5 text-cyan-400" />
          <span>{eventDateStr}</span>
        </span>
        <span className="text-cyan-400/40">•</span>
        <span className="flex items-center gap-1.5 text-cyan-200 font-bold tracking-wide">
          <Clock className="w-3.5 h-3.5 text-cyan-400" />
          <span>{eventTimeStr}</span>
        </span>
      </div>

      {/* Seamless Floating Countdown (Zero Card / Zero Box / Zero Blue Shade) */}
      <div
        className="relative z-10 max-w-full mx-auto flex justify-center items-center overflow-x-auto no-scrollbar select-none py-1 bg-transparent border-0 shadow-none"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <VaporCountdown
          targetDate={targetDateForVapor}
          showDays={true}
          isRunning={Boolean(countdown.isRunning)}
          isDormant={isDormant}
          animateBirth={animateBirth}
          onBirthComplete={clearBirthAnimation}
          remainingSeconds={remainingSeconds}
          targetEpoch={targetEpoch}
          className="text-cyan-400 font-display"
        />
      </div>

      {/* Action Links: Our Community & Registration (Revealed when timer is on) */}
      {!isDormant && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{
            opacity: animateBirth ? 0 : 1,
            y: animateBirth ? 16 : 0,
          }}
          transition={{
            duration: 0.65,
            delay: animateBirth ? 0 : 0.2,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="relative z-20 flex flex-wrap items-center justify-center gap-3.5 sm:gap-5 mt-6 sm:mt-8 px-3 pointer-events-auto"
        >
          {/* Our Community Button */}
          <a
            href={communityUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative inline-flex items-center gap-2.5 px-6 sm:px-8 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider text-cyan-300 hover:text-white bg-[#031326]/85 hover:bg-cyan-950/90 border border-cyan-400/50 hover:border-cyan-300 backdrop-blur-md transition-all duration-300 shadow-[0_0_20px_rgba(0,210,255,0.25)] hover:shadow-[0_0_35px_rgba(0,210,255,0.55)] hover:scale-105 active:scale-95 whitespace-nowrap cursor-pointer"
          >
            <Users className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span>Our Community</span>
            <ExternalLink className="w-3.5 h-3.5 text-cyan-400/70 group-hover:text-cyan-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>

          {/* Registration Button */}
          <a
            href={registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative inline-flex items-center gap-2.5 px-6 sm:px-8 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider text-black bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 hover:from-cyan-300 hover:via-sky-300 hover:to-blue-400 transition-all duration-300 shadow-[0_0_25px_rgba(0,210,255,0.45)] hover:shadow-[0_0_40px_rgba(0,210,255,0.8)] hover:scale-105 active:scale-95 whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-black group-hover:rotate-12 transition-transform" />
            <span>Registration</span>
            <ExternalLink className="w-3.5 h-3.5 text-black/80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>
        </motion.div>
      )}
    </div>
  );
};
