import React, { useId } from 'react';
import { cn } from '@/utils/cn';

/**
 * Shared midnight-navy glassmorphism card surface matching the exact
 * luminous electric-blue/cyan/violet gradient-edged glass card design.
 */
export const GLASS_CARD_SURFACE_CLASS =
  'relative overflow-hidden rounded-[22px] bg-[#07142B]/90 backdrop-blur-md shadow-[0_20px_55px_rgba(1,6,20,0.88),0_0_28px_rgba(38,123,255,0.22)] hover:shadow-[0_24px_65px_rgba(1,6,20,0.95),0_0_42px_rgba(0,217,255,0.34)] transition-all duration-300';

export const GLASS_CARD_PILL_CLASS =
  'inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-[#061329]/90 border border-[#00D9FF]/65 text-[11px] sm:text-xs font-mono font-bold tracking-[0.14em] uppercase text-white shadow-[inset_0_0_12px_rgba(0,217,255,0.14),0_0_18px_rgba(0,217,255,0.26)]';

export const GLASS_CARD_UNDERLINE_CLASS =
  'w-12 h-[2px] rounded-full bg-gradient-to-r from-[#267BFF] via-[#00D9FF] to-[#7045FF] shadow-[0_0_12px_rgba(0,217,255,0.75)] opacity-90 group-hover:w-16 group-hover:opacity-100 transition-all duration-300';

interface GlassCardChromeProps {
  variant?: 'wide' | 'compact';
  className?: string;
}

/**
 * Renders the exact multi-stop luminous gradient border, top/bottom specular edge flares,
 * deep midnight-navy glass fill, and translucent sweeping light ribbons.
 */
export const GlassCardChrome: React.FC<GlassCardChromeProps> = ({
  variant = 'compact',
  className,
}) => {
  const uid = useId().replace(/:/g, '');
  const waveGradBottomA = `dx-wb-a-${uid}`;
  const waveGradBottomB = `dx-wb-b-${uid}`;
  const waveStroke = `dx-ws-${uid}`;
  const topRightArc = `dx-tr-${uid}`;

  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]', className)}
    >
      {/* Deep midnight navy internal glass gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(105% 85% at 18% 12%, rgba(0, 217, 255, 0.12) 0%, rgba(11, 25, 51, 0.72) 45%, rgba(7, 20, 43, 0.96) 100%), radial-gradient(85% 70% at 88% 85%, rgba(38, 123, 255, 0.22) 0%, rgba(112, 69, 255, 0.14) 48%, transparent 78%)',
        }}
      />

      {/* Crisp 1.5px Multi-Stop Luminous Border Ring (via CSS mask) */}
      <div
        className="absolute inset-0 rounded-[inherit] p-[1.5px]"
        style={{
          background:
            'linear-gradient(135deg, rgba(224,251,255,0.95) 0%, rgba(0,217,255,0.85) 18%, rgba(38,123,255,0.78) 44%, rgba(112,69,255,0.82) 66%, rgba(38,123,255,0.8) 84%, rgba(0,217,255,0.95) 100%)',
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />

      {/* Top-Right Translucent Violet/Blue Crescent & Bottom Sweeping Ribbons */}
      {variant === 'wide' ? (
        <svg
          viewBox="0 0 640 280"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full opacity-85 group-hover:opacity-100 transition-opacity duration-500"
        >
          <defs>
            <linearGradient id={topRightArc} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7045FF" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#267BFF" stopOpacity="0.34" />
            </linearGradient>
            <linearGradient id={waveGradBottomA} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7045FF" stopOpacity="0.34" />
              <stop offset="48%" stopColor="#267BFF" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#00D9FF" stopOpacity="0.28" />
            </linearGradient>
            <linearGradient id={waveGradBottomB} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.06" />
              <stop offset="55%" stopColor="#267BFF" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#00D9FF" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id={waveStroke} x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#7045FF" stopOpacity="0.15" />
              <stop offset="45%" stopColor="#00D9FF" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.25" />
            </linearGradient>
          </defs>

          {/* Top-right sweeping glass crescent */}
          <path
            d="M 415 0 C 515 14, 598 58, 640 132 L 640 0 Z"
            fill={`url(#${topRightArc})`}
          />
          <path
            d="M 415 0 C 515 14, 598 58, 640 132"
            fill="none"
            stroke="#7045FF"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />

          {/* Bottom sweeping light ribbons */}
          <path
            d="M 0 264 C 155 215, 295 258, 448 202 C 525 174, 586 140, 640 94 L 640 280 L 0 280 Z"
            fill={`url(#${waveGradBottomA})`}
          />
          <path
            d="M 0 264 C 155 215, 295 258, 448 202 C 525 174, 586 140, 640 94"
            fill="none"
            stroke={`url(#${waveStroke})`}
            strokeWidth="1.4"
          />
          <path
            d="M 210 280 C 330 226, 465 262, 640 170 L 640 280 Z"
            fill={`url(#${waveGradBottomB})`}
          />
          <path
            d="M 210 280 C 330 226, 465 262, 640 170"
            fill="none"
            stroke="#00D9FF"
            strokeOpacity="0.42"
            strokeWidth="1.2"
          />
        </svg>
      ) : (
        <svg
          viewBox="0 0 320 140"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 w-full h-28 opacity-85 group-hover:opacity-100 transition-opacity duration-500"
        >
          <defs>
            <linearGradient id={waveGradBottomA} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7045FF" stopOpacity="0.3" />
              <stop offset="55%" stopColor="#267BFF" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#00D9FF" stopOpacity="0.32" />
            </linearGradient>
            <linearGradient id={waveStroke} x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#7045FF" stopOpacity="0.15" />
              <stop offset="50%" stopColor="#00D9FF" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#267BFF" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <path
            d="M 0 118 C 80 82, 165 126, 245 78 C 280 58, 302 45, 320 34 L 320 140 L 0 140 Z"
            fill={`url(#${waveGradBottomA})`}
          />
          <path
            d="M 0 118 C 80 82, 165 126, 245 78 C 280 58, 302 45, 320 34"
            fill="none"
            stroke={`url(#${waveStroke})`}
            strokeWidth="1.3"
          />
        </svg>
      )}

      {/* Signature Edge Specular Flares (top-left, top-center, top-right, bottom-left, bottom-center) */}
      <div className="absolute -top-[1px] left-5 w-16 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent opacity-95" />
      <div className="absolute -top-1 left-6 w-14 h-3 bg-[#00D9FF]/55 blur-md" />

      <div className="absolute -top-[1px] left-[42%] -translate-x-1/2 w-24 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent opacity-90" />
      <div className="absolute -top-1 left-[42%] -translate-x-1/2 w-20 h-3 bg-[#00D9FF]/50 blur-md" />

      <div className="absolute -top-[1px] right-[18%] w-20 h-[2px] bg-gradient-to-r from-transparent via-[#E0D4FF] to-transparent opacity-85" />
      <div className="absolute -top-1 right-[18%] w-16 h-3 bg-[#7045FF]/55 blur-md" />

      <div className="absolute -bottom-[1px] left-5 w-16 h-[2px] bg-gradient-to-r from-transparent via-[#E0D4FF] to-transparent opacity-85" />
      <div className="absolute -bottom-1 left-5 w-14 h-3 bg-[#7045FF]/60 blur-md" />

      <div className="absolute -bottom-[1px] left-[40%] -translate-x-1/2 w-28 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent opacity-90" />
      <div className="absolute -bottom-1 left-[40%] -translate-x-1/2 w-24 h-3 bg-[#00D9FF]/55 blur-md" />

      <div className="absolute -bottom-[1px] right-5 w-16 h-[2px] bg-gradient-to-r from-transparent via-[#A5F3FC] to-transparent opacity-85" />
      <div className="absolute -bottom-1 right-5 w-14 h-3 bg-[#00D9FF]/50 blur-md" />

      {/* Hover Reflection Sheen */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#00D9FF]/0 via-transparent to-[#00D9FF]/[0.07] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </div>
  );
};
