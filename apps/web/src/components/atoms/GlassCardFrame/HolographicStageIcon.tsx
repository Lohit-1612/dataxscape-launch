import React, { useId } from 'react';
import { cn } from '@/utils/cn';
import { HolographicTrophy } from './HolographicTrophy';

export type HolographicStageKind =
  | 'registration'
  | 'prelims'
  | 'shortlist'
  | 'kickoff'
  | 'finale';

interface HolographicStageIconProps {
  kind: HolographicStageKind;
  className?: string;
}

/**
 * Maps a timeline phase ID to its corresponding holographic pedestal icon kind.
 */
export function resolveStageKind(phaseId: string, isFinale?: boolean): HolographicStageKind {
  if (isFinale || phaseId === 'phase-5') return 'finale';
  if (phaseId === 'phase-1') return 'registration';
  if (phaseId === 'phase-2') return 'prelims';
  if (phaseId === 'phase-3') return 'shortlist';
  return 'kickoff';
}

/**
 * Renders a glowing holographic cyan/electric-blue emblem standing on a 2-tier
 * luminous circular pedestal disc, matching the Registration & Grand Finale card style.
 */
export const HolographicStageIcon: React.FC<HolographicStageIconProps> = ({
  kind,
  className,
}) => {
  const uid = useId().replace(/:/g, '');
  const fillGrad = `dx-holo-f-${uid}`;
  const strokeGrad = `dx-holo-s-${uid}`;
  const discGrad = `dx-holo-d-${uid}`;

  if (kind === 'finale') {
    return <HolographicTrophy className={className} />;
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative flex items-center justify-center select-none pointer-events-none',
        className
      )}
    >
      {/* Ambient holographic cyan/electric-blue radial glow */}
      <div
        className="absolute inset-1 rounded-full blur-xl opacity-80 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(circle at 50% 52%, rgba(0, 217, 255, 0.36) 0%, rgba(38, 123, 255, 0.2) 50%, transparent 76%)',
        }}
      />

      <svg
        viewBox="0 0 180 180"
        fill="none"
        className="relative w-full h-full drop-shadow-[0_0_18px_rgba(0,217,255,0.6)] transition-transform duration-500 group-hover:scale-105"
      >
        <defs>
          <linearGradient id={fillGrad} x1="45" y1="30" x2="135" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E6FBFF" stopOpacity="0.42" />
            <stop offset="45%" stopColor="#00D9FF" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#267BFF" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id={strokeGrad} x1="40" y1="25" x2="140" y2="145" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="42%" stopColor="#00D9FF" />
            <stop offset="100%" stopColor="#267BFF" />
          </linearGradient>
          <linearGradient id={discGrad} x1="30" y1="125" x2="150" y2="162" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#267BFF" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#00D9FF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#7045FF" stopOpacity="0.45" />
          </linearGradient>
        </defs>

        {/* Glowing 2-Tier Holographic Pedestal Discs */}
        <ellipse
          cx="90"
          cy="146"
          rx="62"
          ry="13"
          fill="#07142B"
          fillOpacity="0.72"
          stroke={`url(#${discGrad})`}
          strokeWidth="1.8"
        />
        <ellipse
          cx="90"
          cy="141"
          rx="58"
          ry="11"
          fill="#0B1933"
          fillOpacity="0.65"
          stroke="#00D9FF"
          strokeOpacity="0.65"
          strokeWidth="1.4"
        />
        <ellipse
          cx="90"
          cy="133"
          rx="44"
          ry="9"
          fill="#07142B"
          fillOpacity="0.88"
          stroke="#67E8FF"
          strokeOpacity="0.85"
          strokeWidth="1.6"
        />
        <ellipse
          cx="90"
          cy="130"
          rx="36"
          ry="6"
          fill="#00D9FF"
          fillOpacity="0.22"
        />

        {/* Phase-Specific Holographic Artwork */}
        {kind === 'registration' && (
          <g>
            {/* Left Member */}
            <circle
              cx="53"
              cy="63"
              r="11.5"
              fill={`url(#${fillGrad})`}
              stroke={`url(#${strokeGrad})`}
              strokeWidth="2.2"
            />
            <path
              d="M35 103 C 35 88, 43 81, 53 81 C 61 81, 67 86, 69 96"
              fill={`url(#${fillGrad})`}
              stroke={`url(#${strokeGrad})`}
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Right Member */}
            <circle
              cx="127"
              cy="63"
              r="11.5"
              fill={`url(#${fillGrad})`}
              stroke={`url(#${strokeGrad})`}
              strokeWidth="2.2"
            />
            <path
              d="M111 96 C 113 86, 119 81, 127 81 C 137 81, 145 88, 145 103"
              fill={`url(#${fillGrad})`}
              stroke={`url(#${strokeGrad})`}
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Foreground Center Leader */}
            <circle
              cx="90"
              cy="53"
              r="15.5"
              fill="#07142B"
              fillOpacity="0.78"
              stroke={`url(#${strokeGrad})`}
              strokeWidth="2.5"
            />
            <circle
              cx="90"
              cy="53"
              r="15.5"
              fill={`url(#${fillGrad})`}
            />
            <path
              d="M62 119 C 62 93, 74 82, 90 82 C 106 82, 118 93, 118 119 Z"
              fill="#07142B"
              fillOpacity="0.82"
              stroke={`url(#${strokeGrad})`}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M62 119 C 62 93, 74 82, 90 82 C 106 82, 118 93, 118 119 Z"
              fill={`url(#${fillGrad})`}
            />

            {/* Glowing + Add Squad Badge */}
            <circle
              cx="113"
              cy="112"
              r="16.5"
              fill="#07142B"
              stroke="#E6FBFF"
              strokeWidth="2.4"
            />
            <circle
              cx="113"
              cy="112"
              r="16.5"
              fill="#00D9FF"
              fillOpacity="0.22"
            />
            <path
              d="M113 104 V120 M105 112 H121"
              stroke="#E6FBFF"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </g>
        )}

        {kind === 'prelims' && (
          <g>
            {/* Outer Orbital Scan Ring */}
            <ellipse
              cx="90"
              cy="82"
              rx="46"
              ry="16"
              transform="rotate(-18 90 82)"
              stroke="#00D9FF"
              strokeOpacity="0.55"
              strokeWidth="1.6"
              strokeDasharray="4 4"
            />
            {/* Glowing Holographic Globe */}
            <circle
              cx="90"
              cy="80"
              r="34"
              fill={`url(#${fillGrad})`}
              stroke={`url(#${strokeGrad})`}
              strokeWidth="2.4"
            />
            <ellipse
              cx="90"
              cy="80"
              rx="15"
              ry="34"
              stroke="#A5F3FC"
              strokeOpacity="0.8"
              strokeWidth="1.8"
            />
            <path
              d="M57 71 H123 M57 89 H123 M90 46 V114"
              stroke="#A5F3FC"
              strokeOpacity="0.75"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <circle cx="122" cy="56" r="4.5" fill="#E6FBFF" />
          </g>
        )}

        {kind === 'shortlist' && (
          <g>
            {/* Holographic Document */}
            <path
              d="M62 42 H104 L120 58 V118 C 120 121, 118 123, 115 123 H62 C 59 123, 57 121, 57 118 V47 C 57 44, 59 42, 62 42 Z"
              fill={`url(#${fillGrad})`}
              stroke={`url(#${strokeGrad})`}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M104 42 V58 H120"
              stroke="#A5F3FC"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M69 72 H105 M69 86 H100 M69 100 H90"
              stroke="#E6FBFF"
              strokeOpacity="0.85"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Verified Check Badge */}
            <circle
              cx="114"
              cy="108"
              r="16"
              fill="#07142B"
              stroke="#E6FBFF"
              strokeWidth="2.3"
            />
            <circle cx="114" cy="108" r="16" fill="#00D9FF" fillOpacity="0.22" />
            <path
              d="M106 108 L112 114 L122 102"
              stroke="#E6FBFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}

        {kind === 'kickoff' && (
          <g>
            {/* Holographic Terminal / Code Matrix Frame */}
            <rect
              x="50"
              y="46"
              width="80"
              height="68"
              rx="14"
              fill={`url(#${fillGrad})`}
              stroke={`url(#${strokeGrad})`}
              strokeWidth="2.4"
            />
            <path
              d="M50 64 H130"
              stroke="#A5F3FC"
              strokeOpacity="0.7"
              strokeWidth="1.8"
            />
            <circle cx="62" cy="55" r="2.2" fill="#E6FBFF" />
            <circle cx="70" cy="55" r="2.2" fill="#00D9FF" />
            <circle cx="78" cy="55" r="2.2" fill="#267BFF" />
            {/* </> Code Symbol */}
            <path
              d="M76 80 L65 89 L76 98 M104 80 L115 89 L104 98 M95 76 L85 102"
              stroke="#E6FBFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}
      </svg>
    </div>
  );
};
