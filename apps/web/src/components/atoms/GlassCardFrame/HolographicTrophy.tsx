import React, { useId } from 'react';
import { cn } from '@/utils/cn';

interface HolographicTrophyProps {
  className?: string;
}

/**
 * Futuristic holographic cyan & electric-blue trophy illustration with laurel accents
 * and tiered glowing pedestal rings for the Grand Finale card.
 */
export const HolographicTrophy: React.FC<HolographicTrophyProps> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const cupGrad = `dx-cup-${uid}`;
  const rimGrad = `dx-rim-${uid}`;
  const baseGrad = `dx-base-${uid}`;
  const auraGrad = `dx-aura-${uid}`;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative flex items-center justify-center select-none pointer-events-none',
        className
      )}
    >
      {/* Ambient holographic cyan/electric-blue glow */}
      <div
        className="absolute inset-1 rounded-full blur-xl opacity-75 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(0, 217, 255, 0.38) 0%, rgba(38, 123, 255, 0.22) 48%, transparent 74%)',
        }}
      />

      <svg
        viewBox="0 0 180 180"
        fill="none"
        className="relative w-full h-full drop-shadow-[0_0_18px_rgba(0,217,255,0.55)] transition-transform duration-500 group-hover:scale-105"
      >
        <defs>
          <linearGradient id={cupGrad} x1="56" y1="28" x2="128" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E6FBFF" />
            <stop offset="35%" stopColor="#00D9FF" />
            <stop offset="75%" stopColor="#267BFF" />
            <stop offset="100%" stopColor="#0B2E6E" />
          </linearGradient>
          <linearGradient id={rimGrad} x1="50" y1="30" x2="130" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#67E8FF" />
            <stop offset="100%" stopColor="#267BFF" />
          </linearGradient>
          <linearGradient id={baseGrad} x1="36" y1="138" x2="144" y2="162" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#267BFF" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#00D9FF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#7045FF" stopOpacity="0.45" />
          </linearGradient>
          <radialGradient id={auraGrad} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E6FBFF" stopOpacity="0.9" />
            <stop offset="45%" stopColor="#00D9FF" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#267BFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Tiered Holographic Pedestal Discs */}
        <ellipse cx="90" cy="150" rx="62" ry="12" fill="#07142B" fillOpacity="0.7" stroke={`url(#${baseGrad})`} strokeWidth="1.5" />
        <ellipse cx="90" cy="144" rx="48" ry="9" fill="#0B1933" fillOpacity="0.85" stroke="#00D9FF" strokeOpacity="0.75" strokeWidth="1.4" />
        <ellipse cx="90" cy="138" rx="34" ry="6.5" fill={`url(#${cupGrad})`} fillOpacity="0.35" stroke="#E6FBFF" strokeOpacity="0.8" strokeWidth="1.2" />

        {/* Left & Right Laurel Wreaths */}
        <g stroke="#67E8FF" strokeWidth="1.8" strokeLinecap="round" fill="#00D9FF" fillOpacity="0.35">
          {/* Left arc */}
          <path d="M56 122 C 36 105, 32 76, 42 54" fill="none" stroke="#00D9FF" strokeOpacity="0.7" />
          <path d="M48 111 C 38 110, 35 103, 41 99 C 46 102, 49 107, 48 111 Z" />
          <path d="M42 96 C 32 94, 30 86, 37 83 C 42 87, 44 92, 42 96 Z" />
          <path d="M39 80 C 30 77, 30 69, 37 67 C 41 72, 42 76, 39 80 Z" />
          <path d="M41 64 C 33 60, 34 52, 41 52 C 44 57, 44 61, 41 64 Z" />

          {/* Right arc */}
          <path d="M124 122 C 144 105, 148 76, 138 54" fill="none" stroke="#00D9FF" strokeOpacity="0.7" />
          <path d="M132 111 C 142 110, 145 103, 139 99 C 134 102, 131 107, 132 111 Z" />
          <path d="M138 96 C 148 94, 150 86, 143 83 C 138 87, 136 92, 138 96 Z" />
          <path d="M141 80 C 150 77, 150 69, 143 67 C 139 72, 138 76, 141 80 Z" />
          <path d="M139 64 C 147 60, 146 52, 139 52 C 136 57, 136 61, 139 64 Z" />
        </g>

        {/* Trophy Handles */}
        <path
          d="M57 42 H44 C 37 42, 35 49, 37 58 C 40 71, 49 78, 61 80"
          stroke={`url(#${rimGrad})`}
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M123 42 H136 C 143 42, 145 49, 143 58 C 140 71, 131 78, 119 80"
          stroke={`url(#${rimGrad})`}
          strokeWidth="4.2"
          strokeLinecap="round"
        />

        {/* Trophy Cup Body */}
        <path
          d="M56 35 H124 V66 C 124 89, 109 105, 90 105 C 71 105, 56 89, 56 66 V35 Z"
          fill={`url(#${cupGrad})`}
          stroke="#E6FBFF"
          strokeOpacity="0.65"
          strokeWidth="1.4"
        />
        {/* Specular vertical highlight inside cup */}
        <path
          d="M64 42 V65 C 64 79, 71 91, 81 96"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Cup Rim */}
        <rect x="52" y="30" width="76" height="7" rx="3.5" fill={`url(#${rimGrad})`} />

        {/* Stem & Foot */}
        <rect x="83" y="104" width="14" height="18" rx="3" fill={`url(#${cupGrad})`} stroke="#A5F3FC" strokeOpacity="0.45" strokeWidth="1" />
        <path
          d="M68 122 H112 L119 136 H61 L68 122 Z"
          fill={`url(#${cupGrad})`}
          stroke="#A5F3FC"
          strokeOpacity="0.6"
          strokeWidth="1.2"
        />

        {/* Central Glowing Star Emblem */}
        <circle cx="90" cy="64" r="17" fill={`url(#${auraGrad})`} opacity="0.4" />
        <path
          d="M90 50 L93.7 57.6 L102 58.8 L96 64.7 L97.4 73 L90 69.1 L82.6 73 L84 64.7 L78 58.8 L86.3 57.6 Z"
          fill="#F0FDFF"
          stroke="#00D9FF"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
