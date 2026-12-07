import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface DataWaveProps {
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

export const DataWave: React.FC<DataWaveProps> = ({ reducedMotion, pointerRef }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 280;
    const isMobile = width < 640;
    const isTablet = width >= 640 && width < 1024;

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

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / Math.max(1, height), 0.1, 60);
    camera.position.set(0, 2.3, 7.6);
    camera.lookAt(0, 0.25, 0);

    // Multi-depth sine-wave particle grid (computed entirely in GPU vertex shader)
    const cols = isMobile ? 44 : isTablet ? 70 : 96;
    const rows = isMobile ? 18 : isTablet ? 26 : 34;
    const total = cols * rows;

    const positions = new Float32Array(total * 3);
    const gridUv = new Float32Array(total * 2);
    const spanX = isMobile ? 12 : 19;
    const spanZ = 9.5;

    let idx = 0;
    for (let r = 0; r < rows; r++) {
      const nz = r / Math.max(1, rows - 1);
      const z = (nz - 0.5) * spanZ;
      for (let c = 0; c < cols; c++) {
        const nx = c / Math.max(1, cols - 1);
        const x = (nx - 0.5) * spanX;
        positions[idx * 3] = x;
        positions[idx * 3 + 1] = 0;
        positions[idx * 3 + 2] = z;
        gridUv[idx * 2] = nx;
        gridUv[idx * 2 + 1] = nz;
        idx++;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aGridUv', new THREE.BufferAttribute(gridUv, 2));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uPixelRatio: { value: dpr },
        uCyan: { value: new THREE.Color('#00DFFF') },
        uBlue: { value: new THREE.Color('#086BFF') },
        uIce: { value: new THREE.Color('#A5E9FF') },
      },
      vertexShader: `
        attribute vec2 aGridUv;
        uniform float uTime;
        uniform vec2 uPointer;
        uniform float uPixelRatio;
        varying float vCrest;
        varying float vFade;

        void main() {
          vec3 pos = position;

          float wave1 = sin(pos.x * 0.52 + uTime * 0.72) * 0.42;
          float wave2 = cos(pos.z * 0.75 - uTime * 0.54) * 0.28;
          float wave3 = sin((pos.x + pos.z) * 0.38 + uTime * 0.42) * 0.2;
          float pointerInfluence = (uPointer.x * 0.16) * cos(pos.x * 0.35);

          pos.y = wave1 + wave2 + wave3 + pointerInfluence;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          vCrest = smoothstep(-0.55, 0.75, pos.y);
          float edgeX = smoothstep(0.0, 0.16, aGridUv.x) * (1.0 - smoothstep(0.84, 1.0, aGridUv.x));
          float edgeZ = smoothstep(0.0, 0.22, aGridUv.y) * (1.0 - smoothstep(0.75, 1.0, aGridUv.y));
          vFade = edgeX * edgeZ * mix(0.28, 0.78, vCrest);

          gl_PointSize = (mix(7.0, 12.5, vCrest) * uPixelRatio) / max(1.0, -mvPosition.z);
        }
      `,
      fragmentShader: `
        uniform vec3 uCyan;
        uniform vec3 uBlue;
        uniform vec3 uIce;
        varying float vCrest;
        varying float vFade;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;

          float soft = smoothstep(0.5, 0.08, d);
          vec3 col = mix(uBlue, uCyan, vCrest);
          col = mix(col, uIce, pow(vCrest, 2.0) * 0.35);

          gl_FragColor = vec4(col, soft * vFade);
        }
      `,
    });

    const wavePoints = new THREE.Points(geo, mat);
    scene.add(wavePoints);

    const handleResize = () => {
      if (!container) return;
      const nextW = container.clientWidth || window.innerWidth;
      const nextH = container.clientHeight || 280;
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

      mat.uniforms.uTime.value = clock.getElapsedTime();
      mat.uniforms.uPointer.value.x += (pointerRef.current.x - mat.uniforms.uPointer.value.x) * 0.04;
      mat.uniforms.uPointer.value.y += (pointerRef.current.y - mat.uniforms.uPointer.value.y) * 0.04;

      renderer.render(scene, camera);
    };

    if (reducedMotion) {
      renderer.render(scene, camera);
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
      className="pointer-events-none absolute inset-x-0 bottom-0 h-52 sm:h-64 lg:h-72 overflow-hidden"
    >
      {/* Subtle bottom horizon vignette without creating a mid-screen seam */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#030817]/80 via-transparent to-transparent z-10" />
      {webglFailed ? (
        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="w-full h-full opacity-55"
        >
          <path
            d="M0,150 C280,85 520,210 760,165 C1000,120 1220,195 1440,95"
            fill="none"
            stroke="#00DFFF"
            strokeWidth="1.5"
            strokeDasharray="3 8"
          />
          <path
            d="M0,185 C310,125 560,225 820,180 C1060,140 1260,210 1440,145"
            fill="none"
            stroke="#086BFF"
            strokeWidth="1.2"
            strokeDasharray="2 10"
          />
        </svg>
      ) : (
        <div ref={containerRef} className="w-full h-full opacity-85" />
      )}
    </div>
  );
};
