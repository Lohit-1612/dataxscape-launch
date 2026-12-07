import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

interface DataLaunchOverlayProps {
  activeLayerIdx: number;
  layerLabel: string;
  layerMetric: string;
  progressPct: number;
}

const STREAM_LABELS = [
  '0x7F [TENSOR_SYNC]',
  'λ = 0.00142 • LOSS ↓',
  'VECTOR_DIM: [1024]',
  'CLUSTER_01 :: READY',
];

const LAYER_THEMES = [
  {
    bgClass: 'bg-[#020617]',
    vignette: 'bg-[radial-gradient(circle_at_center,rgba(0,210,255,0.12)_0%,rgba(2,6,23,0.84)_78%)]',
    accentText: 'text-cyan-400',
    titleGrad: 'from-white via-cyan-200 to-sky-400',
    pctColor: 'text-cyan-300',
    badgeBorder: 'border-cyan-400/40 text-cyan-300 bg-[#04182b]/90',
    dotColor: 'bg-cyan-400',
    hudLine: 'text-cyan-300/80',
    formula: 'P(X|θ) = ∏ softmax(W·xᵢ + b)  |  BATCH: 4096  |  THROUGHPUT: 1.48 GB/s',
    stats: ['RECORDS: 1,248,096', 'SHARDS: 64/64', 'SCHEMA: VALID', 'NOISE: 0.02%'],
  },
  {
    bgClass: 'bg-[#07051a]',
    vignette: 'bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.16)_0%,rgba(7,5,26,0.84)_78%)]',
    accentText: 'text-violet-400',
    titleGrad: 'from-white via-violet-200 to-fuchsia-400',
    pctColor: 'text-violet-300',
    badgeBorder: 'border-violet-400/45 text-violet-300 bg-[#120b2e]/90',
    dotColor: 'bg-violet-400',
    hudLine: 'text-violet-300/80',
    formula: 'PCA(X) → ℝ²⁵⁶  |  EIGENVECTORS: λ₁=4.82, λ₂=3.19  |  COSINE_SIM: 0.994',
    stats: ['DIMS: 256-D', 'VARIANCE: 99.1%', 'NORM: L2_UNIT', 'TOKENS: 524,288'],
  },
  {
    bgClass: 'bg-[#021216]',
    vignette: 'bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.15)_0%,rgba(2,18,22,0.84)_78%)]',
    accentText: 'text-emerald-400',
    titleGrad: 'from-white via-emerald-200 to-teal-400',
    pctColor: 'text-emerald-300',
    badgeBorder: 'border-emerald-400/45 text-emerald-300 bg-[#042124]/90',
    dotColor: 'bg-emerald-400',
    hudLine: 'text-emerald-300/80',
    formula: 'Attention(Q,K,V) = softmax(QKᵀ / √dₖ)V  |  ∇θ L(θ) → 0.00041',
    stats: ['HEADS: 16x', 'AUC-ROC: 0.997', 'LOSS: 0.0084', 'WEIGHTS: 7.2B'],
  },
  {
    bgClass: 'bg-[#0b0a18]',
    vignette: 'bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.16)_0%,rgba(11,10,24,0.84)_78%)]',
    accentText: 'text-amber-400',
    titleGrad: 'from-white via-amber-200 to-cyan-300',
    pctColor: 'text-amber-300',
    badgeBorder: 'border-amber-400/45 text-amber-300 bg-[#1c1608]/90',
    dotColor: 'bg-amber-400',
    hudLine: 'text-amber-300/80',
    formula: 'R² = 0.9994  |  F1_SCORE = 0.996  |  CONVERGENCE = 100.00%  |  CLOCK_SYNC: LOCKED',
    stats: ['ACCURACY: 99.94%', 'LATENCY: 0.3ms', 'EPOCH: FINAL', 'STATUS: LOCKED'],
  },
];

const DATA_SCIENCE_SNIPPETS = [
  '0.9841',
  '[0.42, 0.89]',
  'λ=0.0014',
  'σ(z)=0.94',
  'R²=0.997',
  '∇θ=0.002',
  '1024-D',
  '0xA4F2',
  'p<0.001',
  'μ=0.004',
  'AUC:0.99',
  'RMSE:0.01',
  'W[64,256]',
  'KL:0.003',
  '01101001',
  'F1:0.994',
];

export const DataLaunchOverlay: React.FC<DataLaunchOverlayProps> = ({
  activeLayerIdx,
  layerLabel,
  layerMetric,
  progressPct,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const activeLayerRef = useRef(activeLayerIdx);
  const [liveSeed, setLiveSeed] = useState(4096);

  useEffect(() => {
    activeLayerRef.current = activeLayerIdx;
  }, [activeLayerIdx]);

  // Rapidly incrementing numeric telemetry ticker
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

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initLayerAssets();
    };
    window.addEventListener('resize', handleResize);

    // Dense ambient numeric & data-science matrix columns (present across all layers)
    let numericRain: {
      x: number;
      y: number;
      speed: number;
      text: string;
      isHighlight: boolean;
    }[] = [];

    // Floating mathematical/tensor coordinates zooming in Z-depth
    let floatingMetrics: {
      angle: number;
      dist: number;
      z: number;
      speed: number;
      label: string;
    }[] = [];

    // Layer 1: 3D Vector Constellation Nodes with vector labels
    let clusterNodes: { angle: number; radius: number; z: number; size: number; vec: string }[] = [];

    // Layer 2: Neural Synapse Mesh with activation weights
    let neuralPts: { x: number; y: number; vx: number; vy: number; weight: string }[] = [];

    // Layer 3: Starburst Warp Streaks + Numeric HUD tags
    let warpStars: { angle: number; dist: number; z: number; speed: number; tag?: string }[] = [];

    function randomTensorText() {
      const r = Math.random();
      if (r < 0.35) return (Math.random() * 1).toFixed(4);
      if (r < 0.6) return Math.random().toString(2).slice(2, 10).padEnd(8, '0');
      if (r < 0.8) return `0x${Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0')}`;
      return DATA_SCIENCE_SNIPPETS[Math.floor(Math.random() * DATA_SCIENCE_SNIPPETS.length)];
    }

    function initLayerAssets() {
      const cols = Math.max(26, Math.floor(width / 54));
      numericRain = Array.from({ length: cols * 2 }, (_, i) => ({
        x: ((i % cols) + 0.5) * (width / cols) + (Math.random() - 0.5) * 14,
        y: Math.random() * height,
        speed: 2.2 + Math.random() * 3.8,
        text: randomTensorText(),
        isHighlight: Math.random() < 0.22,
      }));

      floatingMetrics = Array.from({ length: 28 }, (_, i) => ({
        angle: (i / 28) * Math.PI * 2 + Math.random() * 0.2,
        dist: 0.24 + Math.random() * 0.55,
        z: 0.15 + Math.random() * 1.6,
        speed: 0.011 + Math.random() * 0.014,
        label: DATA_SCIENCE_SNIPPETS[i % DATA_SCIENCE_SNIPPETS.length],
      }));

      clusterNodes = Array.from({ length: 48 }, () => ({
        angle: Math.random() * Math.PI * 2,
        radius: 0.12 + Math.random() * 0.44,
        z: 0.2 + Math.random() * 1.8,
        size: 2.5 + Math.random() * 3.5,
        vec: `[${(Math.random() * 2 - 1).toFixed(2)}, ${(Math.random() * 2 - 1).toFixed(2)}]`,
      }));

      neuralPts = Array.from({ length: 38 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        weight: `w=${(Math.random() * 0.99).toFixed(2)}`,
      }));

      warpStars = Array.from({ length: 140 }, (_, i) => ({
        angle: Math.random() * Math.PI * 2,
        dist: 0.06 + Math.random() * 0.85,
        z: Math.random(),
        speed: 0.018 + Math.random() * 0.025,
        tag: i % 10 === 0 ? DATA_SCIENCE_SNIPPETS[i % DATA_SCIENCE_SNIPPETS.length] : undefined,
      }));
    }

    initLayerAssets();

    const LAYER_RGB = [
      '0, 210, 255',     // Layer 0: Cyan
      '167, 139, 250',   // Layer 1: Violet
      '52, 211, 153',    // Layer 2: Emerald
      '251, 191, 36',    // Layer 3: Amber/Gold
    ];

    let tick = 0;
    const render = () => {
      tick += 0.035;
      const layer = activeLayerRef.current;
      const rgb = LAYER_RGB[layer] || LAYER_RGB[0];
      const cx = width / 2;
      const cy = height / 2;
      const maxDim = Math.max(width, height);

      ctx.fillStyle = 'rgba(2, 6, 23, 0.34)';
      ctx.fillRect(0, 0, width, height);

      // ------------------------------------------------------------------
      // 0. UNIVERSAL DATA SCIENCE NUMBER MATRIX & COORDINATE GRID (ALL LAYERS)
      // ------------------------------------------------------------------
      ctx.font = '11px "JetBrains Mono", monospace';
      for (const item of numericRain) {
        if (!prefersReducedMotion) {
          item.y += item.speed;
          if (item.y > height + 24) {
            item.y = -20;
            item.text = randomTensorText();
          }
          if (Math.random() < 0.02) {
            item.text = randomTensorText();
          }
        }
        ctx.fillStyle = item.isHighlight
          ? `rgba(${rgb}, 0.42)`
          : `rgba(${rgb}, 0.16)`;
        ctx.fillText(item.text, item.x, item.y);
      }

      // Zooming 3D Data Science formula/tensor annotations
      for (const fm of floatingMetrics) {
        if (!prefersReducedMotion) {
          fm.z -= fm.speed;
          if (fm.z <= 0.12) {
            fm.z = 1.7;
            fm.label = DATA_SCIENCE_SNIPPETS[Math.floor(Math.random() * DATA_SCIENCE_SNIPPETS.length)];
          }
        }
        const scale = 1 / fm.z;
        const x = cx + Math.cos(fm.angle) * fm.dist * maxDim * 0.32 * scale;
        const y = cy + Math.sin(fm.angle) * fm.dist * maxDim * 0.32 * scale;
        if (x < -80 || x > width + 80 || y < -40 || y > height + 40) continue;

        const alpha = Math.max(0, Math.min(0.55, (1.7 - fm.z) * 0.45));
        const fontSize = Math.max(9, Math.min(18, Math.round(10 * scale)));
        ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
        ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
        ctx.fillText(fm.label, x, y);
      }

      // Fine perimeter measurement ruler ticks + numeric degrees
      ctx.strokeStyle = `rgba(${rgb}, 0.18)`;
      ctx.fillStyle = `rgba(${rgb}, 0.28)`;
      ctx.font = '9px "JetBrains Mono", monospace';
      ctx.lineWidth = 1;
      for (let x = 60; x < width - 60; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, height - 18);
        ctx.lineTo(x, height - 10);
        ctx.stroke();
        ctx.fillText(String(x).padStart(4, '0'), x - 11, height - 22);
      }

      // ------------------------------------------------------------------
      // LAYER-SPECIFIC HERO BACKGROUND ANIMATIONS
      // ------------------------------------------------------------------
      if (layer === 0) {
        // LAYER 01: DATA INGESTION — 3D Perspective Grid + Radar Calibration + Wave
        ctx.strokeStyle = 'rgba(0, 210, 255, 0.18)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * 30, cy + Math.sin(ang) * 30);
          ctx.lineTo(cx + Math.cos(ang) * maxDim, cy + Math.sin(ang) * maxDim);
          ctx.stroke();
        }
        for (let r = 0; r < 5; r++) {
          const z = ((r * 0.22 + (prefersReducedMotion ? 0 : tick * 0.18)) % 1) + 0.05;
          const size = maxDim * 0.45 * z;
          ctx.strokeStyle = `rgba(0, 210, 255, ${0.42 * (1 - z)})`;
          ctx.strokeRect(cx - size, cy - size * 0.62, size * 2, size * 1.24);
        }
        // Live ingestion waveform at bottom third
        ctx.beginPath();
        for (let x = 0; x <= width; x += 18) {
          const wy = cy + height * 0.28 + Math.sin(x * 0.015 + tick * 3) * 18 * Math.cos(x * 0.005);
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      } else if (layer === 1) {
        // LAYER 02: FEATURE PIPELINE — Rotating Vector Hex Lattice + Coordinate Scatter Plot
        for (let ring = 1; ring <= 4; ring++) {
          const rBase = Math.min(width, height) * 0.13 * ring * (1 + 0.05 * Math.sin(tick * 2 + ring));
          const rot = tick * (ring % 2 === 0 ? 0.35 : -0.35);
          ctx.beginPath();
          for (let v = 0; v <= 6; v++) {
            const a = rot + (v / 6) * Math.PI * 2;
            const px = cx + Math.cos(a) * rBase;
            const py = cy + Math.sin(a) * rBase;
            if (v === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = `rgba(167, 139, 250, ${0.52 - ring * 0.08})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        // Crosshair axes with eigen-markers
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.22)';
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(width, cy);
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, height);
        ctx.stroke();

        // 3D Vector embedding points + numeric coordinates
        ctx.font = '10px "JetBrains Mono", monospace';
        for (let idx = 0; idx < clusterNodes.length; idx++) {
          const node = clusterNodes[idx];
          if (!prefersReducedMotion) {
            node.z -= 0.015;
            node.angle += 0.004;
            if (node.z <= 0.12) node.z = 1.9;
          }
          const scale = 1 / node.z;
          const x = cx + Math.cos(node.angle) * node.radius * maxDim * 0.4 * scale;
          const y = cy + Math.sin(node.angle) * node.radius * maxDim * 0.4 * scale;
          const r = Math.min(8, node.size * scale * 0.65);
          const alpha = Math.min(0.95, 1.4 - node.z * 0.6);

          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(192, 132, 252, ${alpha})`;
          ctx.shadowColor = '#8B5CF6';
          ctx.shadowBlur = 14;
          ctx.fill();
          ctx.shadowBlur = 0;

          if (idx % 3 === 0 && node.z < 1.3) {
            ctx.fillStyle = `rgba(216, 180, 254, ${alpha * 0.75})`;
            ctx.fillText(node.vec, x + r + 5, y + 3);
          }
        }
      } else if (layer === 2) {
        // LAYER 03: NEURAL INFERENCE — Weighted Attention Graph + Activation Labels
        for (const pt of neuralPts) {
          if (!prefersReducedMotion) {
            pt.x += pt.vx;
            pt.y += pt.vy;
            if (pt.x < 0 || pt.x > width) pt.vx *= -1;
            if (pt.y < 0 || pt.y > height) pt.vy *= -1;
          }
        }
        const threshold = Math.min(265, width * 0.25);
        ctx.font = '10px "JetBrains Mono", monospace';
        for (let i = 0; i < neuralPts.length; i++) {
          const a = neuralPts[i];
          for (let j = i + 1; j < neuralPts.length; j++) {
            const b = neuralPts[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < threshold) {
              const alpha = (1 - dist / threshold) * 0.55;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = `rgba(16, 185, 129, ${alpha})`;
              ctx.lineWidth = 1.3;
              ctx.stroke();

              if (!prefersReducedMotion && (i + j) % 3 === 0) {
                const t = (tick * 0.95 + i * 0.2) % 1;
                const px = a.x + (b.x - a.x) * t;
                const py = a.y + (b.y - a.y) * t;
                ctx.beginPath();
                ctx.arc(px, py, 2.4, 0, Math.PI * 2);
                ctx.fillStyle = '#5eead4';
                ctx.fill();
              }
            }
          }
          ctx.beginPath();
          ctx.arc(a.x, a.y, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = '#34d399';
          ctx.shadowColor = '#10B981';
          ctx.shadowBlur = 12;
          ctx.fill();
          ctx.shadowBlur = 0;

          if (i % 2 === 0) {
            ctx.fillStyle = 'rgba(110, 231, 183, 0.65)';
            ctx.fillText(a.weight, a.x + 8, a.y + 3);
          }
        }
      } else {
        // LAYER 04: SYSTEM CONVERGED — Golden-Cyan Shockwave, Radar Ticks & Warp
        ctx.font = '10px "JetBrains Mono", monospace';
        if (!prefersReducedMotion) {
          for (const s of warpStars) {
            s.z -= s.speed;
            if (s.z <= 0.02) s.z = 1;
            const sc = 1 / s.z;
            const psc = 1 / Math.min(1, s.z + s.speed * 2.5);
            const x1 = cx + Math.cos(s.angle) * s.dist * maxDim * 0.26 * psc;
            const y1 = cy + Math.sin(s.angle) * s.dist * maxDim * 0.26 * psc;
            const x2 = cx + Math.cos(s.angle) * s.dist * maxDim * 0.26 * sc;
            const y2 = cy + Math.sin(s.angle) * s.dist * maxDim * 0.26 * sc;
            const alpha = Math.min(0.85, (1 - s.z) * 0.9);

            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = `rgba(251, 191, 36, ${alpha})`;
            ctx.lineWidth = Math.max(1, (1 - s.z) * 2.6);
            ctx.stroke();

            if (s.tag && s.z < 0.75) {
              ctx.fillStyle = `rgba(253, 230, 138, ${alpha * 0.75})`;
              ctx.fillText(s.tag, x2 + 4, y2);
            }
          }
        }
        for (let k = 0; k < 4; k++) {
          const r = ((tick * 165 + k * 90) % (maxDim * 0.55)) + 30;
          const alpha = Math.max(0, 1 - r / (maxDim * 0.55));
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.strokeStyle = k % 2 === 0 ? `rgba(251, 191, 36, ${alpha * 0.6})` : `rgba(0, 210, 255, ${alpha * 0.6})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [prefersReducedMotion]);

  const theme = LAYER_THEMES[activeLayerIdx] || LAYER_THEMES[0];

  return (
    <motion.div
      key="fullpage-data-launch"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.12, filter: 'blur(12px)' }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed inset-0 z-50 w-screen h-screen ${theme.bgClass} transition-colors duration-500 flex flex-col justify-between overflow-hidden select-none`}
    >
      {/* Full-Viewport Layer-Specific Animated Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Dynamic Layer-Tinted Radial Vignette */}
      <div className={`absolute inset-0 ${theme.vignette} transition-all duration-500 pointer-events-none`} />

      {/* Top Edge Data Science Telemetry Bar */}
      <div className="relative z-10 w-full px-5 sm:px-10 pt-5 sm:pt-7 flex flex-wrap items-center justify-between gap-3">
        <div className={`inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border text-xs font-mono font-bold tracking-widest uppercase transition-colors duration-300 ${theme.badgeBorder}`}>
          <span className={`w-2 h-2 rounded-full ${theme.dotColor} animate-ping`} />
          <span>DATAXSCAPE 2K27 // NEURAL ENGINE</span>
        </div>

        <div className="hidden md:flex items-center gap-2">
          {STREAM_LABELS.map((tok, i) => (
            <span
              key={tok}
              className={`px-2.5 py-1 rounded border text-[10px] font-mono tracking-wider transition-all duration-300 ${
                i <= activeLayerIdx
                  ? `${theme.badgeBorder} opacity-100`
                  : 'bg-white/5 border-white/10 text-white/30 opacity-40'
              }`}
            >
              {tok}
            </span>
          ))}
        </div>
      </div>

      {/* Center Zoom-In Layer Transition Readout */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLayerIdx}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.52, filter: 'blur(6px)' }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, filter: 'blur(0px)' }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 1.9, filter: 'blur(10px)' }
            }
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <span className={`text-xs sm:text-sm font-mono font-bold tracking-[0.35em] ${theme.accentText} uppercase mb-3`}>
              LAYER 0{activeLayerIdx + 1} / 04 • {layerMetric}
            </span>
            <h2 className={`text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black font-display tracking-wider uppercase text-transparent bg-clip-text bg-gradient-to-r ${theme.titleGrad} drop-shadow-[0_0_40px_rgba(0,210,255,0.45)]`}>
              {layerLabel}
            </h2>
            <div className={`mt-5 text-4xl sm:text-6xl font-black font-mono ${theme.pctColor} tabular-nums drop-shadow-[0_0_25px_rgba(0,210,255,0.5)]`}>
              {progressPct}%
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
