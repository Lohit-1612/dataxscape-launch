import { DATA_LAUNCH_LAYERS } from './dataLaunchLayers';

export const DATA_SCIENCE_SNIPPETS = [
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
  'AES-256',
  'RSA4096',
  'E_K(P)',
  'D_K(C)',
];

export interface CanvasAssets {
  numericRain: { x: number; y: number; speed: number; text: string; isHighlight: boolean }[];
  floatingMetrics: { angle: number; dist: number; z: number; speed: number; label: string }[];
  clusterNodes: { angle: number; radius: number; z: number; size: number; vec: string }[];
  neuralPts: { x: number; y: number; vx: number; vy: number; weight: string }[];
  warpStars: { angle: number; dist: number; z: number; speed: number; tag?: string }[];
  pcaPts: { u: number; v: number; phase: number; label: string }[];
  histogramBars: number[];
}

export interface DrawContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  cx: number;
  cy: number;
  maxDim: number;
  tick: number;
  rgb: string;
  reduced: boolean;
  pulse: number; // 1.0 -> 0.0 decaying impact wave when switching layers
  assets: CanvasAssets;
}

export function randomTensorText(): string {
  const r = Math.random();
  if (r < 0.35) return Math.random().toFixed(4);
  if (r < 0.6) return Math.random().toString(2).slice(2, 10).padEnd(8, '0');
  if (r < 0.8) {
    return `0x${Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0')}`;
  }
  return DATA_SCIENCE_SNIPPETS[Math.floor(Math.random() * DATA_SCIENCE_SNIPPETS.length)];
}

export function createCanvasAssets(width: number, height: number): CanvasAssets {
  const cols = Math.max(28, Math.floor(width / 50));
  return {
    numericRain: Array.from({ length: cols * 2 }, (_, i) => ({
      x: ((i % cols) + 0.5) * (width / cols) + (Math.random() - 0.5) * 14,
      y: Math.random() * height,
      speed: 2.1 + Math.random() * 4.0,
      text: randomTensorText(),
      isHighlight: Math.random() < 0.24,
    })),
    floatingMetrics: Array.from({ length: 34 }, (_, i) => ({
      angle: (i / 34) * Math.PI * 2 + Math.random() * 0.2,
      dist: 0.22 + Math.random() * 0.58,
      z: 0.14 + Math.random() * 1.65,
      speed: 0.011 + Math.random() * 0.015,
      label: DATA_SCIENCE_SNIPPETS[i % DATA_SCIENCE_SNIPPETS.length],
    })),
    clusterNodes: Array.from({ length: 52 }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 0.12 + Math.random() * 0.44,
      z: 0.2 + Math.random() * 1.8,
      size: 2.5 + Math.random() * 3.5,
      vec: `[${(Math.random() * 2 - 1).toFixed(2)}, ${(Math.random() * 2 - 1).toFixed(2)}]`,
    })),
    neuralPts: Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 1.6,
      vy: (Math.random() - 0.5) * 1.6,
      weight: `w=${(Math.random() * 0.99).toFixed(2)}`,
    })),
    warpStars: Array.from({ length: 160 }, (_, i) => ({
      angle: Math.random() * Math.PI * 2,
      dist: 0.05 + Math.random() * 0.85,
      z: Math.random(),
      speed: 0.019 + Math.random() * 0.026,
      tag: i % 9 === 0 ? DATA_SCIENCE_SNIPPETS[i % DATA_SCIENCE_SNIPPETS.length] : undefined,
    })),
    pcaPts: Array.from({ length: 48 }, (_, i) => ({
      u: Math.random() * 2 - 1,
      v: (Math.random() * 2 - 1) * 0.9,
      phase: Math.random() * Math.PI * 2,
      label: DATA_SCIENCE_SNIPPETS[i % DATA_SCIENCE_SNIPPETS.length],
    })),
    histogramBars: Array.from({ length: 18 }, (_, i) => 0.3 + Math.sin(i * 0.55) * 0.35 + Math.random() * 0.3),
  };
}

function drawUniversalInstrumentation(dc: DrawContext) {
  const { ctx, width, height, cx, cy, maxDim, tick, rgb, reduced, pulse, assets } = dc;
  const minDim = Math.min(width, height);
  const speedBoost = 1 + pulse * 1.8;

  // 1. Matrix numeric columns
  ctx.font = '11px "JetBrains Mono", monospace';
  for (const item of assets.numericRain) {
    if (!reduced) {
      item.y += item.speed * speedBoost;
      if (item.y > height + 24) {
        item.y = -20;
        item.text = randomTensorText();
      }
      if (Math.random() < 0.025) item.text = randomTensorText();
    }
    ctx.fillStyle = item.isHighlight ? `rgba(${rgb}, 0.44)` : `rgba(${rgb}, 0.16)`;
    ctx.fillText(item.text, item.x, item.y);
  }

  // 2. Z-depth zooming mathematical snippets
  for (const fm of assets.floatingMetrics) {
    if (!reduced) {
      fm.z -= fm.speed * speedBoost;
      if (fm.z <= 0.12) {
        fm.z = 1.7;
        fm.label = DATA_SCIENCE_SNIPPETS[Math.floor(Math.random() * DATA_SCIENCE_SNIPPETS.length)];
      }
    }
    const scale = 1 / fm.z;
    const x = cx + Math.cos(fm.angle) * fm.dist * maxDim * 0.32 * scale;
    const y = cy + Math.sin(fm.angle) * fm.dist * maxDim * 0.32 * scale;
    if (x < -90 || x > width + 90 || y < -40 || y > height + 40) continue;

    const alpha = Math.max(0, Math.min(0.56, (1.7 - fm.z) * 0.44));
    const fontSize = Math.max(9, Math.min(18, Math.round(10 * scale)));
    ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
    ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
    ctx.fillText(fm.label, x, y);
  }

  // 3. Rotating outer compass degree ring around central stage
  const compassR = minDim * 0.36;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(reduced ? 0 : tick * 0.08);
  ctx.strokeStyle = `rgba(${rgb}, 0.14)`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, compassR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.font = '8px "JetBrains Mono", monospace';
  ctx.fillStyle = `rgba(${rgb}, 0.28)`;
  for (let deg = 0; deg < 360; deg += 15) {
    const a = (deg * Math.PI) / 180;
    const isMajor = deg % 45 === 0;
    const r0 = compassR - (isMajor ? 7 : 3);
    const r1 = compassR + (isMajor ? 7 : 3);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
    if (deg % 90 === 0) {
      ctx.fillText(`${String(deg).padStart(3, '0')}°`, Math.cos(a) * (r1 + 8) - 10, Math.sin(a) * (r1 + 8) + 3);
    }
  }
  ctx.restore();

  // 4. Horizontal bottom & vertical left coordinate rulers
  ctx.strokeStyle = `rgba(${rgb}, 0.18)`;
  ctx.fillStyle = `rgba(${rgb}, 0.3)`;
  ctx.font = '9px "JetBrains Mono", monospace';
  ctx.lineWidth = 1;
  for (let x = 60; x < width - 60; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, height - 18);
    ctx.lineTo(x, height - 10);
    ctx.stroke();
    ctx.fillText(String(x).padStart(4, '0'), x - 11, height - 22);
  }
  for (let y = 90; y < height - 90; y += 72) {
    ctx.beginPath();
    ctx.moveTo(14, y);
    ctx.lineTo(22, y);
    ctx.stroke();
    const sigma = (((height / 2 - y) / Math.max(1, height / 2)) * 3.0).toFixed(1);
    ctx.fillText(`${Number(sigma) >= 0 ? '+' : ''}${sigma}σ`, 26, y + 3);
  }

  // 5. Layer-switch radial depth shockwave ring
  if (!reduced && pulse > 0.02) {
    const r = (1 - pulse) * maxDim * 0.58 + 30;
    ctx.strokeStyle = `rgba(${rgb}, ${(pulse * 0.65).toFixed(3)})`;
    ctx.lineWidth = 2.2 * pulse + 0.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawLayer0Ingestion({ ctx, width, height, cx, cy, maxDim, tick, rgb, reduced, assets }: DrawContext) {
  ctx.strokeStyle = `rgba(${rgb}, 0.2)`;
  ctx.lineWidth = 1;
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * 30, cy + Math.sin(ang) * 30);
    ctx.lineTo(cx + Math.cos(ang) * maxDim, cy + Math.sin(ang) * maxDim);
    ctx.stroke();

    if (!reduced) {
      const flow = ((tick * 0.55 + i * 0.13) % 1);
      const px = cx + Math.cos(ang) * (maxDim * 0.55 * (1 - flow) + 32);
      const py = cy + Math.sin(ang) * (maxDim * 0.55 * (1 - flow) + 32);
      ctx.fillStyle = `rgba(${rgb}, ${0.85 * flow})`;
      ctx.beginPath();
      ctx.arc(px, py, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (let r = 0; r < 5; r++) {
    const z = ((r * 0.22 + (reduced ? 0 : tick * 0.18)) % 1) + 0.05;
    const size = maxDim * 0.45 * z;
    ctx.strokeStyle = `rgba(${rgb}, ${0.44 * (1 - z)})`;
    ctx.strokeRect(cx - size, cy - size * 0.62, size * 2, size * 1.24);
  }
  ctx.beginPath();
  for (let x = 0; x <= width; x += 14) {
    const wy = cy + height * 0.28 + Math.sin(x * 0.015 + tick * 3) * 18 * Math.cos(x * 0.005);
    if (x === 0) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.strokeStyle = `rgba(${rgb}, 0.55)`;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  const barX = width - 48;
  for (let i = 0; i < assets.histogramBars.length; i++) {
    const h = 14 + Math.abs(Math.sin(tick * 2.2 + i * 0.6)) * 28 * assets.histogramBars[i];
    ctx.fillStyle = `rgba(${rgb}, 0.38)`;
    ctx.fillRect(barX - h, cy - 110 + i * 12, h, 5);
  }
}

function drawLayer1SchemaRadar({ ctx, cx, cy, width, height, tick, rgb, reduced }: DrawContext) {
  const minDim = Math.min(width, height);
  ctx.lineWidth = 1.5;
  ctx.font = '9px "JetBrains Mono", monospace';
  for (let ring = 1; ring <= 4; ring++) {
    const r = minDim * 0.1 * ring;
    const dir = ring % 2 === 0 ? 1 : -1;
    const base = reduced ? ring * 0.5 : tick * 0.55 * dir;
    ctx.strokeStyle = `rgba(${rgb}, ${0.55 - ring * 0.08})`;
    ctx.beginPath();
    ctx.arc(cx, cy, r, base, base + Math.PI * 1.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r, base + Math.PI * 1.55, base + Math.PI * 1.9);
    ctx.stroke();

    const mx = cx + Math.cos(base) * r;
    const my = cy + Math.sin(base) * r;
    ctx.fillStyle = `rgba(${rgb}, 0.85)`;
    ctx.beginPath();
    ctx.arc(mx, my, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillText(`CHK_${ring}:OK`, mx + 6, my + 3);
  }

  const sweep = reduced ? 0.6 : tick * 1.3;
  ctx.fillStyle = `rgba(${rgb}, 0.1)`;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, minDim * 0.44, sweep - 0.38, sweep);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = `rgba(${rgb}, 0.7)`;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(sweep) * minDim * 0.44, cy + Math.sin(sweep) * minDim * 0.44);
  ctx.stroke();
}

function drawLayer2AnomalyFilter({ ctx, width, height, cy, tick, rgb }: DrawContext) {
  const bandHalf = height * 0.14;
  ctx.setLineDash([6, 8]);
  ctx.strokeStyle = `rgba(${rgb}, 0.36)`;
  ctx.lineWidth = 1;
  ctx.font = '9px "JetBrains Mono", monospace';
  for (const [idx, offset] of [-bandHalf, bandHalf].entries()) {
    ctx.beginPath();
    ctx.moveTo(0, cy + offset);
    ctx.lineTo(width, cy + offset);
    ctx.stroke();
    ctx.fillStyle = `rgba(${rgb}, 0.72)`;
    ctx.fillText(idx === 0 ? '+3.2σ THRESHOLD' : '-3.2σ THRESHOLD', 68, cy + offset - 6);
  }
  ctx.setLineDash([]);

  ctx.beginPath();
  ctx.strokeStyle = `rgba(${rgb}, 0.44)`;
  ctx.lineWidth = 1.25;
  const spikes: { x: number; y: number }[] = [];
  for (let x = 0; x <= width; x += 14) {
    const spike = Math.sin(x * 0.09 + tick * 5) * 40 + Math.cos(x * 0.23 - tick * 3) * 24;
    const y = cy + spike;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
    if (Math.abs(spike) > bandHalf * 0.85 && x % 98 === 0) {
      spikes.push({ x, y });
    }
  }
  ctx.stroke();

  for (const sp of spikes) {
    ctx.strokeStyle = `rgba(${rgb}, 0.9)`;
    ctx.strokeRect(sp.x - 6, sp.y - 6, 12, 12);
    ctx.fillStyle = `rgba(${rgb}, 0.85)`;
    ctx.fillText('σ>3.2 PRUNED', sp.x + 10, sp.y + 3);
  }

  ctx.beginPath();
  ctx.strokeStyle = `rgba(${rgb}, 0.85)`;
  ctx.lineWidth = 2.3;
  for (let x = 0; x <= width; x += 10) {
    const y = cy + Math.sin(x * 0.012 - tick * 2.4) * (bandHalf * 0.62);
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawLayer3FeatureHex({ ctx, width, height, cx, cy, maxDim, tick, rgb, reduced, assets }: DrawContext) {
  for (let ring = 1; ring <= 4; ring++) {
    const rBase = Math.min(width, height) * 0.12 * ring * (1 + 0.04 * Math.sin(tick * 2 + ring));
    const rot = tick * (ring % 2 === 0 ? 0.35 : -0.35);
    ctx.beginPath();
    for (let v = 0; v <= 6; v++) {
      const a = rot + (v / 6) * Math.PI * 2;
      const px = cx + Math.cos(a) * rBase;
      const py = cy + Math.sin(a) * rBase;
      if (v === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = `rgba(${rgb}, ${0.55 - ring * 0.08})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  ctx.strokeStyle = `rgba(${rgb}, 0.24)`;
  ctx.beginPath();
  ctx.moveTo(0, cy);
  ctx.lineTo(width, cy);
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, height);
  ctx.stroke();

  ctx.font = '10px "JetBrains Mono", monospace';
  const projected: { x: number; y: number }[] = [];
  for (let idx = 0; idx < assets.clusterNodes.length; idx++) {
    const node = assets.clusterNodes[idx];
    if (!reduced) {
      node.z -= 0.015;
      node.angle += 0.004;
      if (node.z <= 0.12) node.z = 1.9;
    }
    const scale = 1 / node.z;
    const x = cx + Math.cos(node.angle) * node.radius * maxDim * 0.4 * scale;
    const y = cy + Math.sin(node.angle) * node.radius * maxDim * 0.4 * scale;
    projected.push({ x, y });
    const r = Math.min(8, node.size * scale * 0.65);
    const alpha = Math.min(0.95, 1.4 - node.z * 0.6);

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
    ctx.fill();

    if (idx % 3 === 0 && node.z < 1.3) {
      ctx.fillStyle = `rgba(${rgb}, ${alpha * 0.85})`;
      ctx.fillText(node.vec, x + r + 5, y + 3);
    }
  }

  ctx.strokeStyle = `rgba(${rgb}, 0.22)`;
  ctx.lineWidth = 1;
  for (let i = 0; i < projected.length - 1; i += 2) {
    const a = projected[i];
    const b = projected[i + 1];
    if (Math.hypot(a.x - b.x, a.y - b.y) < 220) {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }
}

function drawLayer4PcaManifold({ ctx, width, height, cx, cy, tick, rgb, assets }: DrawContext) {
  const axisAngle = -0.38 + Math.sin(tick * 0.35) * 0.08;
  const cosA = Math.cos(axisAngle);
  const sinA = Math.sin(axisAngle);
  const span = Math.max(width, height) * 0.48;
  const minDim = Math.min(width, height);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(axisAngle);
  for (const [k, mult] of [0.22, 0.34, 0.45].entries()) {
    ctx.strokeStyle = `rgba(${rgb}, ${0.38 - k * 0.08})`;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.ellipse(0, 0, minDim * mult * 1.15, minDim * mult * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  ctx.lineWidth = 1.5;
  ctx.strokeStyle = `rgba(${rgb}, 0.48)`;
  ctx.beginPath();
  ctx.moveTo(cx - cosA * span, cy - sinA * span);
  ctx.lineTo(cx + cosA * span, cy + sinA * span);
  ctx.moveTo(cx + sinA * span * 0.65, cy - cosA * span * 0.65);
  ctx.lineTo(cx - sinA * span * 0.65, cy + cosA * span * 0.65);
  ctx.stroke();

  ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillStyle = `rgba(${rgb}, 0.82)`;
  ctx.fillText('PC₁ λ₁=4.82', cx + cosA * minDim * 0.34, cy + sinA * minDim * 0.34 - 8);
  ctx.fillText('PC₂ λ₂=3.19', cx - sinA * minDim * 0.24, cy + cosA * minDim * 0.24 - 8);

  ctx.font = '9px "JetBrains Mono", monospace';
  for (let i = 0; i < assets.pcaPts.length; i++) {
    const p = assets.pcaPts[i];
    const wobble = Math.sin(tick * 1.4 + p.phase) * 0.24 + 0.76;
    const spreadU = p.u * span * 0.66;
    const spreadV = p.v * span * 0.22 * wobble;
    const px = cx + cosA * spreadU - sinA * spreadV;
    const py = cy + sinA * spreadU + cosA * spreadV;
    const projX = cx + cosA * spreadU;
    const projY = cy + sinA * spreadU;

    if (i % 3 === 0) {
      ctx.strokeStyle = `rgba(${rgb}, 0.28)`;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(projX, projY);
      ctx.stroke();
    }

    ctx.fillStyle = `rgba(${rgb}, 0.82)`;
    ctx.beginPath();
    ctx.arc(px, py, 2.8, 0, Math.PI * 2);
    ctx.fill();

    if (i % 7 === 0) {
      ctx.fillStyle = `rgba(${rgb}, 0.68)`;
      ctx.fillText(p.label, px + 6, py + 2);
    }
  }
}

function drawLayer5GraphOrbits({ ctx, width, height, cx, cy, tick, rgb, reduced }: DrawContext) {
  const minDim = Math.min(width, height);
  const hubs = 7;
  const hubCoords: { x: number; y: number }[] = [];

  for (let i = 0; i < hubs; i++) {
    const a = (i / hubs) * Math.PI * 2 + (reduced ? 0 : tick * 0.22);
    const rx = minDim * (0.28 + (i % 2) * 0.08);
    const ry = minDim * (0.2 + ((i + 1) % 2) * 0.07);
    hubCoords.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
  }

  ctx.lineWidth = 1.25;
  for (let i = 0; i < hubs; i++) {
    for (let j = i + 1; j < hubs; j++) {
      if ((i + j) % 2 !== 0 && j !== (i + 1) % hubs) continue;
      const a = hubCoords[i];
      const b = hubCoords[j];
      ctx.strokeStyle = `rgba(${rgb}, 0.38)`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      if (!reduced) {
        const pulseT = (tick * 0.85 + i * 0.17) % 1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(a.x + (b.x - a.x) * pulseT, a.y + (b.y - a.y) * pulseT, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.font = '9px "JetBrains Mono", monospace';
  for (let i = 0; i < hubCoords.length; i++) {
    const h = hubCoords[i];
    ctx.fillStyle = `rgba(${rgb}, 0.92)`;
    ctx.beginPath();
    ctx.arc(h.x, h.y, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(${rgb}, 0.5)`;
    ctx.beginPath();
    ctx.arc(h.x, h.y, 13, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 3; s++) {
      const sa = (s / 3) * Math.PI * 2 + (reduced ? 0 : tick * 0.9 + i);
      const sx = h.x + Math.cos(sa) * 26;
      const sy = h.y + Math.sin(sa) * 26;
      ctx.strokeStyle = `rgba(${rgb}, 0.32)`;
      ctx.beginPath();
      ctx.moveTo(h.x, h.y);
      ctx.lineTo(sx, sy);
      ctx.stroke();
      ctx.fillStyle = `rgba(${rgb}, 0.8)`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = `rgba(${rgb}, 0.78)`;
    ctx.fillText(`deg:${14 + ((i * 5) % 9)}`, h.x + 15, h.y - 6);
  }
}

function drawLayer6NeuralMesh({ ctx, width, height, cx, cy, tick, rgb, reduced, assets }: DrawContext) {
  for (const pt of assets.neuralPts) {
    if (!reduced) {
      pt.x += pt.vx;
      pt.y += pt.vy;
      if (pt.x < 0 || pt.x > width) pt.vx *= -1;
      if (pt.y < 0 || pt.y > height) pt.vy *= -1;
    }
  }
  const threshold = Math.min(265, width * 0.25);
  ctx.font = '10px "JetBrains Mono", monospace';
  for (let i = 0; i < assets.neuralPts.length; i++) {
    const a = assets.neuralPts[i];
    for (let j = i + 1; j < assets.neuralPts.length; j++) {
      const b = assets.neuralPts[j];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (dist < threshold) {
        const alpha = (1 - dist / threshold) * 0.6;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
        ctx.lineWidth = 1.3;
        ctx.stroke();

        if (!reduced && (i + j) % 3 === 0) {
          const t = (tick * 0.95 + i * 0.2) % 1;
          ctx.beginPath();
          ctx.arc(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
        }
      }
    }
    ctx.beginPath();
    ctx.arc(a.x, a.y, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = `rgb(${rgb})`;
    ctx.fill();

    if (i % 2 === 0) {
      ctx.fillStyle = `rgba(${rgb}, 0.78)`;
      ctx.fillText(a.weight, a.x + 8, a.y + 3);
    }
  }

  for (const sideX of [cx - width * 0.38, cx + width * 0.38]) {
    for (let n = -2; n <= 2; n++) {
      const ny = cy + n * 48;
      ctx.strokeStyle = `rgba(${rgb}, 0.4)`;
      ctx.beginPath();
      ctx.arc(sideX, ny, 7, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawLayer9ConvergenceWarp({ ctx, width, height, cx, cy, maxDim, tick, rgb, reduced, assets }: DrawContext) {
  const minDim = Math.min(width, height);
  ctx.font = '10px "JetBrains Mono", monospace';
  if (!reduced) {
    for (let i = 0; i < assets.warpStars.length; i++) {
      const s = assets.warpStars[i];
      s.z -= s.speed;
      if (s.z <= 0.02) s.z = 1;
      const sc = 1 / s.z;
      const psc = 1 / Math.min(1, s.z + s.speed * 2.6);
      const x1 = cx + Math.cos(s.angle) * s.dist * maxDim * 0.26 * psc;
      const y1 = cy + Math.sin(s.angle) * s.dist * maxDim * 0.26 * psc;
      const x2 = cx + Math.cos(s.angle) * s.dist * maxDim * 0.26 * sc;
      const y2 = cy + Math.sin(s.angle) * s.dist * maxDim * 0.26 * sc;
      const alpha = Math.min(0.92, (1 - s.z) * 0.95);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = i % 3 === 0 ? `rgba(255, 224, 130, ${alpha})` : `rgba(${rgb}, ${alpha})`;
      ctx.lineWidth = Math.max(1, (1 - s.z) * 2.7);
      ctx.stroke();

      if (s.tag && s.z < 0.75) {
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.85})`;
        ctx.fillText(s.tag, x2 + 4, y2);
      }
    }
  }
  for (let k = 0; k < 4; k++) {
    const r = ((tick * 170 + k * 90) % (maxDim * 0.55)) + 30;
    const alpha = Math.max(0, 1 - r / (maxDim * 0.55));
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = k % 2 === 0 ? `rgba(${rgb}, ${alpha * 0.72})` : `rgba(253, 224, 71, ${alpha * 0.55})`;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  // Tightening convergence lock brackets
  const bSize = minDim * 0.25 + Math.sin(tick * 2.5) * 6;
  ctx.strokeStyle = `rgba(${rgb}, 0.65)`;
  ctx.lineWidth = 1.6;
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const bx = cx + sx * bSize;
    const by = cy + sy * (bSize * 0.62);
    ctx.beginPath();
    ctx.moveTo(bx - sx * 18, by);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx, by - sy * 18);
    ctx.stroke();
  }
}

function drawLayerEncryption({ ctx, width, height, cx, cy, tick, rgb, reduced }: DrawContext) {
  const minDim = Math.min(width, height);
  const plainTokens = ['[DATA_P0]', '[VEC_256]', '[RAW_REC]', '[META_ID]', '[STREAM]'];
  const cipherTokens = ['0x9F#A4', 'AES$2K', 'E_K[C4]', 'TAG:8B9', 'GCM#7E2'];

  // Rotating 3-ring Cryptographic Cipher Wheel
  for (let ring = 1; ring <= 3; ring++) {
    const r = minDim * (0.14 + ring * 0.085);
    const dir = ring % 2 === 0 ? 1 : -1;
    const rot = reduced ? ring * 0.4 : tick * 0.55 * dir;
    ctx.strokeStyle = `rgba(${rgb}, ${0.58 - ring * 0.1})`;
    ctx.lineWidth = ring === 2 ? 2 : 1.3;
    ctx.setLineDash([16, 10]);
    ctx.beginPath();
    ctx.arc(cx, cy, r, rot, rot + Math.PI * 1.85);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Central octagonal encryption shield + clamping padlock geometry
  const lockS = Math.min(34, minDim * 0.05);
  const clampY = reduced ? 0 : Math.abs(Math.sin(tick * 2.2)) * 4;
  ctx.strokeStyle = `rgba(${rgb}, 0.85)`;
  ctx.lineWidth = 1.7;
  ctx.strokeRect(cx - lockS * 0.6, cy - lockS * 0.15, lockS * 1.2, lockS * 0.85);
  ctx.beginPath();
  ctx.arc(cx, cy - lockS * 0.15 - clampY, lockS * 0.36, Math.PI, 0);
  ctx.stroke();

  // Left-to-center plaintext lanes -> transformed right-hand ciphertext lanes
  ctx.font = '10px "JetBrains Mono", monospace';
  const lanes = 5;
  const laneSpan = Math.min(height * 0.42, 260);
  for (let i = 0; i < lanes; i++) {
    const ly = cy - laneSpan / 2 + (i / (lanes - 1)) * laneSpan;
    const flow = reduced ? 0.5 : (tick * 0.52 + i * 0.19) % 1;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, ly);
    ctx.lineTo(cx - minDim * 0.18, ly);
    ctx.stroke();

    ctx.strokeStyle = `rgba(${rgb}, 0.3)`;
    ctx.beginPath();
    ctx.moveTo(cx + minDim * 0.18, ly);
    ctx.lineTo(width - 40, ly);
    ctx.stroke();

    const px = 48 + flow * Math.max(80, cx - minDim * 0.22 - 48);
    ctx.fillStyle = `rgba(255, 255, 255, ${(0.82 * (1 - flow * 0.2)).toFixed(3)})`;
    ctx.fillText(plainTokens[i], px, ly - 5);

    const cxOut = cx + minDim * 0.2 + flow * Math.max(80, width - 120 - (cx + minDim * 0.2));
    ctx.strokeStyle = `rgba(${rgb}, 0.65)`;
    ctx.strokeRect(cxOut - 4, ly - 15, 58, 16);
    ctx.fillStyle = `rgba(${rgb}, ${(0.95 * (1 - flow * 0.15)).toFixed(3)})`;
    ctx.fillText(cipherTokens[i], cxOut, ly - 3);
  }
}

function drawLayerDecryption({ ctx, width, height, cx, cy, tick, rgb, reduced }: DrawContext) {
  const minDim = Math.min(width, height);
  const cipherTokens = ['#8F!Q9', 'C^d%n', '0xE4B1', '[SEALED]', '7F$K2'];
  const decodedTokens = ['DECODED', 'KEY_OK', '2K27_RDY', 'VERIFIED', 'CLEAR_TX'];

  // Counter-rotating RSA keyway tumbler rings aligning to vertical unlock axis
  for (let ring = 1; ring <= 3; ring++) {
    const r = minDim * (0.14 + ring * 0.085);
    const dir = ring % 2 === 0 ? -1 : 1;
    const alignOffset = reduced ? 0 : Math.sin(tick * 1.4 + ring) * 0.45 + tick * 0.35 * dir;
    ctx.strokeStyle = `rgba(${rgb}, ${0.58 - ring * 0.1})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, alignOffset + 0.18, alignOffset + Math.PI * 1.9);
    ctx.stroke();

    const kx = cx + Math.cos(alignOffset) * r;
    const ky = cy + Math.sin(alignOffset) * r;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(kx, ky, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Central vertical decryption laser beam
  const beamGrad = ctx.createLinearGradient(cx, cy - minDim * 0.38, cx, cy + minDim * 0.38);
  beamGrad.addColorStop(0, `rgba(${rgb}, 0)`);
  beamGrad.addColorStop(0.5, `rgba(${rgb}, 0.6)`);
  beamGrad.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.strokeStyle = beamGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy - minDim * 0.38);
  ctx.lineTo(cx, cy + minDim * 0.38);
  ctx.stroke();

  // Left-side ciphertext flowing in -> unlocked & revealed as clean plaintext on right
  ctx.font = '10px "JetBrains Mono", monospace';
  const lanes = 5;
  const laneSpan = Math.min(height * 0.42, 260);
  for (let i = 0; i < lanes; i++) {
    const ly = cy - laneSpan / 2 + (i / (lanes - 1)) * laneSpan;
    const flow = reduced ? 0.5 : (tick * 0.56 + i * 0.21) % 1;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, ly);
    ctx.lineTo(cx - minDim * 0.18, ly);
    ctx.stroke();

    ctx.strokeStyle = `rgba(${rgb}, 0.32)`;
    ctx.beginPath();
    ctx.moveTo(cx + minDim * 0.18, ly);
    ctx.lineTo(width - 40, ly);
    ctx.stroke();

    const inX = 48 + flow * Math.max(80, cx - minDim * 0.22 - 48);
    ctx.fillStyle = `rgba(255, 255, 255, ${(0.75 * (1 - flow * 0.25)).toFixed(3)})`;
    ctx.fillText(cipherTokens[i], inX, ly - 5);

    const outX = cx + minDim * 0.2 + flow * Math.max(80, width - 120 - (cx + minDim * 0.2));
    ctx.strokeStyle = `rgba(${rgb}, 0.62)`;
    ctx.strokeRect(outX - 4, ly - 15, 62, 16);
    ctx.fillStyle = `rgba(${rgb}, ${(0.95 * (1 - flow * 0.1)).toFixed(3)})`;
    ctx.fillText(decodedTokens[i], outX, ly - 3);
  }
}

const LAYER_RENDERERS: readonly ((dc: DrawContext) => void)[] = [
  drawLayer0Ingestion,
  drawLayerEncryption,
  drawLayer1SchemaRadar,
  drawLayer2AnomalyFilter,
  drawLayer3FeatureHex,
  drawLayer4PcaManifold,
  drawLayer5GraphOrbits,
  drawLayer6NeuralMesh,
  drawLayerDecryption,
  drawLayer9ConvergenceWarp,
];

export function renderDataLaunchFrame(dc: DrawContext, activeLayerIdx: number): void {
  const layer = Math.max(0, Math.min(DATA_LAUNCH_LAYERS.length - 1, activeLayerIdx));
  drawUniversalInstrumentation(dc);
  const drawLayer = LAYER_RENDERERS[layer] || drawLayer0Ingestion;
  drawLayer(dc);
}
