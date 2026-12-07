import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface LogoParticleRevealOverlayProps {
  logoSrc: string;
  /** Total duration in ms before the countdown appears (reveal + dissolve). */
  durationMs?: number;
}

interface LogoParticle {
  x0: number;
  y0: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  delay: number;
  phase: number;
  driftSeed: number;
}

interface AmbientSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  hue: string;
}

const DEFAULT_DURATION_MS = 2850;
const REVEAL_FRACTION = 0.44; // ~1250ms crisp reveal/zoom before particle dissolve

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function sampleLogoParticles(
  img: HTMLImageElement,
  vw: number,
  vh: number,
  targetScale: number
): { particles: LogoParticle[]; drawW: number; drawH: number } {
  const maxW = Math.min(vw * 0.76, 720);
  const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
  const drawW = Math.max(220, Math.round(maxW * targetScale));
  const drawH = Math.max(60, Math.round(drawW * aspect));

  const offscreen = document.createElement('canvas');
  offscreen.width = drawW;
  offscreen.height = drawH;
  const octx = offscreen.getContext('2d', { willReadFrequently: true });
  if (!octx) return { particles: [], drawW, drawH };

  octx.clearRect(0, 0, drawW, drawH);
  octx.drawImage(img, 0, 0, drawW, drawH);

  const imgData = octx.getImageData(0, 0, drawW, drawH).data;

  // Target ~2,600–3,400 particles regardless of viewport size
  let step = Math.max(3, Math.round(Math.sqrt((drawW * drawH) / 3600)));
  if (step > 8) step = 8;

  const originX = vw / 2 - drawW / 2;
  const originY = vh / 2 - drawH / 2;
  const particles: LogoParticle[] = [];

  for (let py = 0; py < drawH; py += step) {
    for (let px = 0; px < drawW; px += step) {
      const idx = (py * drawW + px) * 4;
      const a = imgData[idx + 3];
      if (a < 36) continue;

      const r = imgData[idx];
      const g = imgData[idx + 1];
      const b = imgData[idx + 2];
      // Skip near-black interior pixels so only glowing cyan/blue/white geometry becomes sparks
      if (r < 20 && g < 28 && b < 45) continue;

      // Boost dark-blue shading slightly so particles pop brightly during dispersion
      const br = Math.min(255, Math.round(r * 1.15 + 12));
      const bg = Math.min(255, Math.round(g * 1.18 + 38));
      const bb = Math.min(255, Math.round(b * 1.2 + 52));

      const x0 = originX + px;
      const y0 = originY + py;

      // Radial + upward vapor sweep relative to logo center
      const dx = x0 - vw / 2;
      const dy = y0 - vh / 2;
      const dist = Math.hypot(dx, dy) + 1;
      const nx = dx / dist;
      const ny = dy / dist;

      // Stagger release smoothly from outer glowing edges / left-to-right wave
      const normX = px / Math.max(1, drawW);
      const jitter = ((Math.sin(px * 12.9898 + py * 78.233) * 43758.5453) % 1 + 1) % 1;
      const delay = clamp01(normX * 0.24 + jitter * 0.14);

      const radialSpeed = 55 + jitter * 195;
      const vx = nx * radialSpeed + (Math.random() - 0.35) * 90;
      const vy = ny * radialSpeed * 0.72 - (45 + jitter * 145);

      particles.push({
        x0,
        y0,
        vx,
        vy,
        size: 1.4 + jitter * 2.1,
        color: `${br}, ${bg}, ${bb}`,
        alpha: Math.min(1, (a / 255) * 0.95),
        delay,
        phase: jitter * Math.PI * 2,
        driftSeed: jitter * 2 - 1,
      });
    }
  }

  return { particles, drawW, drawH };
}

export const LogoParticleRevealOverlay: React.FC<LogoParticleRevealOverlayProps> = ({
  logoSrc,
  durationMs = DEFAULT_DURATION_MS,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let isCancelled = false;
    const effectiveDuration = prefersReducedMotion ? 650 : durationMs;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const vw0 = window.innerWidth;
    const vh0 = window.innerHeight;
    const ambient: AmbientSpark[] = Array.from({ length: prefersReducedMotion ? 24 : 70 }, () => ({
      x: Math.random() * vw0,
      y: Math.random() * vh0,
      vx: (Math.random() - 0.5) * 28,
      vy: -(12 + Math.random() * 28),
      r: 0.8 + Math.random() * 1.8,
      alpha: 0.12 + Math.random() * 0.35,
      hue: Math.random() > 0.35 ? '56, 189, 248' : '0, 210, 255',
    }));

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = logoSrc;

    const endScale = 1.05;
    let particles: LogoParticle[] = [];
    let sampled = false;

    const ensureSampled = () => {
      if (sampled || !img.complete || img.naturalWidth === 0) return;
      sampled = true;
      const result = sampleLogoParticles(img, window.innerWidth, window.innerHeight, endScale);
      particles = result.particles;
    };

    if (img.complete) ensureSampled();
    img.onload = ensureSampled;

    const startTime = performance.now();

    const drawFrame = (now: number) => {
      if (isCancelled) return;
      ensureSampled();

      const elapsed = now - startTime;
      const progress = clamp01(elapsed / effectiveDuration);
      const dtSec = 1 / 60;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const cx = vw / 2;
      const cy = vh / 2;

      ctx.clearRect(0, 0, vw, vh);

      // Keep deep space backdrop opaque while active; Framer Motion exit crossfades directly onto CountdownTimer
      ctx.save();
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, vw, vh);

      const haloIntensity =
        progress < REVEAL_FRACTION
          ? easeOutCubic(clamp01(progress / 0.22))
          : 1 - clamp01((progress - REVEAL_FRACTION) / (1 - REVEAL_FRACTION)) * 0.72;

      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(vw, vh) * 0.46);
      glow.addColorStop(0, `rgba(0, 210, 255, ${(0.24 * haloIntensity).toFixed(3)})`);
      glow.addColorStop(0.45, `rgba(56, 189, 248, ${(0.1 * haloIntensity).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, vw, vh);

      // Ambient drifting particles behind the 2K27 showcase
      for (const s of ambient) {
        s.x = (s.x + s.vx * dtSec + vw) % vw;
        s.y = (s.y + s.vy * dtSec + vh) % vh;
        ctx.fillStyle = `rgba(${s.hue}, ${(s.alpha * haloIntensity).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (prefersReducedMotion) {
        if (img.complete && img.naturalWidth > 0) {
          const maxW = Math.min(vw * 0.76, 720);
          const drawW = maxW;
          const drawH = drawW * (img.naturalHeight / img.naturalWidth);
          const alpha =
            progress < 0.2 ? progress / 0.2 : progress > 0.7 ? 1 - (progress - 0.7) / 0.3 : 1;
          ctx.globalAlpha = clamp01(alpha);
          ctx.drawImage(img, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
        }
        ctx.restore();
        if (progress < 1) rafId = requestAnimationFrame(drawFrame);
        return;
      }

      // Phase A (0 -> REVEAL_FRACTION): 2K27 logo zooms/materializes crisply into center stage
      if (progress < REVEAL_FRACTION) {
        const phaseT = progress / REVEAL_FRACTION;
        const enterT = easeOutCubic(clamp01(phaseT / 0.35));
        const scale = 0.84 + enterT * 0.16 + Math.max(0, phaseT - 0.35) * (0.05 / 0.65);
        const logoAlpha = clamp01(phaseT / 0.18);

        // Energy shockwave ring on lock-in
        if (phaseT > 0.12 && phaseT < 0.82) {
          const ringT = (phaseT - 0.12) / 0.7;
          const radius = 80 + ringT * Math.min(vw, vh) * 0.38;
          ctx.strokeStyle = `rgba(0, 210, 255, ${(0.38 * (1 - ringT)).toFixed(3)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (img.complete && img.naturalWidth > 0) {
          const maxW = Math.min(vw * 0.76, 720);
          const drawW = maxW * scale;
          const drawH = drawW * (img.naturalHeight / img.naturalWidth);

          ctx.save();
          ctx.globalAlpha = logoAlpha;
          ctx.shadowColor = 'rgba(0, 210, 255, 0.45)';
          ctx.shadowBlur = 24 + Math.sin(phaseT * Math.PI) * 14;
          ctx.drawImage(img, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
          ctx.restore();
        }
      } else {
        // Phase B (REVEAL_FRACTION -> 1.0): 2K27 logo disintegrates smoothly into luminous particles
        const dissolveRaw = clamp01((progress - REVEAL_FRACTION) / (1 - REVEAL_FRACTION));

        // Rapid progressive wipe / fade of the raster logo as particle field takes over seamlessly
        if (dissolveRaw < 0.28 && img.complete && img.naturalWidth > 0) {
          const fadeT = clamp01(dissolveRaw / 0.28);
          const wipeW = Math.min(vw * 0.76, 720) * endScale;
          const wipeH = wipeW * (img.naturalHeight / img.naturalWidth);
          const ox = cx - wipeW / 2;
          const oy = cy - wipeH / 2;

          ctx.save();
          // Reveal un-dissolved right portion briefly while left edge turns to particles
          const clipStart = ox + wipeW * (fadeT * 0.85);
          ctx.beginPath();
          ctx.rect(clipStart, oy - 20, Math.max(0, ox + wipeW - clipStart + 20), wipeH + 40);
          ctx.clip();
          ctx.globalAlpha = (1 - easeInOutQuad(fadeT)) * 0.96;
          ctx.shadowColor = 'rgba(0, 210, 255, 0.45)';
          ctx.shadowBlur = 22;
          ctx.drawImage(img, ox, oy, wipeW, wipeH);
          ctx.restore();
        }

        // Draw expanding/swirling particles across the viewport with additive glow
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const localT = clamp01((dissolveRaw - p.delay) / Math.max(0.15, 1 - p.delay));
          if (localT <= 0 && dissolveRaw < p.delay * 0.5) continue;

          // Fade in right as sweep reaches pixel, then drift outward into cosmic particles
          const appear = p.delay === 0 ? 1 : clamp01((dissolveRaw - p.delay * 0.65) / 0.08);
          const moveT = easeOutCubic(localT);
          const swirlX = Math.sin(localT * 6.2 + p.phase) * (24 * localT) * p.driftSeed;
          const swirlY = Math.cos(localT * 5.0 + p.phase) * (14 * localT);

          const px = p.x0 + p.vx * moveT * 1.45 + swirlX;
          const py = p.y0 + p.vy * moveT * 1.45 + swirlY;

          // Fade gracefully toward tail end so countdown digits can condense smoothly from mist
          const tailFade = localT < 0.68 ? 1 : 1 - (localT - 0.68) / 0.32;
          const alpha = p.alpha * appear * tailFade;
          if (alpha <= 0.01) continue;

          const pr = p.size * (1 + localT * 0.55) * (1 - localT * 0.35);

          ctx.fillStyle = `rgba(${p.color}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      ctx.restore();

      if (progress < 1) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      isCancelled = true;
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafId);
    };
  }, [logoSrc, durationMs, prefersReducedMotion]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.15 : 0.3 }}
      className="fixed inset-0 z-50 pointer-events-none select-none overflow-hidden"
      aria-live="polite"
      aria-label="Revealing DataXscape 2K27"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </motion.div>
  );
};
