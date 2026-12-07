import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from 'framer-motion';
import { CountdownTimer } from '@/components/organisms/CountdownSection';
import { DeepSpaceBackdrop } from './components/DeepSpaceBackdrop';
import { ParticleGlobe } from './components/ParticleGlobe';
import { DataWave } from './components/DataWave';
import { HeroContent } from './components/HeroContent';

const FOREGROUND_SPECKS = [
  { x: '11%', y: '24%', size: 'w-1.5 h-1.5', color: 'bg-[#00D9FF]/55', amp: 12, speed: 0.45, phase: 0.2 },
  { x: '88%', y: '22%', size: 'w-1 h-1', color: 'bg-[#A5E9FF]/60', amp: 10, speed: 0.52, phase: 1.5 },
  { x: '16%', y: '68%', size: 'w-1 h-1', color: 'bg-[#087BFF]/65', amp: 14, speed: 0.38, phase: 2.7 },
  { x: '84%', y: '64%', size: 'w-1.5 h-1.5', color: 'bg-[#00D9FF]/45', amp: 11, speed: 0.48, phase: 3.9 },
  { x: '7%', y: '48%', size: 'w-1 h-1', color: 'bg-[#D8F4FF]/50', amp: 9, speed: 0.4, phase: 5.1 },
  { x: '92%', y: '46%', size: 'w-1 h-1', color: 'bg-[#00D9FF]/55', amp: 10, speed: 0.44, phase: 0.9 },
];

export const Hero: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const fgLayerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const stage = heroStageRef.current;
    if (!stage) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(
          [
            '.hero-bg-glow',
            '.hero-planets-layer',
            '.hero-presents',
            '.hero-logo-wrap',
            '.hero-collab-label',
            '.hero-collab-logo',
            '.hero-dept-line',
            '.hero-tagline',
            '.hero-cta-group',
            '.hero-scroll-cue',
          ],
          { opacity: 1, y: 0, scale: 1 }
        );
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // 1. Deep-space nebula lighting & planetary silhouettes fade in
      tl.fromTo('.hero-bg-glow', { opacity: 0 }, { opacity: 1, duration: 1.0 }, 0)
        .fromTo(
          '.hero-planets-layer',
          { opacity: 0, scale: 0.98 },
          { opacity: 1, scale: 1, duration: 1.15 },
          0.12
        )
        // 2. Editorial label & DataXscape 2.0 logo reveal over forming atomic neural structure
        .fromTo('.hero-presents', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6 }, 0.32)
        .fromTo(
          '.hero-logo-wrap',
          { opacity: 0, y: 16, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.9 },
          0.42
        )
        // 3. Hexaware collaboration branding fades in
        .fromTo(
          '.hero-collab-label',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.55 },
          0.6
        )
        .fromTo(
          '.hero-collab-logo',
          { opacity: 0, y: 12, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.6 },
          0.7
        )
        // 4. Department heading staggered lines
        .fromTo(
          '.hero-dept-line',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.55, stagger: 0.12 },
          0.82
        )
        // 5. Tagline, CTA buttons, and scroll indicator
        .fromTo('.hero-tagline', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.55 }, 0.96)
        .fromTo(
          '.hero-cta-group',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.6 },
          1.06
        )
        .fromTo('.hero-scroll-cue', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.55 }, 1.18);

      // Gentle drift for peripheral foreground depth specks
      gsap.utils.toArray<HTMLElement>('.hero-fg-speck').forEach((el, idx) => {
        const spec = FOREGROUND_SPECKS[idx];
        if (!spec) return;
        gsap.to(el, {
          y: -spec.amp,
          x: idx % 2 === 0 ? 6 : -6,
          duration: 4.5 + idx * 0.7,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: spec.phase * 0.3,
        });
      });
    }, stage);

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));

      if (fgLayerRef.current) {
        fgLayerRef.current.style.transform = `translate3d(${(pointerRef.current.x * 12).toFixed(
          1
        )}px, ${(pointerRef.current.y * -8).toFixed(1)}px, 0)`;
      }
    };

    const handlePointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
      if (fgLayerRef.current) {
        fgLayerRef.current.style.transform = 'translate3d(0px, 0px, 0)';
      }
    };

    stage.addEventListener('pointermove', handlePointerMove, { passive: true });
    stage.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      stage.removeEventListener('pointermove', handlePointerMove);
      stage.removeEventListener('pointerleave', handlePointerLeave);
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  return (
    <section
      id="home"
      className="relative flex flex-col items-center text-center z-10 overflow-hidden bg-[#020817]"
    >
      {/* First-Fold Scientific Deep-Space & Atomic Neural Connectivity Stage */}
      <div
        ref={heroStageRef}
        className="relative w-full min-h-screen min-h-[100svh] flex flex-col items-center justify-center pt-24 sm:pt-28 pb-10 sm:pb-14 overflow-hidden"
      >
        {/* Background Layer: Deep-Space Particles, Stars, Planets, Asteroids & Spacecraft */}
        <DeepSpaceBackdrop reducedMotion={prefersReducedMotion} pointerRef={pointerRef} />

        {/* Midground Layer: Atomic Neural Connectivity Structure & Elliptical Orbits */}
        <ParticleGlobe reducedMotion={prefersReducedMotion} pointerRef={pointerRef} />

        {/* Subtle Flowing Data Wave Horizon */}
        <DataWave reducedMotion={prefersReducedMotion} pointerRef={pointerRef} />

        {/* Preserved Central Hero Branding & CTAs */}
        <HeroContent />

        {/* Foreground Depth Layer: Sparse Soft Out-of-Focus Peripheral Particles */}
        <div
          ref={fgLayerRef}
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-0 z-30 transition-transform duration-300 ease-out"
        >
          {FOREGROUND_SPECKS.map((spec, idx) => (
            <span
              key={idx}
              className={`hero-fg-speck absolute rounded-full blur-[0.8px] shadow-[0_0_8px_rgba(0,217,255,0.45)] ${spec.size} ${spec.color}`}
              style={{ left: spec.x, top: spec.y }}
            />
          ))}
        </div>
      </div>

      {/* Preserved Live Vapor Countdown Section */}
      <div className="w-full max-w-full px-3 sm:px-6 pb-8 sm:pb-12 bg-gradient-to-b from-[#020817] to-transparent">
        <CountdownTimer />
      </div>
    </section>
  );
};
