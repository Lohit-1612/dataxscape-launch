import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { DATA_LAUNCH_LAYERS } from './dataLaunchLayers';
import { createCanvasAssets, renderDataLaunchFrame } from './dataLaunchCanvas';

interface DataLaunchOverlayProps {
  activeLayerIdx: number;
  layerLabel: string;
  layerMetric: string;
  progressPct: number;
  totalLayers?: number;
}

const STAGE_STAGES = ['INGEST', 'NORM', 'COMPUTE', 'SYNC'];
const CIPHER_GLYPHS = '0123456789ABCDEF#$%&@*';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

const DecryptText: React.FC<{ text: string; activeKey: number; reduced: boolean }> = ({
  text,
  activeKey,
  reduced,
}) => {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (reduced) {
      setDisplay(text);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 360;

    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const lockedCount = Math.floor(t * text.length);
      let next = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === ' ' || i < lockedCount) {
          next += ch;
        } else {
          next += CIPHER_GLYPHS[(Math.floor(now * 0.06) + i * 7) % CIPHER_GLYPHS.length];
        }
      }
      setDisplay(next);
      if (t < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        setDisplay(text);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [text, activeKey, reduced]);

  return <>{display}</>;
};

export const DataLaunchOverlay: React.FC<DataLaunchOverlayProps> = ({
  activeLayerIdx,
  layerLabel,
  layerMetric,
  progressPct,
  totalLayers = DATA_LAUNCH_LAYERS.length,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const activeLayerRef = useRef(activeLayerIdx);
  const pulseRef = useRef(1.0);
  const [liveSeed, setLiveSeed] = useState(4096);

  useEffect(() => {
    activeLayerRef.current = activeLayerIdx;
    pulseRef.current = 1.0;
  }, [activeLayerIdx]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const id = setInterval(() => {
      setLiveSeed((prev) => prev + Math.floor(127 + Math.random() * 480));
    }, 65);
    return () => clearInterval(id);
  }, [prefersReducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let assets = createCanvasAssets(width, height);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      assets = createCanvasAssets(width, height);
    };
    window.addEventListener('resize', handleResize);

    let tick = 0;
    const render = () => {
      tick += 0.035;
      pulseRef.current = Math.max(0, pulseRef.current * 0.91 - 0.008);
      const layer = Math.max(0, Math.min(DATA_LAUNCH_LAYERS.length - 1, activeLayerRef.current));
      const spec = DATA_LAUNCH_LAYERS[layer];
      const rgb = spec.rgb;

      ctx.fillStyle = spec.canvasFadeRgba;
      ctx.fillRect(0, 0, width, height);

      renderDataLaunchFrame(
        {
          ctx,
          width,
          height,
          cx: width / 2,
          cy: height / 2,
          maxDim: Math.max(width, height),
          tick,
          rgb,
          reduced: prefersReducedMotion,
          pulse: pulseRef.current,
          assets,
        },
        layer
      );

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [prefersReducedMotion]);

  const theme = DATA_LAUNCH_LAYERS[activeLayerIdx] || DATA_LAUNCH_LAYERS[0];
  const simLoss = (0.128 * Math.pow(0.58, activeLayerIdx)).toFixed(5);
  const tensorThroughput = (1.12 + activeLayerIdx * 0.19).toFixed(2);

  return (
    <motion.div
      key="fullpage-data-launch"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.12, filter: 'blur(12px)' }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      style={{ backgroundColor: theme.bgHex }}
      className="fixed inset-0 z-50 w-screen h-screen transition-colors duration-300 flex flex-col justify-between overflow-hidden select-none"
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
      <div
        style={{ background: theme.vignetteCss }}
        className="absolute inset-0 transition-all duration-300 pointer-events-none"
      />

      {/* Top Edge Data Science Telemetry Bar */}
      <div className="relative z-10 w-full px-5 sm:px-10 pt-5 sm:pt-7 flex flex-wrap items-center justify-between gap-3">
        <div className={`inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border text-xs font-mono font-bold tracking-widest uppercase transition-colors duration-300 ${theme.badgeBorder}`}>
          <span className={`w-2 h-2 rounded-full ${theme.dotColor} animate-ping`} />
          <span>DATAXSCAPE 2K27 // NEURAL ENGINE</span>
        </div>

        <div className="hidden sm:flex items-center gap-1.5">
          {Array.from({ length: totalLayers }, (_, i) => {
            const spec = DATA_LAUNCH_LAYERS[i] || theme;
            const isActive = i === activeLayerIdx;
            const isCompleted = i < activeLayerIdx;
            return (
              <span
                key={i}
                style={
                  isActive || isCompleted
                    ? {
                        borderColor: `rgba(${spec.rgb}, ${isActive ? 0.9 : 0.5})`,
                        color: spec.accentHex,
                        backgroundColor: `rgba(${spec.rgb}, ${isActive ? 0.22 : 0.1})`,
                        boxShadow: isActive ? `0 0 14px rgba(${spec.rgb}, 0.55)` : undefined,
                      }
                    : undefined
                }
                className={`px-2 py-1 rounded border text-[10px] font-mono font-bold tracking-wider transition-all duration-200 ${
                  isActive
                    ? 'scale-110 opacity-100'
                    : isCompleted
                    ? 'opacity-85'
                    : 'bg-white/5 border-white/10 text-white/30 opacity-45'
                }`}
              >
                L{pad2(i + 1)}
              </span>
            );
          })}
        </div>
      </div>

      {/* Wide-Screen Side Data Science Micro-Telemetry Panels */}
      <div className="pointer-events-none hidden xl:flex items-center justify-between absolute inset-x-10 top-1/2 -translate-y-1/2 z-10">
        <div className={`w-48 p-3.5 rounded-xl border backdrop-blur-md bg-black/45 ${theme.badgeBorder} space-y-2 text-[10px] font-mono`}>
          <div className="flex items-center justify-between opacity-75">
            <span>PIPELINE TRACE</span>
            <span>{pad2(activeLayerIdx + 1)}/{pad2(totalLayers)}</span>
          </div>
          <div className="space-y-1">
            {STAGE_STAGES.map((st, idx) => (
              <div key={st} className="flex items-center justify-between">
                <span className="text-white/60">{st}</span>
                <span className={theme.accentText}>{idx <= (activeLayerIdx % 4) ? 'OK' : '...'}</span>
              </div>
            ))}
          </div>
          <div className="pt-1 border-t border-white/10 flex justify-between text-white/75 tabular-nums">
            <span>CIPHER</span>
            <span className={theme.accentText}>{theme.cipherState.split(' // ')[0]}</span>
          </div>
          <div className="flex justify-between text-white/75 tabular-nums">
            <span>LOSS</span>
            <span>{simLoss}</span>
          </div>
        </div>

        <div className={`w-48 p-3.5 rounded-xl border backdrop-blur-md bg-black/45 ${theme.badgeBorder} space-y-2 text-[10px] font-mono text-right`}>
          <div className="flex items-center justify-between opacity-75">
            <span>IO RATE</span>
            <span>{tensorThroughput} GB/s</span>
          </div>
          <div className="flex items-end justify-end gap-1 h-7">
            {[0.4, 0.72, 0.55, 0.9, 0.65, 0.85, 0.96, 0.78].map((h, i) => {
              const barPct = Math.min(100, Math.round(h * (45 + ((activeLayerIdx + i) % 6) * 10)));
              return (
                <div
                  key={i}
                  style={{ height: `${barPct}%` }}
                  className={`w-2 rounded-t ${theme.dotColor} opacity-75`}
                />
              );
            })}
          </div>
          <div className="pt-1 border-t border-white/10 flex justify-between text-white/75 tabular-nums">
            <span>TENSORS</span>
            <span>{(4096 + activeLayerIdx * 512).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Center Zoom-In Layer Transition Readout */}
      <div className="relative z-10 flex-1 min-h-[220px] w-full flex items-center justify-center px-4 text-center">
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={activeLayerIdx}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.55 }}
            transition={{ duration: prefersReducedMotion ? 0.14 : 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 flex flex-col items-center justify-center px-4 pointer-events-none"
          >
            <div className="relative px-6 sm:px-12 py-6 sm:py-8">
              {/* Crisp HUD Corner Targeting Brackets */}
              <span className={`hidden sm:block absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 ${theme.badgeBorder.split(' ')[0]}`} />
              <span className={`hidden sm:block absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 ${theme.badgeBorder.split(' ')[0]}`} />
              <span className={`hidden sm:block absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 ${theme.badgeBorder.split(' ')[0]}`} />
              <span className={`hidden sm:block absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 ${theme.badgeBorder.split(' ')[0]}`} />

              <span className={`block text-xs sm:text-sm font-mono font-bold tracking-[0.35em] ${theme.accentText} uppercase mb-3`}>
                LAYER {pad2(activeLayerIdx + 1)} / {pad2(totalLayers)} • {layerMetric}
              </span>
              <h2
                style={{ filter: `drop-shadow(0 0 34px rgba(${theme.rgb}, 0.55))` }}
                className={`text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black font-display tracking-wider uppercase text-transparent bg-clip-text bg-gradient-to-r ${theme.titleGrad}`}
              >
                <DecryptText text={layerLabel} activeKey={activeLayerIdx} reduced={prefersReducedMotion} />
              </h2>
              <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/15 bg-black/45 text-[10px] sm:text-xs font-mono tracking-widest text-white/80">
                <span className={`w-1.5 h-1.5 rounded-full ${theme.dotColor}`} />
                <DecryptText text={theme.cipherState} activeKey={activeLayerIdx} reduced={prefersReducedMotion} />
              </div>
              <div
                style={{ filter: `drop-shadow(0 0 22px rgba(${theme.rgb}, 0.55))` }}
                className={`mt-4 text-4xl sm:text-6xl font-black font-mono ${theme.pctColor} tabular-nums`}
              >
                {progressPct}%
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Edge Rich Data Science Formula & Metric Readouts */}
      <div className="relative z-10 w-full px-5 sm:px-10 pb-6 sm:pb-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] sm:text-xs font-mono">
        <div className={`px-3 py-1.5 rounded-lg border backdrop-blur-md ${theme.badgeBorder} tracking-wider truncate max-w-full`}>
          {theme.formula}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          <span className={`px-2.5 py-1 rounded border bg-black/40 border-white/10 ${theme.hudLine} tabular-nums`}>
            OPS: {liveSeed.toLocaleString()}
          </span>
          {theme.stats.slice(0, 3).map((stat) => (
            <span
              key={stat}
              className="hidden sm:inline-block px-2.5 py-1 rounded border bg-black/40 border-white/10 text-white/75"
            >
              {stat}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
