import React, { useId } from 'react';
import { motion } from 'framer-motion';

interface PrizeStagePodiumProps {
  prefersReducedMotion: boolean;
}

/**
 * Independent multi-layered circular stage podium with soft glowing cyan and
 * electric-blue energy rings, gold front rim accents, and a reflective floor.
 */
export const PrizeStagePodium: React.FC<PrizeStagePodiumProps> = ({
  prefersReducedMotion,
}) => {
  const uid = useId().replace(/:/g, '');

  return (
    <div
      aria-hidden="true"
      className="relative z-10 w-full max-w-[1080px] -mt-2 sm:-mt-3 flex flex-col items-center pointer-events-none select-none"
    >
      {/* Subtle Pulsing Outer Cyan Energy Ring */}
      {!prefersReducedMotion && (
        <motion.div
          animate={{ scale: [0.97, 1.03, 0.97], opacity: [0.35, 0.78, 0.35] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-3 sm:bottom-4 w-[95%] h-10 sm:h-14 rounded-[100%] border border-[#00D9FF]/65 shadow-[0_0_26px_rgba(0,217,255,0.45)]"
        />
      )}

      <svg
        viewBox="0 0 1080 118"
        fill="none"
        className="relative w-full h-16 sm:h-24 lg:h-28 drop-shadow-[0_0_28px_rgba(0,217,255,0.48)]"
      >
        <defs>
          <linearGradient id={`${uid}-rim`} x1="60" y1="60" x2="1020" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.25" />
            <stop offset="18%" stopColor="#00D9FF" stopOpacity="0.95" />
            <stop offset="34%" stopColor="#FACC15" stopOpacity="0.88" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="66%" stopColor="#FACC15" stopOpacity="0.88" />
            <stop offset="82%" stopColor="#00D9FF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#00D9FF" stopOpacity="0.25" />
          </linearGradient>
          <linearGradient id={`${uid}-fill`} x1="540" y1="12" x2="540" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0D2857" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#050B1D" stopOpacity="0.96" />
          </linearGradient>
        </defs>

        {/* Outer cyan energy ring */}
        <ellipse
          cx="540"
          cy="76"
          rx="506"
          ry="28"
          stroke="#00D9FF"
          strokeOpacity="0.48"
          strokeWidth="1.8"
        />
        {/* Bottom tier disc */}
        <ellipse
          cx="540"
          cy="64"
          rx="448"
          ry="25"
          fill={`url(#${uid}-fill)`}
          stroke={`url(#${uid}-rim)`}
          strokeWidth="2.8"
        />
        {/* Middle electric-blue glass platform */}
        <ellipse
          cx="540"
          cy="47"
          rx="382"
          ry="20"
          fill="#071736"
          fillOpacity="0.94"
          stroke="#087BFF"
          strokeOpacity="0.9"
          strokeWidth="2"
        />
        {/* Top glass platform */}
        <ellipse
          cx="540"
          cy="33"
          rx="314"
          ry="14"
          fill="#0A1E45"
          fillOpacity="0.92"
          stroke="#00D9FF"
          strokeOpacity="0.78"
          strokeWidth="1.5"
        />
        {/* Surface specular sheen */}
        <ellipse cx="540" cy="31" rx="230" ry="8" fill="#00D9FF" fillOpacity="0.22" />
      </svg>

      {/* Reflective Floor Surface Beneath Podium */}
      <div
        className="w-[92%] h-7 -mt-4 rounded-[100%] blur-md"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0, 217, 255, 0.36) 0%, rgba(250, 204, 21, 0.22) 38%, rgba(8, 123, 255, 0.14) 65%, transparent 86%)',
        }}
      />
      <div className="w-[58%] h-2 -mt-4 rounded-full bg-gradient-to-r from-[#FACC15]/30 via-white/35 to-[#FACC15]/30 blur-sm" />
    </div>
  );
};
