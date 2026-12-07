import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface LogoShatterOverlayProps {
  logoSrc: string;
  originRect: { left: number; top: number; width: number; height: number } | null;
}

interface Shard {
  // Normalized polygon vertices within source cell [0..1]
  poly: [number, number][];
  // Bounding box in source image pixels
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  // Center of shard in viewport pixels at t=0
  ox: number;
  oy: number;
  // Local offset relative to shard center
  dx: number;
  dy: number;
  // Outward separation & zoom velocity
  vx: number;
  vy: number;
  rotSpeed: number;
  zoomSpeed: number;
  delay: number;
}

export const LogoShatterOverlay: React.FC<LogoShatterOverlayProps> = ({
  logoSrc,
  originRect,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    canvas.width = vw * dpr;
    canvas.height = vh * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const img = new Image();
    img.src = logoSrc;

    let rafId = 0;
    const startTime = performance.now();
    const duration = prefersReducedMotion ? 350 : 950;

    const buildAndAnimate = () => {
      const targetW = originRect?.width || Math.min(vw * 0.86, 672);
      const targetH = originRect?.height || (targetW * (img.naturalHeight || 196)) / (img.naturalWidth || 1024);
      const targetLeft = originRect?.left ?? (vw - targetW) / 2;
      const targetTop = originRect?.top ?? (vh - targetH) / 2;

      const logoCx = targetLeft + targetW / 2;
      const logoCy = targetTop + targetH / 2;

      const cols = 12;
      const rows = 3;
      const cellW = targetW / cols;
      const cellH = targetH / rows;
      const srcCellW = (img.naturalWidth || 1024) / cols;
      const srcCellH = (img.naturalHeight || 196) / rows;

      const shards: Shard[] = [];

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x0 = targetLeft + c * cellW;
          const y0 = targetTop + r * cellH;
          const sx0 = c * srcCellW;
          const sy0 = r * srcCellH;

          // Split each grid cell diagonally into 2 sharp triangular shards (72 interlocking pieces!)
          const triangles: [number, number][][] =
            (r + c) % 2 === 0
              ? [
                  [
                    [0, 0],
                    [cellW, 0],
                    [0, cellH],
                  ],
                  [
                    [cellW, 0],
                    [cellW, cellH],
                    [0, cellH],
                  ],
                ]
              : [
                  [
                    [0, 0],
                    [cellW, 0],
                    [cellW, cellH],
                  ],
                  [
                    [0, 0],
                    [cellW, cellH],
                    [0, cellH],
                  ],
                ];

          for (const tri of triangles) {
            const centroidX = x0 + (tri[0][0] + tri[1][0] + tri[2][0]) / 3;
            const centroidY = y0 + (tri[0][1] + tri[1][1] + tri[2][1]) / 3;

            const rx = centroidX - logoCx;
            const ry = centroidY - logoCy;
            const dist = Math.hypot(rx, ry) || 1;
            const normX = rx / dist;
            const normY = ry / dist;

            // Shards near the center zoom faster directly toward viewer; outer shards explode outward & zoom
            const maxR = Math.hypot(targetW / 2, targetH / 2) || 1;
            const centerFactor = 1 - Math.min(1, dist / maxR);

            shards.push({
              poly: tri,
              sx: sx0,
              sy: sy0,
              sw: srcCellW,
              sh: srcCellH,
              ox: centroidX,
              oy: centroidY,
              dx: x0 - centroidX,
              dy: y0 - centroidY,
              vx: normX * (280 + dist * 1.45) + (Math.random() - 0.5) * 90,
              vy: normY * (240 + dist * 1.7) + (Math.random() - 0.5) * 90,
              rotSpeed: (Math.random() - 0.5) * 1.8,
              zoomSpeed: 2.2 + centerFactor * 3.4 + Math.random() * 0.8,
              delay: (1 - centerFactor) * 0.08,
            });
          }
        }
      }

      const renderFrame = (now: number) => {
        const elapsed = now - startTime;
        const rawT = Math.min(1, elapsed / duration);

        ctx.clearRect(0, 0, vw, vh);

        // Energy flash along fracture seams during the first 30%
        if (!prefersReducedMotion && rawT < 0.35) {
          const flashAlpha = (1 - rawT / 0.35) * 0.55;
          const grad = ctx.createRadialGradient(logoCx, logoCy, 10, logoCx, logoCy, targetW * 0.75);
          grad.addColorStop(0, `rgba(0, 210, 255, ${flashAlpha})`);
          grad.addColorStop(1, 'rgba(0, 210, 255, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, vw, vh);
        }

        for (const s of shards) {
          const localT = Math.max(0, Math.min(1, (rawT - s.delay) / (1 - s.delay)));
          // Smooth exponential acceleration as pieces separate & zoom past camera
          const easeIn = Math.pow(localT, 1.85);
          const curScale = 1 + easeIn * (prefersReducedMotion ? 0.5 : s.zoomSpeed);
          const curX = s.ox + (prefersReducedMotion ? 0 : s.vx * easeIn);
          const curY = s.oy + (prefersReducedMotion ? 0 : s.vy * easeIn);
          const curRot = prefersReducedMotion ? 0 : s.rotSpeed * easeIn;
          const alpha = localT < 0.65 ? 1 : Math.max(0, 1 - (localT - 0.65) / 0.35);

          if (alpha <= 0.01) continue;

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(curX, curY);
          ctx.rotate(curRot);
          ctx.scale(curScale, curScale);

          // Clip exact triangular shard
          ctx.beginPath();
          ctx.moveTo(s.dx + s.poly[0][0], s.dy + s.poly[0][1]);
          ctx.lineTo(s.dx + s.poly[1][0], s.dy + s.poly[1][1]);
          ctx.lineTo(s.dx + s.poly[2][0], s.dy + s.poly[2][1]);
          ctx.closePath();
          ctx.clip();

          ctx.drawImage(
            img,
            s.sx,
            s.sy,
            s.sw,
            s.sh,
            s.dx,
            s.dy,
            cellW + 0.75,
            cellH + 0.75
          );

          // Subtle glowing cyan fracture edge during separation
          if (localT > 0.02 && localT < 0.55) {
            ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - localT / 0.55) * 0.65})`;
            ctx.lineWidth = 1.1 / curScale;
            ctx.stroke();
          }

          ctx.restore();
        }

        if (rawT < 1) {
          rafId = requestAnimationFrame(renderFrame);
        }
      };

      rafId = requestAnimationFrame(renderFrame);
    };

    if (img.complete && img.naturalWidth > 0) {
      buildAndAnimate();
    } else {
      img.onload = buildAndAnimate;
    }

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [logoSrc, originRect, prefersReducedMotion]);

  return (
    <motion.div
      key="logo-shatter-overlay"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-50 w-screen h-screen pointer-events-none overflow-hidden"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </motion.div>
  );
};
