import React, { useId } from 'react';
import { motion } from 'framer-motion';

interface FloatingParticle {
  left: string;
  top: string;
  size: number;
  color: string;
  duration: number;
  delay: number;
}

const STAGE_PARTICLES: FloatingParticle[] = [
  { left: '8%', top: '36%', size: 2.5, color: '#00D9FF', duration: 5.2, delay: 0.2 },
  { left: '14%', top: '64%', size: 3, color: '#FDE047', duration: 4.8, delay: 0.9 },
  { left: '21%', top: '24%', size: 2, color: '#087BFF', duration: 5.6, delay: 1.4 },
  { left: '28%', top: '76%', size: 2.5, color: '#00D9FF', duration: 4.5, delay: 0.5 },
  { left: '36%', top: '18%', size: 2, color: '#FFFFFF', duration: 5.0, delay: 1.1 },
  { left: '44%', top: '12%', size: 2, color: '#00D9FF', duration: 5.8, delay: 0.4 },
  { left: '56%', top: '12%', size: 2, color: '#FACC15', duration: 5.3, delay: 1.2 },
  { left: '64%', top: '19%', size: 2.5, color: '#00D9FF', duration: 4.7, delay: 0.7 },
  { left: '72%', top: '74%', size: 2.5, color: '#7045FF', duration: 5.5, delay: 0.3 },
  { left: '79%', top: '26%', size: 2, color: '#087BFF', duration: 4.9, delay: 1.6 },
  { left: '86%', top: '62%', size: 3, color: '#FDE047', duration: 5.1, delay: 0.8 },
  { left: '92%', top: '34%', size: 2.5, color: '#00D9FF', duration: 5.7, delay: 1.5 },
];

const BOKEH_ORBS = [
  { left: '18%', top: '38%', size: 180, color: 'rgba(8, 123, 255, 0.14)' },
  { left: '78%', top: '34%', size: 200, color: 'rgba(112, 69, 255, 0.14)' },
  { left: '50%', top: '28%', size: 280, color: 'rgba(0, 217, 255, 0.12)' },
];

interface PrizeBackdropEffectsProps {
  prefersReducedMotion: boolean;
}

/**
 * Renders the midnight-navy cosmic ambience, soft blue bokeh, flowing curved
 * light trails from both sides, and lightweight floating star particles.
 */
export const PrizeBackdropEffects: React.FC<PrizeBackdropEffectsProps> = ({
  prefersReducedMotion,
}) => {
  const uid = useId().replace(/:/g, '');

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Deep midnight cosmic ambient wash (#050B1D, #087BFF, #7045FF) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(78% 60% at 50% 56%, rgba(8, 123, 255, 0.16) 0%, rgba(112, 69, 255, 0.09) 42%, rgba(5, 11, 29, 0) 76%)',
        }}
      />

      {/* Soft blue & violet atmospheric bokeh */}
      {BOKEH_ORBS.map((orb, idx) => (
        <div
          key={idx}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-[70px]"
          style={{
            left: orb.left,
            top: orb.top,
            width: orb.size,
            height: orb.size,
            backgroundColor: orb.color,
          }}
        />
      ))}

      {/* Flowing curved cyan, electric-blue & violet light trails from both sides */}
      <svg
        viewBox="0 0 1600 560"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full opacity-95"
      >
        <defs>
          <linearGradient id={`${uid}-wave-l1`} x1="0%" y1="30%" x2="100%" y2="75%">
            <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#087BFF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#7045FF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-wave-r1`} x1="100%" y1="30%" x2="0%" y2="75%">
            <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#087BFF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#7045FF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-wave-fill-l`} x1="0%" y1="40%" x2="100%" y2="85%">
            <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#087BFF" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#7045FF" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id={`${uid}-wave-fill-r`} x1="100%" y1="40%" x2="0%" y2="85%">
            <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#087BFF" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#7045FF" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Left sweeping translucent ribbon */}
        <path
          d="M -40 210 C 125 225, 250 310, 440 370 L 440 465 C 245 430, 115 365, -40 390 Z"
          fill={`url(#${uid}-wave-fill-l)`}
        />
        <path
          d="M -40 210 C 125 225, 250 310, 440 370"
          stroke={`url(#${uid}-wave-l1)`}
          strokeWidth="2.6"
          fill="none"
        />
        <path
          d="M -40 315 C 120 295, 240 365, 420 420"
          stroke="#7045FF"
          strokeOpacity="0.55"
          strokeWidth="1.8"
          fill="none"
        />

        {/* Right sweeping translucent ribbon */}
        <path
          d="M 1640 210 C 1475 225, 1350 310, 1160 370 L 1160 465 C 1355 430, 1485 365, 1640 390 Z"
          fill={`url(#${uid}-wave-fill-r)`}
        />
        <path
          d="M 1640 210 C 1475 225, 1350 310, 1160 370"
          stroke={`url(#${uid}-wave-r1)`}
          strokeWidth="2.6"
          fill="none"
        />
        <path
          d="M 1640 315 C 1480 295, 1360 365, 1180 420"
          stroke="#7045FF"
          strokeOpacity="0.55"
          strokeWidth="1.8"
          fill="none"
        />
      </svg>

      {/* Lightweight moving background star particles */}
      {STAGE_PARTICLES.map((particle, idx) => (
        <motion.span
          key={idx}
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  y: [0, -14, 0],
                  opacity: [0.25, 0.9, 0.25],
                  scale: [0.9, 1.15, 0.9],
                }
          }
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute rounded-full"
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
            backgroundColor: particle.color,
            boxShadow: `0 0 ${particle.size * 3.5}px ${particle.color}`,
          }}
        />
      ))}
    </div>
  );
};
