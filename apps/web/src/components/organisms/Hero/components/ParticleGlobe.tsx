import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface ParticleGlobeProps {
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

interface UniformEdge {
  start: THREE.Vector3;
  end: THREE.Vector3;
  speed: number;
  phase: number;
}

/**
 * Extracts deduplicated uniform geodesic vertices & edges from an icosahedron subdivision
 * so every node and connecting bond is evenly distributed across the sphere.
 */
function buildUniformGeodesicSphere(radius: number, detail: number): {
  nodes: THREE.Vector3[];
  edges: UniformEdge[];
} {
  const ico = new THREE.IcosahedronGeometry(radius, detail);
  const posAttr = ico.getAttribute('position');

  const nodeMap = new Map<string, number>();
  const nodes: THREE.Vector3[] = [];
  const edgeSet = new Set<string>();
  const edges: UniformEdge[] = [];

  const getIndex = (x: number, y: number, z: number): number => {
    const key = `${Math.round(x * 1000)}_${Math.round(y * 1000)}_${Math.round(z * 1000)}`;
    const existing = nodeMap.get(key);
    if (existing !== undefined) return existing;
    const idx = nodes.length;
    nodes.push(new THREE.Vector3(x, y, z));
    nodeMap.set(key, idx);
    return idx;
  };

  const addEdge = (iA: number, iB: number, edgeOrder: number) => {
    const lo = Math.min(iA, iB);
    const hi = Math.max(iA, iB);
    const key = `${lo}_${hi}`;
    if (edgeSet.has(key)) return;
    edgeSet.add(key);
    edges.push({
      start: nodes[lo],
      end: nodes[hi],
      speed: 0.45 + (edgeOrder % 5) * 0.08,
      phase: (edgeOrder * 0.17) % 1,
    });
  };

  for (let i = 0; i < posAttr.count; i += 3) {
    const a = getIndex(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
    const b = getIndex(posAttr.getX(i + 1), posAttr.getY(i + 1), posAttr.getZ(i + 1));
    const c = getIndex(posAttr.getX(i + 2), posAttr.getY(i + 2), posAttr.getZ(i + 2));

    addEdge(a, b, edges.length);
    addEdge(b, c, edges.length);
    addEdge(c, a, edges.length);
  }

  ico.dispose();
  return { nodes, edges };
}

/**
 * Generates uniform Fibonacci-lattice points for subtle inner spherical particle depth.
 */
function createFibonacciShell(count: number, radius: number): Float32Array {
  const positions = new Float32Array(count * 3);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / Math.max(1, count - 1)) * 2;
    const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    positions[i * 3] = Math.cos(theta) * rAtY * radius;
    positions[i * 3 + 1] = y * radius;
    positions[i * 3 + 2] = Math.sin(theta) * rAtY * radius;
  }

  return positions;
}

export const ParticleGlobe: React.FC<ParticleGlobeProps> = ({ reducedMotion, pointerRef }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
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
        antialias: !isMobile && !isLowPower,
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
    const camera = new THREE.PerspectiveCamera(44, width / Math.max(1, height), 0.1, 100);
    camera.position.set(0, 0, isMobile ? 6.8 : isTablet ? 6.0 : 5.4);

    const globeGroup = new THREE.Group();
    globeGroup.rotation.z = 0.14;
    globeGroup.rotation.x = 0.16;
    scene.add(globeGroup);

    // ~18% smaller scale so the entire globe & orbital rings stay contained inside the hero
    const radius = isMobile ? 1.38 : isTablet ? 1.62 : 1.82;
    const disposableGeos: THREE.BufferGeometry[] = [];
    const disposableMats: THREE.Material[] = [];

    // =========================================================================
    // 1. UNIFORM GEODESIC MOLECULAR GLOBE (Evenly Distributed Nodes & Mesh)
    // =========================================================================
    // Detail 2 produces 162 uniform geodesic vertices & 480 consistent connecting bonds
    const { nodes, edges } = buildUniformGeodesicSphere(radius, 2);

    // Consistent thin cyan-blue connecting lines forming the interconnected mesh
    const edgeCoords = new Float32Array(edges.length * 6);
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      edgeCoords[i * 6] = e.start.x;
      edgeCoords[i * 6 + 1] = e.start.y;
      edgeCoords[i * 6 + 2] = e.start.z;
      edgeCoords[i * 6 + 3] = e.end.x;
      edgeCoords[i * 6 + 4] = e.end.y;
      edgeCoords[i * 6 + 5] = e.end.z;
    }

    const meshGeo = new THREE.BufferGeometry();
    meshGeo.setAttribute('position', new THREE.BufferAttribute(edgeCoords, 3));
    const meshMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#00B8FF'),
      transparent: true,
      opacity: reducedMotion ? 0.24 : 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    globeGroup.add(new THREE.LineSegments(meshGeo, meshMat));
    disposableGeos.push(meshGeo);
    disposableMats.push(meshMat);

    // Subtle inner uniform particle layer for rich scientific depth
    const innerCount = isMobile || isLowPower ? 520 : isTablet ? 900 : 1200;
    const innerPos = createFibonacciShell(innerCount, radius * 0.985);
    const innerSeeds = new Float32Array(innerCount);
    for (let i = 0; i < innerCount; i++) {
      innerSeeds[i] = (i * 0.6180339887) % 1;
    }

    const innerGeo = new THREE.BufferGeometry();
    innerGeo.setAttribute('position', new THREE.BufferAttribute(innerPos, 3));
    innerGeo.setAttribute('aSeed', new THREE.BufferAttribute(innerSeeds, 1));
    const innerMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uForm: { value: reducedMotion ? 1 : 0 },
        uPixelRatio: { value: dpr },
        uBlue: { value: new THREE.Color('#087BFF') },
        uCyan: { value: new THREE.Color('#00D9FF') },
      },
      vertexShader: `
        attribute float aSeed;
        uniform float uTime;
        uniform float uForm;
        uniform float uPixelRatio;
        varying float vAlpha;
        varying float vMix;

        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          float depthFade = smoothstep(-7.8, -2.5, mvPosition.z);
          float pulse = 0.8 + 0.2 * sin(uTime * 1.1 + aSeed * 6.2831);
          vAlpha = mix(0.12, 0.42, depthFade) * pulse * uForm;
          vMix = aSeed;
          gl_PointSize = (mix(4.5, 8.0, aSeed) * uPixelRatio) / max(1.0, -mvPosition.z);
        }
      `,
      fragmentShader: `
        uniform vec3 uBlue;
        uniform vec3 uCyan;
        varying float vAlpha;
        varying float vMix;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;
          float soft = smoothstep(0.5, 0.08, d);
          gl_FragColor = vec4(mix(uBlue, uCyan, vMix), soft * vAlpha);
        }
      `,
    });
    globeGroup.add(new THREE.Points(innerGeo, innerMat));
    disposableGeos.push(innerGeo);
    disposableMats.push(innerMat);

    // =========================================================================
    // 2. UNIFORM SPHERICAL NODES & BRIGHT CYAN GLOWING CONNECTION POINTS
    // =========================================================================
    const nodeSphereGeo = new THREE.SphereGeometry(isMobile ? 0.02 : 0.022, 12, 12);
    disposableGeos.push(nodeSphereGeo);

    const nodeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#A5E9FF'),
      transparent: true,
      opacity: reducedMotion ? 0.88 : 0,
    });
    disposableMats.push(nodeMat);

    const nodeInstanced = new THREE.InstancedMesh(nodeSphereGeo, nodeMat, nodes.length);
    const dummy = new THREE.Object3D();
    nodes.forEach((n, idx) => {
      dummy.position.copy(n);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      nodeInstanced.setMatrixAt(idx, dummy.matrix);
    });
    nodeInstanced.instanceMatrix.needsUpdate = true;
    globeGroup.add(nodeInstanced);

    // Bright glowing cyan halos + subtle blinking on selected connection nodes
    const nodeHaloPos = new Float32Array(nodes.length * 3);
    const nodeSeeds = new Float32Array(nodes.length);
    const nodeBlink = new Float32Array(nodes.length);

    nodes.forEach((n, i) => {
      nodeHaloPos[i * 3] = n.x;
      nodeHaloPos[i * 3 + 1] = n.y;
      nodeHaloPos[i * 3 + 2] = n.z;
      nodeSeeds[i] = ((i * 31.7) % 100) / 100;
      nodeBlink[i] = i % 3 === 0 ? 1.0 : 0.2;
    });

    const nodeHaloGeo = new THREE.BufferGeometry();
    nodeHaloGeo.setAttribute('position', new THREE.BufferAttribute(nodeHaloPos, 3));
    nodeHaloGeo.setAttribute('aSeed', new THREE.BufferAttribute(nodeSeeds, 1));
    nodeHaloGeo.setAttribute('aBlink', new THREE.BufferAttribute(nodeBlink, 1));

    const nodeHaloMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uForm: { value: reducedMotion ? 1 : 0 },
        uPixelRatio: { value: dpr },
        uCyan: { value: new THREE.Color('#00D9FF') },
        uSoftWhite: { value: new THREE.Color('#E6F8FF') },
      },
      vertexShader: `
        attribute float aSeed;
        attribute float aBlink;
        uniform float uTime;
        uniform float uForm;
        uniform float uPixelRatio;
        varying float vAlpha;
        varying float vGlow;

        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          float wave = 0.5 + 0.5 * sin(uTime * (1.2 + aSeed * 1.4) + aSeed * 18.0);
          float blink = mix(0.75, 0.28 + 0.72 * pow(wave, 1.8), aBlink);
          float depthFade = smoothstep(-7.6, -2.4, mvPosition.z);

          vGlow = blink;
          vAlpha = mix(0.22, 0.96, depthFade) * blink * uForm;
          gl_PointSize = (mix(18.0, 34.0, blink) * uPixelRatio) / max(1.0, -mvPosition.z);
        }
      `,
      fragmentShader: `
        uniform vec3 uCyan;
        uniform vec3 uSoftWhite;
        varying float vAlpha;
        varying float vGlow;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;
          float aura = pow(smoothstep(0.5, 0.04, d), 1.8);
          float core = smoothstep(0.18, 0.0, d);
          vec3 col = mix(uCyan, uSoftWhite, clamp(core + vGlow * 0.35, 0.0, 1.0));
          gl_FragColor = vec4(col, (aura * 0.55 + core * 0.7) * vAlpha);
        }
      `,
    });

    globeGroup.add(new THREE.Points(nodeHaloGeo, nodeHaloMat));
    disposableGeos.push(nodeHaloGeo);
    disposableMats.push(nodeHaloMat);

    // =========================================================================
    // 3. TRAVELLING LIGHT PULSES ALONG NETWORK MESH EDGES
    // =========================================================================
    const activePulseEdges = edges.filter((_, idx) => idx % (isMobile ? 14 : 9) === 0);
    const pulseTrailLen = 6;
    const pulseTotal = Math.max(1, activePulseEdges.length * pulseTrailLen);
    const pulsePos = new Float32Array(pulseTotal * 3);
    const pulseInt = new Float32Array(pulseTotal);

    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3));
    pulseGeo.setAttribute('aIntensity', new THREE.BufferAttribute(pulseInt, 1));

    const pulseMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uForm: { value: reducedMotion ? 1 : 0 },
        uPixelRatio: { value: dpr },
        uCyan: { value: new THREE.Color('#00D9FF') },
        uSoftWhite: { value: new THREE.Color('#E6F8FF') },
      },
      vertexShader: `
        attribute float aIntensity;
        uniform float uForm;
        uniform float uPixelRatio;
        varying float vInt;

        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          float depthFade = smoothstep(-7.6, -2.4, mvPosition.z);
          vInt = aIntensity * depthFade * uForm;
          gl_PointSize = (mix(7.0, 22.0, aIntensity) * uPixelRatio) / max(1.0, -mvPosition.z);
        }
      `,
      fragmentShader: `
        uniform vec3 uCyan;
        uniform vec3 uSoftWhite;
        varying float vInt;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;
          float glow = smoothstep(0.5, 0.04, d);
          vec3 col = mix(uCyan, uSoftWhite, pow(vInt, 1.8) * 0.72);
          gl_FragColor = vec4(col, glow * vInt);
        }
      `,
    });

    globeGroup.add(new THREE.Points(pulseGeo, pulseMat));
    disposableGeos.push(pulseGeo);
    disposableMats.push(pulseMat);

    const updateMeshPulses = (elapsed: number) => {
      if (activePulseEdges.length === 0) return;
      const posAttr = pulseGeo.getAttribute('position') as THREE.BufferAttribute;
      const intAttr = pulseGeo.getAttribute('aIntensity') as THREE.BufferAttribute;
      const tmp = new THREE.Vector3();

      for (let e = 0; e < activePulseEdges.length; e++) {
        const edge = activePulseEdges[e];
        const cycle = (elapsed * edge.speed + edge.phase) % 2.2;
        const isActive = cycle <= 1.0;

        for (let step = 0; step < pulseTrailLen; step++) {
          const idx = e * pulseTrailLen + step;
          if (!isActive) {
            intAttr.setX(idx, 0);
            continue;
          }
          const t = Math.max(0, cycle - step * 0.045);
          tmp.copy(edge.start).lerp(edge.end, t);
          posAttr.setXYZ(idx, tmp.x, tmp.y, tmp.z);
          intAttr.setX(idx, Math.pow(1 - step / pulseTrailLen, 1.8) * Math.sin(t * Math.PI));
        }
      }

      posAttr.needsUpdate = true;
      intAttr.needsUpdate = true;
    };

    updateMeshPulses(0.45);

    // =========================================================================
    // 4. SMOOTH CURVED ORBITAL RINGS AROUND THE GLOBE
    // =========================================================================
    interface OrbitConfig {
      rotX: number;
      rotY: number;
      rotZ: number;
      rx: number;
      rz: number;
      ringSpeedY: number;
      signalCount: number;
      signalSpeed: number;
      color: string;
      opacity: number;
    }

    const orbitConfigs: OrbitConfig[] = isMobile
      ? [
          {
            rotX: 1.08,
            rotY: 0.2,
            rotZ: 0.42,
            rx: radius * 1.3,
            rz: radius * 1.06,
            ringSpeedY: 0.032,
            signalCount: 2,
            signalSpeed: 0.4,
            color: '#00D9FF',
            opacity: 0.34,
          },
          {
            rotX: -0.96,
            rotY: -0.25,
            rotZ: -0.5,
            rx: radius * 1.38,
            rz: radius * 1.04,
            ringSpeedY: -0.025,
            signalCount: 2,
            signalSpeed: -0.34,
            color: '#087BFF',
            opacity: 0.3,
          },
        ]
      : [
          {
            rotX: 1.12,
            rotY: 0.16,
            rotZ: 0.38,
            rx: radius * 1.28,
            rz: radius * 1.08,
            ringSpeedY: 0.03,
            signalCount: 2,
            signalSpeed: 0.42,
            color: '#00D9FF',
            opacity: 0.36,
          },
          {
            rotX: -1.02,
            rotY: -0.22,
            rotZ: -0.46,
            rx: radius * 1.36,
            rz: radius * 1.05,
            ringSpeedY: -0.024,
            signalCount: 2,
            signalSpeed: -0.36,
            color: '#087BFF',
            opacity: 0.32,
          },
          {
            rotX: 0.42,
            rotY: 0.38,
            rotZ: 1.06,
            rx: radius * 1.44,
            rz: radius * 1.1,
            ringSpeedY: 0.02,
            signalCount: 2,
            signalSpeed: 0.32,
            color: '#A5E9FF',
            opacity: 0.24,
          },
          {
            rotX: 1.48,
            rotY: 0.1,
            rotZ: 0.05,
            rx: radius * 1.18,
            rz: radius * 1.16,
            ringSpeedY: -0.018,
            signalCount: 1,
            signalSpeed: 0.28,
            color: '#00D9FF',
            opacity: 0.22,
          },
        ];

    interface OrbitRuntime {
      group: THREE.Group;
      ringMat: THREE.LineBasicMaterial;
      targetOpacity: number;
      ringSpeedY: number;
      rx: number;
      rz: number;
      signalCount: number;
      signalSpeed: number;
      trailGeo: THREE.BufferGeometry;
      trailMat: THREE.ShaderMaterial;
    }

    const orbitRuntimes: OrbitRuntime[] = [];
    const orbitTrailLen = 12;

    orbitConfigs.forEach((cfg, idx) => {
      const orbitGroup = new THREE.Group();
      orbitGroup.rotation.set(cfg.rotX, cfg.rotY, cfg.rotZ);

      const segs = 128;
      const ringPts: THREE.Vector3[] = [];
      for (let s = 0; s < segs; s++) {
        const a = (s / segs) * Math.PI * 2;
        ringPts.push(new THREE.Vector3(Math.cos(a) * cfg.rx, 0, Math.sin(a) * cfg.rz));
      }

      const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
      const ringMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(cfg.color),
        transparent: true,
        opacity: reducedMotion ? cfg.opacity : 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      orbitGroup.add(new THREE.LineLoop(ringGeo, ringMat));
      disposableGeos.push(ringGeo);
      disposableMats.push(ringMat);

      const ptsTotal = cfg.signalCount * orbitTrailLen;
      const tPos = new Float32Array(ptsTotal * 3);
      const tInt = new Float32Array(ptsTotal);
      const trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
      trailGeo.setAttribute('aIntensity', new THREE.BufferAttribute(tInt, 1));

      const trailMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uForm: { value: reducedMotion ? 1 : 0 },
          uPixelRatio: { value: dpr },
          uCyan: { value: new THREE.Color('#00D9FF') },
          uSoftWhite: { value: new THREE.Color('#E6F8FF') },
        },
        vertexShader: `
          attribute float aIntensity;
          uniform float uForm;
          uniform float uPixelRatio;
          varying float vInt;

          void main() {
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mvPosition;
            float depthFade = smoothstep(-8.2, -2.3, mvPosition.z);
            vInt = aIntensity * depthFade * uForm;
            gl_PointSize = (mix(7.5, 24.0, aIntensity) * uPixelRatio) / max(1.0, -mvPosition.z);
          }
        `,
        fragmentShader: `
          uniform vec3 uCyan;
          uniform vec3 uSoftWhite;
          varying float vInt;

          void main() {
            vec2 uv = gl_PointCoord - vec2(0.5);
            float d = length(uv);
            if (d > 0.5) discard;
            float glow = smoothstep(0.5, 0.04, d);
            vec3 col = mix(uCyan, uSoftWhite, pow(vInt, 1.7) * 0.72);
            gl_FragColor = vec4(col, glow * vInt);
          }
        `,
      });

      orbitGroup.add(new THREE.Points(trailGeo, trailMat));
      disposableGeos.push(trailGeo);
      disposableMats.push(trailMat);
      scene.add(orbitGroup);

      orbitRuntimes.push({
        group: orbitGroup,
        ringMat,
        targetOpacity: cfg.opacity,
        ringSpeedY: cfg.ringSpeedY,
        rx: cfg.rx,
        rz: cfg.rz,
        signalCount: cfg.signalCount,
        signalSpeed: cfg.signalSpeed,
        trailGeo,
        trailMat,
      });

      const posAttr = trailGeo.getAttribute('position') as THREE.BufferAttribute;
      const intAttr = trailGeo.getAttribute('aIntensity') as THREE.BufferAttribute;
      const dir = cfg.signalSpeed >= 0 ? 1 : -1;
      for (let sig = 0; sig < cfg.signalCount; sig++) {
        const baseA = (sig / cfg.signalCount) * Math.PI * 2 + idx * 0.85;
        for (let step = 0; step < orbitTrailLen; step++) {
          const pIdx = sig * orbitTrailLen + step;
          const a = baseA - dir * step * 0.036;
          posAttr.setXYZ(pIdx, Math.cos(a) * cfg.rx, 0, Math.sin(a) * cfg.rz);
          intAttr.setX(pIdx, Math.pow(1 - step / orbitTrailLen, 1.9));
        }
      }
      posAttr.needsUpdate = true;
      intAttr.needsUpdate = true;
    });

    const updateOrbitSignals = (elapsed: number) => {
      for (let r = 0; r < orbitRuntimes.length; r++) {
        const rt = orbitRuntimes[r];
        const posAttr = rt.trailGeo.getAttribute('position') as THREE.BufferAttribute;
        const intAttr = rt.trailGeo.getAttribute('aIntensity') as THREE.BufferAttribute;
        const dir = rt.signalSpeed >= 0 ? 1 : -1;

        for (let sig = 0; sig < rt.signalCount; sig++) {
          const baseA = (sig / rt.signalCount) * Math.PI * 2 + r * 0.85 + elapsed * rt.signalSpeed;
          for (let step = 0; step < orbitTrailLen; step++) {
            const pIdx = sig * orbitTrailLen + step;
            const a = baseA - dir * step * 0.036;
            posAttr.setXYZ(pIdx, Math.cos(a) * rt.rx, 0, Math.sin(a) * rt.rz);
            intAttr.setX(pIdx, Math.pow(1 - step / orbitTrailLen, 1.9));
          }
        }
        posAttr.needsUpdate = true;
        intAttr.needsUpdate = true;
      }
    };

    // =========================================================================
    // 5. RESIZE, VISIBILITY & LIFECYCLE LOOP
    // =========================================================================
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
    let formProgress = reducedMotion ? 1 : 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isInView || document.hidden) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      if (!reducedMotion && formProgress < 1) {
        formProgress = Math.min(1, formProgress + delta * 0.72);
      }

      meshMat.opacity = formProgress * 0.24;
      nodeMat.opacity = formProgress * 0.88;
      innerMat.uniforms.uTime.value = elapsed;
      innerMat.uniforms.uForm.value = formProgress;
      nodeHaloMat.uniforms.uTime.value = elapsed;
      nodeHaloMat.uniforms.uForm.value = formProgress;
      pulseMat.uniforms.uForm.value = formProgress;

      if (!reducedMotion) {
        // Slow 3D globe rotation
        globeGroup.rotation.y += delta * 0.055;

        const targetRotX = 0.16 + pointerRef.current.y * 0.12;
        const targetPosX = pointerRef.current.x * 0.16;
        globeGroup.rotation.x += (targetRotX - globeGroup.rotation.x) * 0.04;
        globeGroup.position.x += (targetPosX - globeGroup.position.x) * 0.04;

        updateMeshPulses(elapsed);
        updateOrbitSignals(elapsed);

        orbitRuntimes.forEach((rt) => {
          rt.group.rotation.y += delta * rt.ringSpeedY;
          rt.ringMat.opacity = formProgress * rt.targetOpacity;
          rt.trailMat.uniforms.uForm.value = formProgress;
        });
      }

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
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion, pointerRef]);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <div className="w-[340px] h-[340px] sm:w-[500px] sm:h-[500px] rounded-full border border-[#00D9FF]/25 bg-[radial-gradient(circle,rgba(8,123,255,0.2)_0%,rgba(0,217,255,0.06)_48%,transparent_72%)]" />
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden z-10">
      {/* Soft Blue Illumination Behind the DataXscape Logo */}
      <div
        aria-hidden="true"
        className="absolute w-[320px] h-[320px] sm:w-[490px] sm:h-[490px] lg:w-[600px] lg:h-[600px] rounded-full bg-[radial-gradient(circle,rgba(8,123,255,0.2)_0%,rgba(0,217,255,0.08)_44%,transparent_72%)] blur-3xl"
      />
      {/* Uniform Spherical 3D Molecular Globe Canvas */}
      <div ref={containerRef} aria-hidden="true" className="relative w-full h-full opacity-95" />
      {/* Subtle Readability Veil Keeping DataXscape Logo & Text Crisp */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(2,8,23,0.46)_0%,rgba(2,8,23,0.16)_46%,transparent_74%)]"
      />
    </div>
  );
};
