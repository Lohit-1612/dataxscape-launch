import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface LogoShatterOverlayProps {
  logoSrc: string;
  originRect: { left: number; top: number; width: number; height: number } | null;
}

interface Shard {
  poly: [number, number][];
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  ox: number;
  oy: number;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
  rotSpeed: number;
  zoomSpeed: number;
  delay: number;
  isCyanAccent: boolean;
}

interface FractureSpark {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  color: string;
  label?: string;
}

const HEX_CODES = ['0x7F', 'Δz', '0xA4', 'σ=1', 'λ*', '0x2K'];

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

          const triangles: [number, number][][] =
            (r + c) % 2 === 0
              ? [
                  [[0, 0], [cellW, 0], [0, cellH]],
                  [[cellW, 0], [cellW, cellH], [0, cellH]],
                ]
              : [
                  [[0, 0], [cellW, 0], [cellW, cellH]],
                  [[0, 0], [cellW, cellH], [0, cellH]],
                ];

          for (const tri of triangles) {
            const centroidX = x0 + (tri[0][0] + tri[1][0] + tri[2][0]) / 3;
            const centroidY = y0 + (tri[0][1] + tri[1][1] + tri[2][1]) / 3;

            const rx = centroidX - logoCx;
            const ry = centroidY - logoCy;
            const dist = Math.hypot(rx, ry) || 1;
            const normX = rx / dist;
            const normY = ry / dist;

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
              vx: normX * (290 + dist * 1.55) + (Math.random() - 0.5) * 95,
              vy: normY * (245 + dist * 1.75) + (Math.random() - 0.5) * 95,
              rotSpeed: (Math.random() - 0.5) * 1.9,
              zoomSpeed: 2.2 + centerFactor * 3.5 + Math.random() * 0.9,
              delay: (1 - centerFactor) * 0.08,
              isCyanAccent: c >= 3 && c <= 5,
            });
          }
        }
      }

      const sparks: FractureSpark[] = Array.from({ length: prefersReducedMotion ? 16 : 64 }, (_, idx) => ({
        angle: (idx / 64) * Math.PI * 2 + (Math.random() - 0.5) * 0.16,
        radius: 18 + Math.random() * (targetW * 0.36),
        speed: 240 + Math.random() * 520,
        size: 1.4 + Math.random() * 2.4,
        color: idx % 5 === 0 ? '248, 113, 113' : idx % 2 === 0 ? '0, 210, 255' : '186, 230, 253',
        label: idx % 9 === 0 ? HEX_CODES[idx % HEX_CODES.length] : undefined,
      }));

      const renderFrame = (now: number) => {
        const elapsed = now - startTime;
        const rawT = Math.min(1, elapsed / duration);

        ctx.clearRect(0, 0, vw, vh);

        // Smooth dark space backdrop fade-in so background dims under exploding shards
        const bgDim = Math.min(0.82, rawT * 1.25);
        ctx.fillStyle = `rgba(2, 6, 23, ${bgDim.toFixed(3)})`;
        ctx.fillRect(0, 0, vw, vh);

        if (!prefersReducedMotion) {
          // Energy flash & dual shockwave rings during fracture ignition
          if (rawT < 0.45) {
            const flashAlpha = (1 - rawT / 0.45) * 0.6;
            const grad = ctx.createRadialGradient(logoCx, logoCy, 10, logoCx, logoCy, targetW * 0.8);
            grad.addColorStop(0, `rgba(0, 210, 255, ${flashAlpha})`);
            grad.addColorStop(0.5, `rgba(56, 189, 248, ${flashAlpha * 0.35})`);
            grad.addColorStop(1, 'rgba(0, 210, 255, 0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, vw, vh);
          }

          // Expanding dual calibration fracture rings + diagonal energy rays
          for (let ring = 0; ring < 2; ring++) {
            const rt = Math.max(0, rawT - ring * 0.08);
            if (rt > 0 && rt < 0.9) {
              const radius = 36 + rt * Math.max(vw, vh) * 0.56;
              const ringAlpha = (1 - rt / 0.9) * 0.45;
              ctx.strokeStyle = ring === 0 ? `rgba(0, 210, 255, ${ringAlpha})` : `rgba(125, 211, 252, ${ringAlpha * 0.7})`;
              ctx.lineWidth = ring === 0 ? 1.8 : 1;
              ctx.beginPath();
              ctx.arc(logoCx, logoCy, radius, 0, Math.PI * 2);
              ctx.stroke();
            }
          }

          // Micro sparks and hex fragments radiating along fracture vectors
          const sparkEase = 1 - Math.pow(1 - rawT, 2.2);
          ctx.font = '10px "JetBrains Mono", monospace';
          for (const sp of sparks) {
            const d = sp.radius + sp.speed * sparkEase;
            const sx = logoCx + Math.cos(sp.angle) * d;
            const sy = logoCy + Math.sin(sp.angle) * d * 0.68;
            const tail = Math.max(12, d - 28 * (1 - rawT));
            const tx = logoCx + Math.cos(sp.angle) * tail;
            const ty = logoCy + Math.sin(sp.angle) * tail * 0.68;
            const spAlpha = rawT < 0.7 ? 0.8 : Math.max(0, (1 - rawT) / 0.3) * 0.8;

            ctx.strokeStyle = `rgba(${sp.color}, ${spAlpha.toFixed(3)})`;
            ctx.lineWidth = sp.size;
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(sx, sy);
            ctx.stroke();

            if (sp.label && rawT < 0.75) {
              ctx.fillStyle = `rgba(${sp.color}, ${(spAlpha * 0.75).toFixed(3)})`;
              ctx.fillText(sp.label, sx + 5, sy + 3);
            }
          }
        }

        // Triangular shards separating and zooming toward the camera
        for (const s of shards) {
          const localT = Math.max(0, Math.min(1, (rawT - s.delay) / (1 - s.delay)));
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

          if (localT > 0.02 && localT < 0.6) {
            ctx.strokeStyle = s.isCyanAccent
              ? `rgba(224, 242, 254, ${(1 - localT / 0.6) * 0.85})`
              : `rgba(56, 189, 248, ${(1 - localT / 0.6) * 0.7})`;
            ctx.lineWidth = 1.25 / curScale;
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
