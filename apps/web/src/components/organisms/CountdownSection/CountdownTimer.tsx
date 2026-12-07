import React, { useEffect, useMemo } from 'react';
import { useSiteData } from '@/app/providers/SiteDataProvider';
import { VaporCountdown } from '@/components/atoms/CountdownDigit';
import { Calendar, Clock } from 'lucide-react';

export const CountdownTimer: React.FC = () => {
  const { siteData, clearBirthAnimation } = useSiteData();
  const { countdown } = siteData;

  const hasStarted = true; // Always active and visible on public website
  const animateBirth = Boolean(countdown.animateBirth);
  const isDormant = false;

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
  const parsedTargetEpoch = new Date(targetDateForVapor).getTime();
  const targetEpoch =
    countdown.isLive !== false && !isNaN(parsedTargetEpoch)
      ? parsedTargetEpoch
      : countdown.targetEpoch || parsedTargetEpoch;
  const remainingSeconds =
    countdown.isLive === false && countdown.remainingSeconds !== undefined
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
        className={`relative inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 max-w-[92vw] px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-2xl sm:rounded-full bg-[#04182b]/90 border border-cyan-400/40 text-cyan-300 text-[11px] sm:text-sm font-mono tracking-wider mb-4 sm:mb-5 shadow-[0_0_20px_rgba(0,210,255,0.2)] transition-opacity duration-700 ${
          isDormant ? 'opacity-0 pointer-events-none -translate-y-2' : 'opacity-100 translate-y-0'
        }`}
      >
        <span className="flex items-center gap-1.5 text-cyan-400 font-bold tracking-wide">
          <Calendar className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
          <span>{eventDateStr}</span>
        </span>
        <span className="hidden min-[360px]:inline text-cyan-400/40">•</span>
        <span className="flex items-center gap-1.5 text-cyan-200 font-bold tracking-wide">
          <Clock className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
          <span>{eventTimeStr}</span>
        </span>
      </div>

      {/* Seamless Floating Countdown (Radial dark contrast veil, zero border/box) */}
      <div className="relative z-10 w-full mx-auto flex flex-wrap justify-center items-center overflow-visible select-none py-4 sm:py-5 px-2 bg-[radial-gradient(ellipse_at_center,rgba(2,6,23,0.78)_0%,rgba(2,6,23,0.42)_55%,transparent_78%)] border-0 shadow-none">
        <VaporCountdown
          targetDate={targetDateForVapor}
          showDays={true}
          isRunning={Boolean(countdown.isRunning)}
          isDormant={isDormant}
          animateBirth={animateBirth}
          onBirthComplete={clearBirthAnimation}
          remainingSeconds={remainingSeconds}
          targetEpoch={targetEpoch}
          className="text-[#38e8ff] font-display"
        />
      </div>
    </div>
  );
};
