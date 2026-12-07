import React, { useId } from 'react';
import { motion } from 'framer-motion';

const GoldCrownIcon: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `dx-crown-${uid}`;

  return (
    <svg viewBox="0 0 28 22" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="2" y1="2" x2="24" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="45%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      <path
        d="M3 17L1.5 5.5L8.5 11L14 2.5L19.5 11L26.5 5.5L25 17H3Z"
        fill={`url(#${gradId})`}
        stroke="#FEF08A"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <rect x="4" y="18.5" width="20" height="2" rx="1" fill={`url(#${gradId})`} />
    </svg>
  );
};

interface PrizeGlassPlaqueProps {
  prefersReducedMotion: boolean;
  onCelebrate: () => void;
}

/**
 * Independent central holographic glass award plaque featuring the PRIZE POOL
 * crown tab, dominant metallic-gold ₹1,00,000 typography with light sweep, and
 * the silver-white & gold TOTAL CASH PRIZE metallic ribbon.
 */
export const PrizeGlassPlaque: React.FC<PrizeGlassPlaqueProps> = ({
  prefersReducedMotion,
  onCelebrate,
}) => {
  const uid = useId().replace(/:/g, '');
  const shieldFillId = `dx-plaque-fill-${uid}`;
  const shieldBorderId = `dx-plaque-border-${uid}`;
  const shieldSheenId = `dx-plaque-sheen-${uid}`;
  const tailGoldL = `dx-tail-l-${uid}`;
  const tailGoldR = `dx-tail-r-${uid}`;

  return (
    <button
      type="button"
      onClick={onCelebrate}
      aria-label="Prize Pool ₹1,00,000 Total Cash Prize - Click to celebrate"
      className="group relative z-20 w-full max-w-[920px] text-center cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#00D9FF] focus-visible:outline-offset-4 transition-transform duration-300 hover:-translate-y-0.5"
    >
      {/* SVG Hexagonal-Winged Glass Plaque & Luminous Borders */}
      <svg
        aria-hidden="true"
        viewBox="0 0 920 278"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_0_34px_rgba(0,217,255,0.36)]"
      >
        <defs>
          <linearGradient id={shieldFillId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0E2854" stopOpacity="0.82" />
            <stop offset="52%" stopColor="#071633" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#050B1D" stopOpacity="0.94" />
          </linearGradient>
          <linearGradient id={shieldBorderId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E6FBFF" stopOpacity="0.95" />
            <stop offset="28%" stopColor="#00D9FF" stopOpacity="0.95" />
            <stop offset="52%" stopColor="#087BFF" stopOpacity="0.9" />
            <stop offset="76%" stopColor="#7045FF" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#00D9FF" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id={shieldSheenId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="48%" stopColor="#00D9FF" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M 88 54 L 302 54 L 332 14 L 588 14 L 618 54 L 832 54 L 908 136 L 856 248 L 64 248 L 12 136 Z"
          fill={`url(#${shieldFillId})`}
          stroke={`url(#${shieldBorderId})`}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M 88 54 L 302 54 L 332 14 L 510 14 L 285 248 L 64 248 L 12 136 Z"
          fill={`url(#${shieldSheenId})`}
        />
        <path
          d="M 94 62 L 306 62 L 336 22 L 584 22 L 614 62 L 826 62 L 896 136 L 850 238 L 70 238 L 24 136 Z"
          fill="none"
          stroke="#00D9FF"
          strokeOpacity="0.24"
          strokeWidth="1.1"
        />

        {/* Crisp Corner Specular Glints */}
        <circle cx="88" cy="54" r="3" fill="#FFFFFF" opacity="0.9" />
        <circle cx="832" cy="54" r="3" fill="#FFFFFF" opacity="0.9" />
        <circle cx="908" cy="136" r="3.2" fill="#E6FBFF" opacity="0.9" />
        <circle cx="12" cy="136" r="3.2" fill="#E6FBFF" opacity="0.9" />
      </svg>

      {/* Plaque Content */}
      <div className="relative z-10 flex flex-col items-center px-8 sm:px-16 lg:px-24 pt-3.5 sm:pt-4 pb-6 sm:pb-7">
        {/* Upper Heading: PRIZE POOL */}
        <div className="inline-flex items-center justify-center gap-2.5 sm:gap-4 mb-2 sm:mb-3">
          <GoldCrownIcon className="w-4 h-3.5 sm:w-5 sm:h-4 flex-shrink-0" />
          <span className="text-xs sm:text-sm md:text-base font-extrabold tracking-[0.28em] uppercase text-white font-display">
            PRIZE POOL
          </span>
          <GoldCrownIcon className="w-4 h-3.5 sm:w-5 sm:h-4 flex-shrink-0" />
        </div>

        {/* Dominant Metallic Gold Amount + Gentle Light Sweep */}
        <div className="relative inline-block overflow-hidden mb-3 sm:mb-4 px-2">
          <div
            className="font-display italic font-black text-4xl min-[380px]:text-5xl sm:text-7xl md:text-[5.5rem] lg:text-[6.4rem] leading-none tracking-tight bg-clip-text text-transparent drop-shadow-[0_4px_28px_rgba(250,204,21,0.52)] pr-2"
            style={{
              backgroundImage:
                'linear-gradient(180deg, #FFFDF2 0%, #FDE047 36%, #EAB308 70%, #9A5B06 100%)',
            }}
          >
            ₹1,00,000
          </div>
          {!prefersReducedMotion && (
            <motion.span
              aria-hidden="true"
              animate={{ x: ['-130%', '240%'] }}
              transition={{ duration: 3.8, repeat: Infinity, repeatDelay: 2.6, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[-22deg] mix-blend-screen"
            />
          )}
        </div>

        {/* Metallic Curled Gold Ribbon Ends + Brushed Silver-White TOTAL CASH PRIZE Ribbon */}
        <div className="relative flex items-center justify-center w-full max-w-[580px] -mb-9 sm:-mb-11">
          {/* Left Curled Gold Tail */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 60"
            fill="none"
            className="hidden min-[380px]:block w-14 sm:w-24 h-10 sm:h-14 -mr-3 sm:-mr-4 drop-shadow-[0_4px_14px_rgba(234,179,8,0.45)]"
          >
            <defs>
              <linearGradient id={tailGoldL} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="45%" stopColor="#EAB308" />
                <stop offset="100%" stopColor="#854D0E" />
              </linearGradient>
            </defs>
            <path
              d="M 116 42 C 78 52, 36 44, 8 18 L 28 8 C 50 30, 82 34, 118 26 Z"
              fill={`url(#${tailGoldL})`}
            />
            <path
              d="M 8 18 C 20 38, 48 52, 86 49 L 80 38 C 52 40, 30 30, 20 14 Z"
              fill="#713F12"
              fillOpacity="0.65"
            />
          </svg>

          {/* Brushed Metallic Silver-White Center Ribbon */}
          <div
            className="relative z-10 inline-flex items-center justify-center px-7 sm:px-12 py-1.5 sm:py-2.5 shadow-[0_6px_28px_rgba(0,217,255,0.42)]"
            style={{
              background:
                'linear-gradient(90deg, #E2E8F0 0%, #FFFFFF 18%, #F8FAFC 50%, #FFFFFF 82%, #CBD5E1 100%)',
              clipPath:
                'polygon(0 0, 100% 0, calc(100% - 12px) 50%, 100% 100%, 0 100%, 12px 50%)',
            }}
          >
            <span className="text-[10px] sm:text-xs md:text-sm font-extrabold tracking-[0.26em] uppercase text-[#050B1D] font-display whitespace-nowrap">
              TOTAL CASH PRIZE
            </span>
          </div>

          {/* Right Curled Gold Tail */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 60"
            fill="none"
            className="hidden min-[380px]:block w-14 sm:w-24 h-10 sm:h-14 -ml-3 sm:-ml-4 -scale-x-100 drop-shadow-[0_4px_14px_rgba(234,179,8,0.45)]"
          >
            <defs>
              <linearGradient id={tailGoldR} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="45%" stopColor="#EAB308" />
                <stop offset="100%" stopColor="#854D0E" />
              </linearGradient>
            </defs>
            <path
              d="M 116 42 C 78 52, 36 44, 8 18 L 28 8 C 50 30, 82 34, 118 26 Z"
              fill={`url(#${tailGoldR})`}
            />
            <path
              d="M 8 18 C 20 38, 48 52, 86 49 L 80 38 C 52 40, 30 30, 20 14 Z"
              fill="#713F12"
              fillOpacity="0.65"
            />
          </svg>
        </div>
      </div>
    </button>
  );
};
