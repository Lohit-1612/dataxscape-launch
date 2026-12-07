import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface DeepSpaceBackdropProps {
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

interface MiniAsteroidSpec {
  id: string;
  positionClass: string;
  sizeClass: string;
  depthClass: string;
  pathD: string;
  ridgeD: string;
  craters: Array<{ cx: number; cy: number; r: number }>;
  floatAmp: number;
  floatSpeed: number;
  rotSpeed: number;
  phase: number;
}

/**
 * Tiny irregular craggy 3D asteroids scattered organically at varied depths
 * (distinct asymmetrical silhouettes — never hexagonal or circular).
 */
const MINI_ASTEROIDS: MiniAsteroidSpec[] = [
  {
    id: 'mini-ast-1',
    positionClass: 'top-[19%] left-[15%] sm:left-[20%]',
    sizeClass: 'w-4 h-4 sm:w-5 sm:h-5',
    depthClass: 'opacity-75',
    pathD: 'M4 9 L9 3 L16 5 L21 3 L23 10 L19 15 L21 20 L13 22 L7 18 L3 15 Z',
    ridgeD: 'M7 8 L13 10 L18 7',
    craters: [
      { cx: 10, cy: 13, r: 1.9 },
      { cx: 16, cy: 15, r: 1.2 },
    ],
    floatAmp: 3.5,
    floatSpeed: 0.44,
    rotSpeed: 5.5,
    phase: 0.5,
  },
  {
    id: 'mini-ast-2',
    positionClass: 'hidden sm:block top-[31%] right-[16%] lg:right-[21%]',
    sizeClass: 'w-4 h-4',
    depthClass: 'opacity-55 blur-[0.5px]',
    pathD: 'M6 4 L14 2 L19 7 L23 11 L18 19 L11 21 L5 17 L2 11 Z',
    ridgeD: 'M6 12 L12 10 L17 14',
    craters: [{ cx: 14, cy: 8, r: 1.6 }],
    floatAmp: 2.8,
    floatSpeed: 0.36,
    rotSpeed: -6.2,
    phase: 1.9,
  },
  {
    id: 'mini-ast-3',
    positionClass: 'bottom-[26%] left-[14%] sm:left-[24%]',
    sizeClass: 'w-5 h-5 sm:w-6 sm:h-6',
    depthClass: 'opacity-70',
    pathD: 'M3 11 L8 4 L15 2 L20 7 L22 14 L16 17 L13 22 L6 19 L4 15 Z',
    ridgeD: 'M6 11 L11 8 L17 11',
    craters: [
      { cx: 9, cy: 14, r: 2.0 },
      { cx: 15, cy: 8, r: 1.3 },
    ],
    floatAmp: 4.0,
    floatSpeed: 0.39,
    rotSpeed: 4.5,
    phase: 3.1,
  },
  {
    id: 'mini-ast-4',
    positionClass: 'hidden md:block bottom-[32%] right-[15%] lg:right-[19%]',
    sizeClass: 'w-4 h-4',
    depthClass: 'opacity-50 blur-[0.7px]',
    pathD: 'M5 6 L11 3 L19 4 L22 11 L17 18 L12 22 L4 18 L2 11 Z',
    ridgeD: 'M7 9 L13 12 L18 9',
    craters: [{ cx: 11, cy: 15, r: 1.6 }],
    floatAmp: 3.0,
    floatSpeed: 0.48,
    rotSpeed: -4.8,
    phase: 4.4,
  },
  {
    id: 'mini-ast-5',
    positionClass: 'top-[62%] left-[8%] sm:left-[12%]',
    sizeClass: 'w-3.5 h-3.5',
    depthClass: 'opacity-50 blur-[0.6px]',
    pathD: 'M4 8 L10 3 L18 6 L22 13 L15 20 L8 21 L3 14 Z',
    ridgeD: 'M8 10 L13 13 L17 10',
    craters: [{ cx: 11, cy: 9, r: 1.4 }],
    floatAmp: 2.5,
    floatSpeed: 0.52,
    rotSpeed: 7.0,
    phase: 2.4,
  },
];

interface MiniShipSpec {
  id: string;
  sizeClass: string;
  depthClass: string;
  speed: number;
  phase: number;
  yBaseFrac: number;
  arcAmpFrac: number;
  direction: 1 | -1;
}

/**
 * Occasional tiny distant exploration spacecraft silhouettes.
 */
const MINI_SHIPS: MiniShipSpec[] = [
  {
    id: 'mini-ship-far',
    sizeClass: 'w-6 h-3.5 sm:w-7 sm:h-4',
    depthClass: 'blur-[0.5px]',
    speed: 0.016,
    phase: 0.14,
    yBaseFrac: 0.27,
    arcAmpFrac: -0.09,
    direction: 1,
  },
  {
    id: 'mini-ship-mid',
    sizeClass: 'w-7 h-4 sm:w-8 sm:h-4.5',
    depthClass: '',
    speed: 0.013,
    phase: 0.56,
    yBaseFrac: 0.71,
    arcAmpFrac: 0.07,
    direction: -1,
  },
];

/**
 * Deep-space atmospheric backdrop with multi-depth twinkling stars,
 * subtle miniature 3D planetoids, tiny sculpted asteroids, and tiny drifting spacecraft.
 */
export const DeepSpaceBackdrop: React.FC<DeepSpaceBackdropProps> = ({
  reducedMotion,
  pointerRef,
}) => {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const planetLayerRef = useRef<HTMLDivElement | null>(null);
  const planet1Ref = useRef<HTMLDivElement | null>(null);
  const planet2Ref = useRef<HTMLDivElement | null>(null);
  const planet3Ref = useRef<HTMLDivElement | null>(null);
  const ambientGlowRef = useRef<HTMLDivElement | null>(null);
  const ray1Ref = useRef<HTMLDivElement | null>(null);
  const ray2Ref = useRef<HTMLDivElement | null>(null);
  const shipRefs = useRef<Array<HTMLDivElement | null>>([]);
  const shootingStar1Ref = useRef<HTMLDivElement | null>(null);
  const shootingStar2Ref = useRef<HTMLDivElement | null>(null);
  const asteroidRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = canvasHostRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobile = width < 640;
    const isTablet = width >= 640 && width < 1024;
    const isLowPower =
      typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 4;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile || isLowPower ? 1.25 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / Math.max(1, height), 0.1, 60);
    camera.position.z = 10;

    // Sparse twinkling blue-white stars, sparkling highlights & subtle blue particle sprinkles
    const count = isMobile || isLowPower ? 580 : isTablet ? 980 : 1450;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const seeds = new Float32Array(count);
    const colorRoles = new Float32Array(count);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const r1 = Math.abs(Math.sin(i * 12.9898 + 1.23) * 43758.5453) % 1;
      const r2 = Math.abs(Math.sin(i * 78.233 + 4.56) * 43758.5453) % 1;
      const r3 = Math.abs(Math.sin(i * 39.425 + 7.89) * 43758.5453) % 1;
      const r4 = Math.abs(Math.sin(i * 91.113 + 2.34) * 43758.5453) % 1;

      positions[i * 3] = (r1 - 0.5) * 26;
      positions[i * 3 + 1] = (r2 - 0.5) * 16;
      positions[i * 3 + 2] = -14 + r3 * 13;

      const isSparkle = r4 > 0.93;
      const isBrightStar = r4 > 0.85 && !isSparkle;
      sizes[i] = isSparkle ? 24 + r1 * 18 : isBrightStar ? 16 + r1 * 14 : 5.0 + r2 * 9.5;
      seeds[i] = r4 * 6.28318;
      colorRoles[i] = isSparkle ? 1.0 : isBrightStar ? 0.88 : r3 * 0.78;
      speeds[i] = 0.028 + r3 * 0.09;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute('aRole', new THREE.BufferAttribute(colorRoles, 1));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uBlue: { value: new THREE.Color('#087BFF') },
        uCyan: { value: new THREE.Color('#00D9FF') },
        uTurquoise: { value: new THREE.Color('#14C8D8') },
        uSoftWhite: { value: new THREE.Color('#E6F8FF') },
      },
      vertexShader: `
        attribute float aSize;
        attribute float aSeed;
        attribute float aRole;
        attribute float aSpeed;
        uniform float uTime;
        uniform float uPixelRatio;
        uniform vec2 uPointer;
        varying float vRole;
        varying float vAlpha;

        void main() {
          vec3 pos = position;

          float driftY = mod(pos.y + uTime * aSpeed + 8.0, 16.0) - 8.0;
          float driftX = pos.x + sin(uTime * 0.12 + aSeed) * 0.14;
          pos.y = driftY;
          pos.x = driftX;

          float depthFactor = (pos.z + 15.0) / 14.0;
          pos.x += uPointer.x * 0.24 * depthFactor;
          pos.y += uPointer.y * 0.16 * depthFactor;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          float twinkleSpeed = aRole > 0.94 ? 0.95 : aRole > 0.8 ? 0.72 : 0.45;
          float wave = 0.5 + 0.5 * sin(uTime * twinkleSpeed + aSeed * 4.2);
          float twinkle = aRole > 0.94 ? (0.18 + 0.82 * pow(wave, 2.2)) : (0.34 + 0.66 * wave);
          float depthAlpha = smoothstep(-15.5, -2.0, pos.z);

          vRole = aRole;
          vAlpha = mix(0.16, 0.95, twinkle) * mix(0.28, 0.9, depthAlpha);

          gl_PointSize = (aSize * uPixelRatio) / max(1.5, -mvPosition.z);
        }
      `,
      fragmentShader: `
        uniform vec3 uBlue;
        uniform vec3 uCyan;
        uniform vec3 uTurquoise;
        uniform vec3 uSoftWhite;
        varying float vRole;
        varying float vAlpha;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;

          float halo = smoothstep(0.5, 0.04, d);
          float core = smoothstep(0.2, 0.0, d);

          vec3 col = mix(uBlue, mix(uCyan, uTurquoise, 0.35), clamp(vRole, 0.0, 1.0));
          float alpha = halo * 0.62 + core * 0.38;

          // Subtle 4-point star diffraction highlight on occasional sparkling highlights
          if (vRole > 0.94) {
            float spikeX = exp(-abs(uv.y) * 26.0) * smoothstep(0.5, 0.0, abs(uv.x));
            float spikeY = exp(-abs(uv.x) * 26.0) * smoothstep(0.5, 0.0, abs(uv.y));
            float glint = clamp((spikeX + spikeY) * 0.65, 0.0, 1.0);
            col = mix(uCyan, uSoftWhite, 0.72 + core * 0.28);
            alpha = max(alpha, glint * 0.85);
          } else if (vRole > 0.82) {
            col = mix(uCyan, uSoftWhite, 0.55 + core * 0.3);
          }

          gl_FragColor = vec4(col, alpha * vAlpha);
        }
      `,
    });

    scene.add(new THREE.Points(geo, mat));

    const handleResize = () => {
      if (!container) return;
      const nextW = container.clientWidth || window.innerWidth;
      const nextH = container.clientHeight || window.innerHeight;
      camera.aspect = nextW / Math.max(1, nextH);
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    };

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
    } else {
      window.addEventListener('resize', handleResize);
    }

    let isInView = true;
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          isInView = Boolean(entries[0]?.isIntersecting);
        },
        { threshold: 0.02 }
      );
      observer.observe(container);
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isInView || document.hidden) return;

      const elapsed = clock.getElapsedTime();
      mat.uniforms.uTime.value = elapsed;
      mat.uniforms.uPointer.value.x += (pointerRef.current.x - mat.uniforms.uPointer.value.x) * 0.035;
      mat.uniforms.uPointer.value.y += (pointerRef.current.y - mat.uniforms.uPointer.value.y) * 0.035;

      const hostW = container.clientWidth || window.innerWidth;
      const hostH = container.clientHeight || window.innerHeight;

      if (planetLayerRef.current) {
        const px = mat.uniforms.uPointer.value.x * -8;
        const py = mat.uniforms.uPointer.value.y * 6;
        planetLayerRef.current.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`;
      }

      // Extremely slow orbital movement on the 3 planets
      if (planet1Ref.current) {
        const p1x = Math.cos(elapsed * 0.065) * 6;
        const p1y = Math.sin(elapsed * 0.065) * 4;
        planet1Ref.current.style.transform = `translate3d(${p1x.toFixed(2)}px, ${p1y.toFixed(2)}px, 0)`;
      }
      if (planet2Ref.current) {
        const p2x = Math.sin(elapsed * 0.052) * -5;
        const p2y = Math.cos(elapsed * 0.052) * 4;
        planet2Ref.current.style.transform = `translate3d(${p2x.toFixed(2)}px, ${p2y.toFixed(2)}px, 0)`;
      }
      if (planet3Ref.current) {
        const p3x = Math.cos(elapsed * 0.08 + 1.2) * 3.5;
        const p3y = Math.sin(elapsed * 0.08 + 1.2) * 2.5;
        planet3Ref.current.style.transform = `translate3d(${p3x.toFixed(2)}px, ${p3y.toFixed(2)}px, 0)`;
      }

      // Extremely slow ambient light & volumetric ray drift
      if (ambientGlowRef.current) {
        const bx = Math.sin(elapsed * 0.12) * 14;
        const by = Math.cos(elapsed * 0.09) * 10;
        const bOpacity = 0.86 + 0.14 * Math.sin(elapsed * 0.18);
        ambientGlowRef.current.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0)`;
        ambientGlowRef.current.style.opacity = bOpacity.toFixed(3);
      }

      if (ray1Ref.current) {
        const rx = Math.sin(elapsed * 0.1) * 16;
        const rAlpha = 0.08 + 0.045 * Math.sin(elapsed * 0.16);
        ray1Ref.current.style.transform = `translate3d(${rx.toFixed(1)}px, 0px, 0) rotate(-34deg)`;
        ray1Ref.current.style.opacity = rAlpha.toFixed(3);
      }

      if (ray2Ref.current) {
        const rx2 = Math.cos(elapsed * 0.085) * 14;
        const rAlpha2 = 0.065 + 0.035 * Math.cos(elapsed * 0.14);
        ray2Ref.current.style.transform = `translate3d(${rx2.toFixed(1)}px, 0px, 0) rotate(-26deg)`;
        ray2Ref.current.style.opacity = rAlpha2.toFixed(3);
      }

      // Miniature 3D spacecraft drifting slowly along curved trajectories
      MINI_SHIPS.forEach((ship, idx) => {
        const el = shipRefs.current[idx];
        if (!el) return;
        const t = (elapsed * ship.speed + ship.phase) % 1;
        const x =
          ship.direction === 1
            ? -48 + t * (hostW + 96)
            : hostW + 48 - t * (hostW + 96);
        const y = hostH * ship.yBaseFrac + Math.sin(t * Math.PI) * (hostH * ship.arcAmpFrac);
        const slope =
          ship.direction === 1
            ? Math.cos(t * Math.PI) * (ship.arcAmpFrac < 0 ? -12 : 12)
            : 180 - Math.cos(t * Math.PI) * (ship.arcAmpFrac < 0 ? -10 : 10);
        const fade = Math.sin(t * Math.PI) * (idx === 0 ? 0.55 : idx === 1 ? 0.72 : 0.45);
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${slope.toFixed(1)}deg)`;
        el.style.opacity = fade.toFixed(3);
      });

      // Tiny occasional shooting stars at staggered intervals
      if (shootingStar1Ref.current) {
        const cycle1 = elapsed % 9.0;
        if (cycle1 <= 0.95) {
          const p = cycle1 / 0.95;
          const sx = hostW * (0.76 - p * 0.24);
          const sy = hostH * (0.12 + p * 0.14);
          const alpha = Math.sin(p * Math.PI) * 0.72;
          shootingStar1Ref.current.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotate(-30deg)`;
          shootingStar1Ref.current.style.opacity = alpha.toFixed(3);
        } else {
          shootingStar1Ref.current.style.opacity = '0';
        }
      }

      if (shootingStar2Ref.current) {
        const cycle2 = (elapsed + 4.3) % 11.5;
        if (cycle2 <= 0.85) {
          const p = cycle2 / 0.85;
          const sx = hostW * (0.28 + p * 0.2);
          const sy = hostH * (0.16 + p * 0.12);
          const alpha = Math.sin(p * Math.PI) * 0.58;
          shootingStar2Ref.current.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotate(208deg)`;
          shootingStar2Ref.current.style.opacity = alpha.toFixed(3);
        } else {
          shootingStar2Ref.current.style.opacity = '0';
        }
      }

      // Gentle floating & slow rotation for miniature asteroids
      MINI_ASTEROIDS.forEach((ast, idx) => {
        const el = asteroidRefs.current[idx];
        if (!el) return;
        const dy = Math.sin(elapsed * ast.floatSpeed + ast.phase) * ast.floatAmp;
        const dx = Math.cos(elapsed * ast.floatSpeed * 0.75 + ast.phase) * (ast.floatAmp * 0.5);
        const rot = elapsed * ast.rotSpeed;
        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      });

      renderer.render(scene, camera);
    };

    if (reducedMotion) {
      renderer.render(scene, camera);
      shipRefs.current.forEach((el) => {
        if (el) el.style.opacity = '0';
      });
      if (shootingStar1Ref.current) shootingStar1Ref.current.style.opacity = '0';
      if (shootingStar2Ref.current) shootingStar2Ref.current.style.opacity = '0';
    } else {
      animate();
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      else window.removeEventListener('resize', handleResize);
      if (observer) observer.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion, pointerRef]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#01050E] z-0"
    >
      {/* Deep Midnight Navy -> Luminous Electric Blue & Subtle Turquoise Atmospheric Transitions */}
      <div
        className="hero-bg-glow absolute inset-0 opacity-0"
        style={{
          background:
            'radial-gradient(ellipse 66% 56% at 50% 47%, rgba(8, 123, 255, 0.2) 0%, rgba(0, 217, 255, 0.08) 30%, rgba(6, 21, 43, 0.45) 56%, rgba(1, 5, 14, 0.98) 100%)',
        }}
      />

      {/* Soft Grazing Cosmic Sunlight-Reflection & Atmospheric Scattering Veil */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(134deg, rgba(165, 233, 255, 0.09) 0%, rgba(0, 217, 255, 0.055) 20%, rgba(8, 123, 255, 0.025) 42%, transparent 66%)',
        }}
      />

      {/* Slowly Drifting Soft Blue/Turquoise Light Blooms Behind & Around the Atomic Globe */}
      <div
        ref={ambientGlowRef}
        className="absolute inset-0 will-change-transform"
      >
        <div
          className="absolute top-[16%] left-1/2 -translate-x-1/2 w-[560px] sm:w-[760px] h-[420px] sm:h-[540px] rounded-full blur-[120px] opacity-40"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(8, 123, 255, 0.26) 0%, rgba(20, 200, 216, 0.14) 42%, transparent 74%)',
          }}
        />
        <div
          className="absolute -top-24 left-[10%] w-[480px] h-[340px] rounded-full blur-[125px] opacity-32"
          style={{
            background:
              'radial-gradient(circle, rgba(0, 217, 255, 0.2) 0%, rgba(8, 123, 255, 0.09) 52%, transparent 76%)',
          }}
        />
        <div
          className="absolute bottom-[6%] right-[6%] w-[460px] h-[340px] rounded-full blur-[130px] opacity-28"
          style={{
            background:
              'radial-gradient(circle, rgba(20, 200, 216, 0.18) 0%, rgba(8, 123, 255, 0.09) 55%, transparent 76%)',
          }}
        />
      </div>

      {/* Subtle Volumetric Light Rays Scattering Through Dark Atmosphere */}
      <div
        ref={ray1Ref}
        className="pointer-events-none absolute -top-36 -left-24 w-[420px] sm:w-[640px] h-[150%] blur-2xl opacity-10 will-change-transform mix-blend-screen"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(165, 233, 255, 0.22) 28%, rgba(0, 217, 255, 0.35) 50%, rgba(8, 123, 255, 0.16) 72%, transparent 100%)',
        }}
      />
      <div
        ref={ray2Ref}
        className="hidden sm:block pointer-events-none absolute -top-40 right-[8%] w-[300px] lg:w-[440px] h-[145%] blur-3xl opacity-8 will-change-transform mix-blend-screen"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(0, 217, 255, 0.22) 45%, rgba(8, 123, 255, 0.26) 62%, transparent 100%)',
        }}
      />

      {/* Multi-Layer Scattered Stars & Electric-Blue Particle Sprinkles */}
      {!webglFailed && (
        <div ref={canvasHostRef} className="absolute inset-0 w-full h-full opacity-95" />
      )}

      {/* Tiny Distant Shooting Stars */}
      <div
        ref={shootingStar1Ref}
        className="absolute top-0 left-0 w-12 h-[1.25px] opacity-0 will-change-transform blur-[0.2px]"
        style={{
          background:
            'linear-gradient(90deg, rgba(226,246,255,0.95) 0%, rgba(0,217,255,0.5) 40%, transparent 100%)',
        }}
      />
      <div
        ref={shootingStar2Ref}
        className="hidden sm:block absolute top-0 left-0 w-10 h-[1px] opacity-0 will-change-transform blur-[0.3px]"
        style={{
          background:
            'linear-gradient(90deg, rgba(226,246,255,0.85) 0%, rgba(8,123,255,0.45) 45%, transparent 100%)',
        }}
      />

      {/* 3 Carefully Positioned Distant Planets of Different Sizes */}
      <div
        ref={planetLayerRef}
        className="hero-planets-layer absolute inset-0 opacity-0 will-change-transform"
      >
        {/* 1. Slightly Larger Ringed Planet — Upper Right Background */}
        <div
          ref={planet1Ref}
          className="absolute top-[13%] right-[4%] sm:right-[7%] lg:right-[9%] w-20 h-20 sm:w-28 sm:h-28 lg:w-36 lg:h-36 opacity-85 will-change-transform"
        >
          <div className="absolute -inset-3 rounded-full bg-[radial-gradient(circle_at_28%_28%,rgba(165,233,255,0.22)_0%,rgba(0,217,255,0.13)_46%,transparent_72%)] blur-lg" />
          <div
            className="absolute inset-x-[-34%] top-[43%] h-[18%] rounded-[50%] border border-[#A5E9FF]/34 shadow-[0_0_10px_rgba(0,217,255,0.18)]"
            style={{ transform: 'rotate(-20deg)' }}
          />
          <div
            className="relative w-full h-full rounded-full"
            style={{
              background:
                'radial-gradient(circle at 26% 26%, rgba(165, 233, 255, 0.28) 0%, rgba(8, 123, 255, 0.34) 24%, rgba(6, 21, 43, 0.94) 50%, #01050E 82%)',
              boxShadow:
                'inset 4px 3px 12px rgba(216, 244, 255, 0.5), inset -10px -10px 22px rgba(1, 5, 14, 0.97), -4px -2px 18px rgba(0, 217, 255, 0.24)',
            }}
          />
        </div>

        {/* 2. Smaller Distant Dark Planet — Lower Left Background */}
        <div
          ref={planet2Ref}
          className="hidden sm:block absolute bottom-[14%] left-[5%] lg:left-[8%] w-14 h-14 sm:w-[72px] sm:h-[72px] lg:w-20 lg:h-20 opacity-75 blur-[0.3px] will-change-transform"
        >
          <div className="absolute -inset-2.5 rounded-full bg-[radial-gradient(circle_at_72%_26%,rgba(0,217,255,0.22)_0%,rgba(8,123,255,0.12)_48%,transparent_72%)] blur-md" />
          <div
            className="relative w-full h-full rounded-full"
            style={{
              background:
                'radial-gradient(circle at 74% 25%, rgba(165, 233, 255, 0.24) 0%, rgba(0, 217, 255, 0.28) 28%, rgba(6, 21, 43, 0.94) 48%, #01050E 80%)',
              boxShadow:
                'inset -3.5px 2.5px 9px rgba(165, 233, 255, 0.44), 3px -2px 16px rgba(0, 217, 255, 0.2)',
            }}
          />
        </div>

        {/* 3. Smallest Distant Moon — Upper Left */}
        <div
          ref={planet3Ref}
          className="absolute top-[22%] left-[8%] sm:left-[12%] w-5 h-5 sm:w-6 sm:h-6 rounded-full opacity-80 will-change-transform"
        >
          <div
            className="w-full h-full rounded-full"
            style={{
              background:
                'radial-gradient(circle at 74% 28%, rgba(226, 246, 255, 0.48) 0%, rgba(8, 123, 255, 0.26) 44%, #01050E 82%)',
              boxShadow:
                'inset -2px 1.5px 5px rgba(216, 244, 255, 0.65), 0 0 12px rgba(0, 217, 255, 0.26)',
            }}
          />
        </div>
      </div>

      {/* Miniature Sculpted 3D Asteroids (Zero Comic Outlines, Varied Depths) */}
      {MINI_ASTEROIDS.map((ast, idx) => (
        <div
          key={ast.id}
          ref={(el) => {
            asteroidRefs.current[idx] = el;
          }}
          className={`absolute ${ast.positionClass} ${ast.sizeClass} ${ast.depthClass} will-change-transform`}
        >
          <svg
            viewBox="0 0 24 24"
            className="w-full h-full drop-shadow-[0_0_5px_rgba(0,217,255,0.22)]"
          >
            <defs>
              <radialGradient id={`ast3d-${ast.id}`} cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.55" />
                <stop offset="28%" stopColor="#0E294D" />
                <stop offset="68%" stopColor="#06152B" />
                <stop offset="100%" stopColor="#020817" />
              </radialGradient>
              <linearGradient id={`astRim-${ast.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E6F8FF" stopOpacity="0.82" />
                <stop offset="42%" stopColor="#00D9FF" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#01050E" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* 3D shaded rocky volume without thick outline */}
            <path d={ast.pathD} fill={`url(#ast3d-${ast.id})`} />
            {/* Soft directional blue-cyan rim highlight */}
            <path
              d={ast.pathD}
              fill="none"
              stroke={`url(#astRim-${ast.id})`}
              strokeWidth="0.65"
            />
            {/* Subtle surface ridge */}
            <path
              d={ast.ridgeD}
              fill="none"
              stroke="#A5E9FF"
              strokeOpacity="0.16"
              strokeWidth="0.55"
              strokeLinecap="round"
            />
            {/* Softly recessed craters */}
            {ast.craters.map((c, cIdx) => (
              <circle
                key={cIdx}
                cx={c.cx}
                cy={c.cy}
                r={c.r}
                fill="#020817"
                fillOpacity="0.5"
              />
            ))}
          </svg>
        </div>
      ))}

      {/* Miniature Stylized 3D Spacecraft Collectible Models */}
      {MINI_SHIPS.map((ship, idx) => (
        <div
          key={ship.id}
          ref={(el) => {
            shipRefs.current[idx] = el;
          }}
          className={`absolute top-0 left-0 ${ship.sizeClass} ${ship.depthClass} opacity-0 will-change-transform`}
        >
          <svg viewBox="0 0 36 20" className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id={`hullTop-${ship.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.7" />
                <stop offset="45%" stopColor="#0B2244" />
                <stop offset="100%" stopColor="#020817" />
              </linearGradient>
              <linearGradient id={`hullWing-${ship.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0E294D" />
                <stop offset="100%" stopColor="#020817" />
              </linearGradient>
              <linearGradient id={`thruster-${ship.id}`} x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#00D9FF" stopOpacity="0" />
                <stop offset="65%" stopColor="#087BFF" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#D8F4FF" stopOpacity="0.9" />
              </linearGradient>
            </defs>

            {/* Soft cyan-blue dual ion thruster wakes */}
            <ellipse cx="2" cy="7.5" rx="8.5" ry="1.05" fill={`url(#thruster-${ship.id})`} />
            <ellipse cx="2" cy="12.5" rx="8.5" ry="1.05" fill={`url(#thruster-${ship.id})`} />

            {/* Swept delta wing silhouette & rear engine nacelles */}
            <path d="M9 10 L13 3.2 L20 6.8 L34 10 L20 13.2 L13 16.8 Z" fill={`url(#hullWing-${ship.id})`} />
            <rect x="8.5" y="6.3" width="5.5" height="2.4" rx="1" fill="#0B2244" />
            <rect x="8.5" y="11.3" width="5.5" height="2.4" rx="1" fill="#0B2244" />

            {/* Sculpted 3D fuselage spine */}
            <path
              d="M11 10 C13 7.6 22 7.4 34 10 C22 12.6 13 12.4 11 10 Z"
              fill={`url(#hullTop-${ship.id})`}
            />

            {/* Subtle top hull specular highlight */}
            <path
              d="M13 8.4 Q22 7.8 31.5 9.7"
              fill="none"
              stroke="#A5E9FF"
              strokeOpacity="0.48"
              strokeWidth="0.6"
              strokeLinecap="round"
            />

            {/* Miniature glowing canopy dome */}
            <ellipse cx="23.5" cy="9.8" rx="3" ry="1.15" fill="#00D9FF" fillOpacity="0.65" />

            {/* Twin cyan-blue engine lights */}
            <circle cx="8.6" cy="7.5" r="1.1" fill="#00D9FF" fillOpacity="0.9" />
            <circle cx="8.6" cy="12.5" r="1.1" fill="#00D9FF" fillOpacity="0.9" />
            <circle cx="8.6" cy="7.5" r="0.5" fill="#E6F8FF" />
            <circle cx="8.6" cy="12.5" r="0.5" fill="#E6F8FF" />
          </svg>
        </div>
      ))}
    </div>
  );
};
