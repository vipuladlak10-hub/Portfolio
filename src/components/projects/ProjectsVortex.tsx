import { ArrowUpRight, ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  buildVortexSpecs,
  renderVortexCardCanvas,
  renderVortexTailCanvas,
  type VortexProjectSpec,
} from '@/components/projects/vortexCardArt';
import { profileConfig } from '@/config/profile';
import { useTheme } from '@/hooks/useTheme';
import type { ProjectItem } from '@/types/projects';
import '@/styles/projects-vortex.css';

interface ProjectsVortexProps {
  projects: ProjectItem[];
  onOpenFullCaseStudy: (projectId: string) => void;
  fullModalOpen: boolean;
}

const BG_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

const BG_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uRes;
  uniform vec2 uCore;
  uniform float uSpin;
  uniform float uDisp;
  uniform float uTravel;
  uniform float uOpen;
  uniform float uTime;
  uniform float uLight;
  uniform vec3 uStage;
  uniform vec3 uAccent;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec2 px = vUv * uRes;
    vec2 p = (px - uCore) / max(1.0, uRes.y);
    float r = length(p);
    float a = atan(p.y, p.x);
    float aspect = uRes.x / max(1.0, uRes.y);

    float vig = smoothstep(1.3, 0.15, length((vUv - 0.5) * vec2(aspect, 1.0)));
    float S = uSpin * 2.0 + uDisp * 0.15;
    float rayWave = (0.5 + 0.5 * sin(9.0 * a + 2.0 * S)) * (0.5 + 0.5 * sin(23.0 * a - 3.0 * S + 1.7));
    float rays = pow(rayWave, 3.0) * exp(-2.4 * r) * smoothstep(0.0, 0.14, r);
    float ringBase = 1.0 - abs(fract(log(r + 0.001) * 2.4 - uTravel) - 0.5) * 2.0;
    float rings = pow(clamp(ringBase, 0.0, 1.0), 22.0) * smoothstep(0.06, 0.35, r) * exp(-1.1 * r);
    float halo = exp(-5.2 * r);
    float core = exp(-260.0 * r * r);
    vec3 tint = mix(vec3(1.0, 0.96, 0.95), uAccent, 0.5);

    vec3 darkCol = uStage * mix(0.5, 1.0, vig)
      + tint * (halo * 0.26 + rays * 0.15)
      + vec3(1.0) * rings * 0.04
      + vec3(1.0, 0.97, 0.96) * core * 0.72;
    darkCol *= (1.0 - uOpen * 0.6);

    vec3 lightCol = uStage * mix(0.9, 1.0, vig);
    lightCol = mix(lightCol, mix(vec3(1.0), uAccent, 0.2), halo * 0.3);
    lightCol += vec3(1.0) * (rays * 0.09 + core * 0.3) - vec3(0.025) * rings;
    lightCol = mix(lightCol, vec3(0.955, 0.95, 0.94), uOpen * 0.55);

    vec3 col = mix(darkCol, lightCol, uLight);
    float n = (hash12(px + fract(uTime * 17.3) * 100.0) - 0.5) * mix(0.04, 0.028, uLight);
    col += vec3(n);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const CARD_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vPosW = wp.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const CARD_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;

  uniform sampler2D uMap;
  uniform vec3 uCardColor;
  uniform vec3 uStage;
  uniform vec3 uCorePos;
  uniform vec3 uLitColor;
  uniform float uAlpha;
  uniform float uFog;
  uniform float uHover;
  uniform float uGlint;

  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    vec2 cardP = (vUv - 0.5) * vec2(2.5, 1.5625);
    float d = sdRoundBox(cardP, vec2(1.25, 0.78125), 0.085);
    float aa = max(0.001, fwidth(d) * 1.2);
    float cov = 1.0 - smoothstep(-aa, aa, d);
    if (cov < 0.002 || uAlpha < 0.002) discard;

    vec3 N = normalize(gl_FrontFacing ? vNormalW : -vNormalW);
    vec3 V = normalize(cameraPosition - vPosW);
    vec3 L = normalize(uCorePos - vPosW);

    vec3 baseCol = gl_FrontFacing ? texture2D(uMap, vUv).rgb : (uCardColor * 0.58);
    float facing = clamp(dot(N, V), 0.0, 1.0);
    float lambert = clamp(dot(N, L), 0.0, 1.0);
    float edgeGlow = smoothstep(-0.05, 0.0, d);
    float fresnel = pow(1.0 - facing, 3.0);

    vec3 col = baseCol * (0.84 + 0.16 * facing);
    col += uLitColor * (edgeGlow * 0.3 + fresnel * 0.22) * (0.35 + lambert);

    if (uGlint > -0.4 && uGlint < 1.6) {
      float g = vUv.x * 0.85 + vUv.y * 0.4 - uGlint;
      col += uLitColor * 0.2 * exp(-60.0 * g * g);
    }

    col += vec3(0.035) * uHover;
    col = mix(col, uStage, clamp(uFog, 0.0, 1.0));

    gl_FragColor = vec4(col, cov * uAlpha);
  }
`;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

function bendCardGeometry(geom: THREE.PlaneGeometry, k: number) {
  const pos = geom.attributes.position as THREE.BufferAttribute;
  const norm = geom.attributes.normal as THREE.BufferAttribute;
  const baseX = (geom.userData.baseX as Float32Array) ?? new Float32Array(pos.count);
  if (!geom.userData.baseX) {
    for (let i = 0; i < pos.count; i++) baseX[i] = pos.getX(i);
    geom.userData.baseX = baseX;
  }

  if (Math.abs(k) < 1e-4) {
    for (let i = 0; i < pos.count; i++) {
      pos.setX(i, baseX[i]);
      pos.setZ(i, 0);
      norm.setXYZ(i, 0, 0, 1);
    }
  } else {
    const invK = 1 / k;
    for (let i = 0; i < pos.count; i++) {
      const x = baseX[i];
      const ang = x * k;
      const s = Math.sin(ang);
      const c = Math.cos(ang);
      pos.setX(i, s * invK);
      pos.setZ(i, (1 - c) * invK);
      norm.setXYZ(i, -s, 0, c);
    }
  }
  pos.needsUpdate = true;
  norm.needsUpdate = true;
}

function useCountUpText(rawValue: string, triggerKey: string, reducedMotion: boolean) {
  const [display, setDisplay] = useState(rawValue);

  useEffect(() => {
    const match = rawValue.match(/^([^0-9]*)([0-9][0-9,.]*)(.*)$/);
    if (!match || reducedMotion) {
      setDisplay(rawValue);
      return;
    }
    const [, prefix, numStr, suffix] = match;
    const hasComma = numStr.includes(',');
    const decPart = numStr.split('.')[1];
    const decimals = decPart ? decPart.length : 0;
    const target = Number(numStr.replace(/,/g, ''));
    if (!Number.isFinite(target)) {
      setDisplay(rawValue);
      return;
    }

    let rafId = 0;
    let startTime = 0;
    const delayMs = 420;
    const durationMs = 900;

    setDisplay(`${prefix}0${suffix}`);

    const tick = (now: number) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime - delayMs;
      if (elapsed < 0) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const p = clamp(elapsed / durationMs, 0, 1);
      const val = target * easeOutCubic(p);
      let formatted = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString();
      if (hasComma) {
        const parts = formatted.split('.');
        parts[0] = Number(parts[0]).toLocaleString('en-US');
        formatted = parts.join('.');
      }
      setDisplay(`${prefix}${formatted}${suffix}`);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(rawValue);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [rawValue, triggerKey, reducedMotion]);

  return display;
}

interface StatCellProps {
  value: string;
  label: string;
  triggerKey: string;
  reducedMotion: boolean;
}

function StatCell({ value, label, triggerKey, reducedMotion }: StatCellProps) {
  const animatedVal = useCountUpText(value, triggerKey, reducedMotion);
  return (
    <div>
      <div className="vx-stat-val">{animatedVal}</div>
      <div className="vx-stat-lbl">{label}</div>
    </div>
  );
}

export function ProjectsVortex({
  projects,
  onOpenFullCaseStudy,
  fullModalOpen,
}: ProjectsVortexProps) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const specs = useMemo<VortexProjectSpec[]>(() => buildVortexSpecs(projects), [projects]);
  const count = specs.length;

  const [currentIdx, setCurrentIdx] = useState(0);
  const [hintGone, setHintGone] = useState(false);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [indexOpen, setIndexOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);
  const followRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);

  // Refs synced into rAF loop without re-initializing WebGL
  const themeRef = useRef<'dark' | 'light'>(resolvedTheme);
  const openIdxRef = useRef<number | null>(openIdx);
  const indexOpenRef = useRef(indexOpen);
  const fullModalRef = useRef(fullModalOpen);
  const hintGoneRef = useRef(hintGone);

  useEffect(() => {
    themeRef.current = resolvedTheme;
  }, [resolvedTheme]);

  useEffect(() => {
    openIdxRef.current = openIdx;
  }, [openIdx]);

  useEffect(() => {
    indexOpenRef.current = indexOpen;
  }, [indexOpen]);

  useEffect(() => {
    fullModalRef.current = fullModalOpen;
  }, [fullModalOpen]);

  // Smooth scroll helper targeting <main id="main-content">
  const scrollToProjectIndex = useCallback(
    (idx: number, instant = false) => {
      const mainEl = document.getElementById('main-content');
      const root = rootRef.current;
      const pin = pinRef.current;
      if (!mainEl || !root || !pin || count <= 1) return;
      const clamped = clamp(idx, 0, count - 1);
      const runway = Math.max(1, root.offsetHeight - pin.clientHeight);
      const top = (clamped / (count - 1)) * runway;
      mainEl.scrollTo({ top, behavior: instant ? 'auto' : 'smooth' });
    },
    [count]
  );

  // Shared card flight state shared between React UI events and Three.js loop
  const flightRef = useRef({
    cards: specs.map(() => ({
      progress: 0,
      from: 0,
      to: 0,
      startMs: 0,
      durationMs: 950,
      rollSign: 1,
      hover: 0,
      glint: 2,
      lastK: -1,
    })),
    activeOpen: null as number | null,
    slotRect: { left: 64, top: 112, width: 520, height: 420 },
  });

  const measureSlot = useCallback(() => {
    const slot = slotRef.current;
    const pin = pinRef.current;
    if (!slot || !pin) return;
    const sr = slot.getBoundingClientRect();
    const pr = pin.getBoundingClientRect();
    flightRef.current.slotRect = {
      left: sr.left - pr.left,
      top: sr.top - pr.top,
      width: Math.max(40, sr.width),
      height: Math.max(40, sr.height),
    };
  }, []);

  const openCase = useCallback(
    (idx: number) => {
      const now = performance.now();
      const prev = flightRef.current.activeOpen;
      const isRed = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prev !== null && prev !== idx) {
        const cPrev = flightRef.current.cards[prev];
        if (cPrev) {
          cPrev.from = cPrev.progress;
          cPrev.to = 0;
          cPrev.startMs = now;
          cPrev.durationMs = isRed ? 320 : 850;
          cPrev.rollSign = Math.random() > 0.5 ? 1 : -1;
        }
      }

      const cNext = flightRef.current.cards[idx];
      if (cNext) {
        cNext.from = cNext.progress;
        cNext.to = 1;
        cNext.startMs = now;
        cNext.durationMs = isRed ? 320 : 950;
        cNext.rollSign = Math.random() > 0.5 ? 1 : -1;
      }

      flightRef.current.activeOpen = idx;
      setIndexOpen(false);
      setContactOpen(false);
      setOpenIdx(idx);
      scrollToProjectIndex(idx, true);
      requestAnimationFrame(measureSlot);
    },
    [measureSlot, scrollToProjectIndex]
  );

  const closeCase = useCallback(() => {
    const prev = flightRef.current.activeOpen;
    if (prev === null) return;
    const now = performance.now();
    const isRed = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cPrev = flightRef.current.cards[prev];
    if (cPrev) {
      cPrev.from = cPrev.progress;
      cPrev.to = 0;
      cPrev.startMs = now;
      cPrev.durationMs = isRed ? 320 : 850;
      cPrev.rollSign = Math.random() > 0.5 ? 1 : -1;
    }
    flightRef.current.activeOpen = null;
    setOpenIdx(null);
  }, []);

  // Keyboard shortcuts (Escape, Prev/Next in open case)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (fullModalRef.current) return;
      if (e.key === 'Escape') {
        if (openIdxRef.current !== null) {
          closeCase();
        } else if (indexOpenRef.current) {
          setIndexOpen(false);
        } else {
          setContactOpen(false);
        }
      } else if (openIdxRef.current !== null) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          openCase((openIdxRef.current + 1) % count);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          openCase((openIdxRef.current - 1 + count) % count);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeCase, count, openCase]);

  // Block background scroll wheel while case/index is open
  useEffect(() => {
    const mainEl = document.getElementById('main-content');
    if (!mainEl) return;
    const blockWheel = (e: WheelEvent) => {
      if (fullModalRef.current) return;
      if (openIdxRef.current === null && !indexOpenRef.current) return;
      const target = e.target as HTMLElement | null;
      if (
        target?.closest('dialog') ||
        target?.closest('.vx-panel') ||
        target?.closest('.vx-index-list')
      ) {
        return;
      }
      e.preventDefault();
    };
    mainEl.addEventListener('wheel', blockWheel, { passive: false });
    return () => mainEl.removeEventListener('wheel', blockWheel);
  }, []);

  // Main Three.js WebGL Vortex Setup & Render Loop
  useEffect(() => {
    const root = rootRef.current;
    const pin = pinRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!root || !pin || !stage || !canvas) return;

    const rmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isReduced = rmQuery.matches;
    setReducedMotion(isReduced);
    const onRmChange = () => {
      isReduced = rmQuery.matches;
      setReducedMotion(isReduced);
    };
    rmQuery.addEventListener('change', onRmChange);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return () => {
        rmQuery.removeEventListener('change', onRmChange);
      };
    }

    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.autoClear = false;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 120);
    camera.position.set(0, 0, 0);

    // Full-screen background triangle scene
    const bgScene = new THREE.Scene();
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const bgGeom = new THREE.BufferGeometry();
    bgGeom.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)
    );
    bgGeom.setAttribute(
      'uv',
      new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2)
    );

    const darkStageCol = new THREE.Color('#0d0809');
    const lightStageCol = new THREE.Color('#f5f3f2');
    const accentCol = new THREE.Color(specs[0].color);
    const targetAccentCol = new THREE.Color(specs[0].color);
    const stageCol = new THREE.Color(themeRef.current === 'light' ? '#f5f3f2' : '#0d0809');
    const darkLitCol = new THREE.Color(1, 0.96, 0.95);
    const lightLitCol = new THREE.Color(1, 1, 1);

    const bgUniforms = {
      uRes: { value: new THREE.Vector2(1440, 900) },
      uCore: { value: new THREE.Vector2(900, 450) },
      uSpin: { value: 0 },
      uDisp: { value: 0 },
      uTravel: { value: 0 },
      uOpen: { value: 0 },
      uTime: { value: 0 },
      uLight: { value: themeRef.current === 'light' ? 1 : 0 },
      uStage: { value: stageCol.clone() },
      uAccent: { value: accentCol.clone() },
    };

    const bgMat = new THREE.ShaderMaterial({
      vertexShader: BG_VERT,
      fragmentShader: BG_FRAG,
      uniforms: bgUniforms,
      depthWrite: false,
      depthTest: false,
    });
    const bgMesh = new THREE.Mesh(bgGeom, bgMat);
    bgScene.add(bgMesh);

    // Build 5 interactive project cards + 7 receding tail frames so the spiral winds into the light
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const cardMeshes: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = [];
    const cardTextures: THREE.CanvasTexture[] = [];
    const cardCanvases: HTMLCanvasElement[] = [];

    specs.forEach((spec, idx) => {
      const cv = document.createElement('canvas');
      renderVortexCardCanvas(cv, spec);
      cardCanvases.push(cv);

      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.NoColorSpace;
      tex.anisotropy = maxAniso;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = true;
      cardTextures.push(tex);

      const geom = new THREE.PlaneGeometry(2.5, 1.5625, 40, 1);
      bendCardGeometry(geom, 0.42);

      const mat = new THREE.ShaderMaterial({
        vertexShader: CARD_VERT,
        fragmentShader: CARD_FRAG,
        side: THREE.DoubleSide,
        transparent: true,
        uniforms: {
          uMap: { value: tex },
          uCardColor: { value: new THREE.Color(spec.color) },
          uStage: { value: stageCol.clone() },
          uCorePos: { value: new THREE.Vector3(1.6, -0.45, -21.6) },
          uLitColor: { value: darkLitCol.clone() },
          uAlpha: { value: 1 },
          uFog: { value: 0 },
          uHover: { value: 0 },
          uGlint: { value: 2 },
        },
      });

      const mesh = new THREE.Mesh(geom, mat);
      mesh.userData.cardIndex = idx;
      scene.add(mesh);
      cardMeshes.push(mesh);
    });

    // Re-render card art at full crispness once Anybody Variable font is loaded
    let disposed = false;
    Promise.all([
      document.fonts?.load('800 64px "Anybody"') ?? Promise.resolve(),
      document.fonts?.load('900 100px "Anybody"') ?? Promise.resolve(),
    ])
      .then(() => {
        if (disposed) return;
        specs.forEach((spec, idx) => {
          renderVortexCardCanvas(cardCanvases[idx], spec);
          cardTextures[idx].needsUpdate = true;
        });
      })
      .catch(() => {
        // Fallback system sans-serif already rendered
      });

    // 7 non-interactive deep atmospheric vortex frames receding into the core light
    const TAIL_COUNT = 7;
    const tailMeshes: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = [];
    const tailTextures: THREE.CanvasTexture[] = [];
    for (let t = 0; t < TAIL_COUNT; t++) {
      const spec = specs[t % specs.length];
      const cv = document.createElement('canvas');
      renderVortexTailCanvas(cv, spec.color);
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.NoColorSpace;
      tailTextures.push(tex);

      const geom = new THREE.PlaneGeometry(2.5, 1.5625, 24, 1);
      bendCardGeometry(geom, 0.42);
      const mat = new THREE.ShaderMaterial({
        vertexShader: CARD_VERT,
        fragmentShader: CARD_FRAG,
        side: THREE.DoubleSide,
        transparent: true,
        uniforms: {
          uMap: { value: tex },
          uCardColor: { value: new THREE.Color('#24181e') },
          uStage: { value: stageCol.clone() },
          uCorePos: { value: new THREE.Vector3(1.6, -0.45, -21.6) },
          uLitColor: { value: darkLitCol.clone() },
          uAlpha: { value: 0.5 },
          uFog: { value: 0.4 },
          uHover: { value: 0 },
          uGlint: { value: 2 },
        },
      });
      const mesh = new THREE.Mesh(geom, mat);
      scene.add(mesh);
      tailMeshes.push(mesh);
    }

    // Viewport metrics & ResizeObserver
    let W = stage.clientWidth || window.innerWidth;
    let H = stage.clientHeight || window.innerHeight;
    let runwayPx = Math.max(1, root.offsetHeight - pin.clientHeight);
    let isMobileBar = W <= 760;

    const resize = () => {
      W = stage.clientWidth || window.innerWidth;
      H = stage.clientHeight || window.innerHeight;
      isMobileBar = W <= 760;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      renderer.setPixelRatio(dpr);
      renderer.setSize(W, H, false);
      bgUniforms.uRes.value.set(W * dpr, H * dpr);
      const tall = W / Math.max(1, H) < 0.85;
      camera.aspect = W / Math.max(1, H);
      camera.fov = tall ? 64 : 50;
      camera.updateProjectionMatrix();
      runwayPx = Math.max(1, root.offsetHeight - pin.clientHeight);
      measureSlot();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    // Passive scroll listener + 170ms snap-to-card debounce
    const mainEl = document.getElementById('main-content');
    let targetScrollTop = mainEl ? mainEl.scrollTop : 0;
    let snapTimer: number | null = null;

    const onScroll = () => {
      targetScrollTop = mainEl ? mainEl.scrollTop : window.scrollY;
      if (snapTimer !== null) window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(() => {
        if (openIdxRef.current !== null || indexOpenRef.current || fullModalRef.current) return;
        const p = clamp(targetScrollTop / runwayPx, 0, 1) * (count - 1);
        const nearest = Math.round(p);
        if (Math.abs(p - nearest) > 0.015) {
          scrollToProjectIndex(nearest, false);
        }
      }, 170);
    };

    if (mainEl) {
      mainEl.addEventListener('scroll', onScroll, { passive: true });
    }

    // Pointer tracking, raycasting hover & drag-to-scroll
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    const pointerNorm = { x: 0, y: 0 };
    const look = { x: 0, y: 0 };
    const mouseClient = { x: -999, y: -999 };
    const pillPos = { x: -999, y: -999 };
    let pointerInside = false;
    let currentHovered: number | null = null;

    let dragActive = false;
    let dragMoved = false;
    let dragLastX = 0;
    let dragLastY = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = pin.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      pointerNdc.set(nx, ny);
      pointerNorm.x = clamp(nx, -1, 1);
      pointerNorm.y = clamp(ny, -1, 1);
      mouseClient.x = e.clientX;
      mouseClient.y = e.clientY;
      pointerInside = e.pointerType === 'mouse';

      if (dragActive && mainEl && openIdxRef.current === null && !indexOpenRef.current) {
        const dx = e.clientX - dragLastX;
        const dy = e.clientY - dragLastY;
        if (!dragMoved && Math.hypot(dx, dy) > 5) {
          dragMoved = true;
          setIsDragging(true);
        }
        if (dragMoved) {
          mainEl.scrollBy(0, -(dy * 2.2 + dx * 1.4));
        }
        dragLastX = e.clientX;
        dragLastY = e.clientY;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 || openIdxRef.current !== null || indexOpenRef.current) return;
      dragActive = true;
      dragMoved = false;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragActive) return;
      const wasDrag = dragMoved;
      dragActive = false;
      dragMoved = false;
      setIsDragging(false);

      if (!wasDrag && openIdxRef.current === null && !indexOpenRef.current) {
        // Raycast click target
        const rect = pin.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
        raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
        const visibleCards = cardMeshes.filter((m) => m.visible && m.material.uniforms.uAlpha.value > 0.35);
        const hits = raycaster.intersectObjects(visibleCards, false);
        if (hits.length > 0) {
          const hitIdx = hits[0].object.userData.cardIndex as number;
          openCase(hitIdx);
        }
      }
    };

    const onPointerLeave = () => {
      pointerInside = false;
      pointerNorm.x = 0;
      pointerNorm.y = 0;
      pointerNdc.set(99, 99);
      if (currentHovered !== null) {
        currentHovered = null;
        setHoveredIdx(null);
      }
    };

    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('pointerleave', onPointerLeave);

    // Motion state
    let disp = isReduced ? 0 : -4.6;
    let warp = 0;
    let spin = 0;
    let openAmount = 0;
    let lightBlend = themeRef.current === 'light' ? 1 : 0;
    let lastTs = performance.now();
    let reportedIdx = 0;
    let paused = false;

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused) lastTs = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibility);

    // Reusable Three.js scratch vectors/matrices (zero GC allocations per frame!)
    const vUpWorld = new THREE.Vector3(0, 1, 0);
    const vNormal = new THREE.Vector3();
    const vUp = new THREE.Vector3();
    const vRight = new THREE.Vector3();
    const mBasis = new THREE.Matrix4();
    const qSpiral = new THREE.Quaternion();
    const qCam = new THREE.Quaternion();
    const qTilt = new THREE.Quaternion();
    const qTarget = new THREE.Quaternion();
    const qRoll = new THREE.Quaternion();
    const eTilt = new THREE.Euler();
    const vAxisZ = new THREE.Vector3(0, 0, 1);
    const vSpiralPos = new THREE.Vector3();
    const vTargetPos = new THREE.Vector3();
    const vCoreWorld = new THREE.Vector3();
    const vCoreProj = new THREE.Vector3();

    let rafId = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (paused || disposed) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const tall = W / Math.max(1, H) < 0.85;
      const axisX = tall ? 0.65 : 1.6;
      const axisY = tall ? -0.75 : -0.45;
      const radius = tall ? 2.45 : 2.8;
      const angleStep = tall ? 0.82 : 0.8;
      const dz = tall ? 1.4 : 1.35;
      const z0 = tall ? -6.4 : -5.4;
      const baseTilt = tall ? 0.95 : 0.86;
      const theta0 = tall ? 1.95 : 2.75;
      const dir = -1;

      const targetP = clamp(targetScrollTop / runwayPx, 0, 1) * (count - 1);
      if (!hintGoneRef.current && targetP > 0.05) {
        hintGoneRef.current = true;
        setHintGone(true);
      }

      const prevDisp = disp;
      const dispRate = isReduced ? 40 : 6;
      disp += (targetP - disp) * (1 - Math.exp(-dispRate * dt));

      const vel = (disp - prevDisp) / dt;
      const targetWarp = isReduced ? 0 : clamp(Math.abs(vel) * 0.32, 0, 1.3);
      warp += (targetWarp - warp) * (1 - Math.exp(-5 * dt));

      const isCaseOpen = flightRef.current.activeOpen !== null;
      const targetOpen = isCaseOpen ? 1 : 0;
      openAmount += (targetOpen - openAmount) * (1 - Math.exp(-5 * dt));

      if (!isReduced) {
        spin += dt * 0.03 * (1 - openAmount * 0.7);
      }
      const travel = isReduced ? 0 : disp * 0.5 + (now * 0.001) * 0.04;

      // Active index & accent colour
      const activeIdx = clamp(Math.round(disp), 0, count - 1);
      if (activeIdx !== reportedIdx) {
        reportedIdx = activeIdx;
        setCurrentIdx(activeIdx);
      }

      const accentIdx = flightRef.current.activeOpen ?? currentHovered ?? activeIdx;
      targetAccentCol.set(specs[accentIdx].color);
      accentCol.lerp(targetAccentCol, 1 - Math.exp(-3 * dt));

      // Smooth theme transition
      const targetLight = themeRef.current === 'light' ? 1 : 0;
      lightBlend += (targetLight - lightBlend) * (1 - Math.exp(-7 * dt));
      stageCol.copy(darkStageCol).lerp(lightStageCol, lightBlend);

      // Update progress meter bar
      if (railFillRef.current) {
        const fillRatio = clamp(disp / Math.max(1, count - 1), 0, 1);
        railFillRef.current.style.transform = isMobileBar
          ? `scaleX(${fillRatio.toFixed(4)})`
          : `scaleY(${fillRatio.toFixed(4)})`;
      }

      // Pointer parallax on camera
      const lookRate = 1 - Math.exp(-3 * dt);
      const targetLookX = isReduced ? 0 : pointerNorm.x;
      const targetLookY = isReduced ? 0 : pointerNorm.y;
      look.x += (targetLookX - look.x) * lookRate;
      look.y += (targetLookY - look.y) * lookRate;
      camera.rotation.set(look.y * 0.035, -look.x * 0.05, 0, 'YXZ');
      camera.updateMatrixWorld();

      // Project core light position to screen pixels
      vCoreWorld.set(axisX, axisY, z0 - dz * 12);
      vCoreProj.copy(vCoreWorld).project(camera);
      const dpr = renderer.getPixelRatio();
      const corePxX = (vCoreProj.x * 0.5 + 0.5) * W * dpr;
      const corePxY = (vCoreProj.y * 0.5 + 0.5) * H * dpr;

      bgUniforms.uCore.value.set(corePxX, corePxY);
      bgUniforms.uSpin.value = spin;
      bgUniforms.uDisp.value = disp;
      bgUniforms.uTravel.value = travel;
      bgUniforms.uOpen.value = openAmount;
      bgUniforms.uTime.value = now * 0.001;
      bgUniforms.uLight.value = lightBlend;
      bgUniforms.uStage.value.copy(stageCol);
      bgUniforms.uAccent.value.copy(accentCol);

      // Desktop hover raycast
      if (pointerInside && !isCaseOpen && !indexOpenRef.current && !dragMoved) {
        raycaster.setFromCamera(pointerNdc, camera);
        const pickable = cardMeshes.filter(
          (m) => m.visible && m.material.uniforms.uAlpha.value > 0.35
        );
        const hits = raycaster.intersectObjects(pickable, false);
        const nextHover = hits.length > 0 ? (hits[0].object.userData.cardIndex as number) : null;
        if (nextHover !== currentHovered) {
          if (nextHover !== null && !isReduced) {
            flightRef.current.cards[nextHover].glint = -0.4;
          }
          currentHovered = nextHover;
          setHoveredIdx(nextHover);
        }
      } else if (currentHovered !== null) {
        currentHovered = null;
        setHoveredIdx(null);
      }

      // Smooth follow pill motion
      if (followRef.current) {
        if (currentHovered !== null && !isCaseOpen) {
          if (pillPos.x < -500) {
            pillPos.x = mouseClient.x + 18;
            pillPos.y = mouseClient.y + 18;
          } else {
            pillPos.x += (mouseClient.x + 18 - pillPos.x) * 0.22;
            pillPos.y += (mouseClient.y + 18 - pillPos.y) * 0.22;
          }
          followRef.current.style.transform = `translate3d(${pillPos.x.toFixed(1)}px, ${pillPos.y.toFixed(1)}px, 0) scale(1)`;
        } else {
          followRef.current.style.transform = `translate3d(${pillPos.x.toFixed(1)}px, ${pillPos.y.toFixed(1)}px, 0) scale(0.6)`;
        }
      }

      // Compute shared-element target transform for open card
      const slot = flightRef.current.slotRect;
      const slotF = Math.max(40, Math.min(slot.width, slot.height * 1.6));
      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      const distD = (2.5 * H) / (2 * slotF * Math.tan(fovRad / 2));
      const slotCx = slot.left + slot.width / 2;
      const slotCy = slot.top + slot.height / 2;
      const halfWorldH = distD * Math.tan(fovRad / 2);
      const halfWorldW = halfWorldH * camera.aspect;
      const localX = ((slotCx / Math.max(1, W)) * 2 - 1) * halfWorldW;
      const localY = -((slotCy / Math.max(1, H)) * 2 - 1) * halfWorldH;
      vTargetPos.set(localX, localY, -distD).applyMatrix4(camera.matrixWorld);

      qCam.copy(camera.quaternion);
      if (!isReduced) {
        eTilt.set(pointerNorm.y * 0.08, -pointerNorm.x * 0.12, 0, 'YXZ');
        qTilt.setFromEuler(eTilt);
        qTarget.copy(qCam).multiply(qTilt);
      } else {
        qTarget.copy(qCam);
      }

      // Update 5 Real Project Cards
      cardMeshes.forEach((mesh, j) => {
        const fc = flightRef.current.cards[j];
        // Update openProgress animation
        if (fc.progress !== fc.to) {
          const t = clamp((now - fc.startMs) / Math.max(1, fc.durationMs), 0, 1);
          const eased = fc.to > fc.from ? easeInOutCubic(t) : easeOutQuart(t);
          fc.progress = fc.from + (fc.to - fc.from) * eased;
          if (t >= 1) fc.progress = fc.to;
        }

        // Hover easing & glint sweep
        const hTarget = currentHovered === j && !isCaseOpen ? 1 : 0;
        fc.hover += (hTarget - fc.hover) * (1 - Math.exp(-9 * dt));
        if (fc.glint < 1.65) {
          fc.glint += dt * 2.2;
        }

        // Spiral slot X
        let X = (((j - disp) % count) + count) % count;
        if (X > count - 0.85) X -= count;

        const U = theta0 + dir * X * angleStep * (1 - warp * 0.06) + spin;
        const cosU = Math.cos(U);
        const sinU = Math.sin(U);
        const z = z0 - X * dz * (1 + warp * 0.2);

        const hoverRadius = radius - fc.hover * 0.32;
        vSpiralPos.set(
          axisX + hoverRadius * cosU,
          axisY + hoverRadius * sinU,
          z + fc.hover * 0.3
        );

        // Card orientation leaning toward spiral axis and camera
        const tilt = baseTilt * (1 + fc.hover * 0.35);
        vNormal.set(-cosU, -sinU, tilt).normalize();
        vUp.copy(vUpWorld).addScaledVector(vNormal, -vNormal.y).normalize();
        vRight.crossVectors(vUp, vNormal).normalize();
        mBasis.makeBasis(vRight, vUp, vNormal);
        qSpiral.setFromRotationMatrix(mBasis);

        const op = fc.progress;
        if (op > 0.001) {
          mesh.position.copy(vSpiralPos).lerp(vTargetPos, op);
          if (!isReduced) {
            mesh.position.z += Math.sin(Math.PI * op) * 0.7;
          }
          mesh.quaternion.copy(qSpiral).slerp(qTarget, op);
          if (!isReduced) {
            qRoll.setFromAxisAngle(vAxisZ, Math.sin(Math.PI * op) * 0.22 * fc.rollSign);
            mesh.quaternion.multiply(qRoll);
          }
        } else {
          mesh.position.copy(vSpiralPos);
          mesh.quaternion.copy(qSpiral);
        }

        const scaleVal = 1 + fc.hover * 0.035 * (1 - op);
        mesh.scale.setScalar(scaleVal);

        // Dynamic curvature bending
        const k =
          0.42 *
          (1 + warp * 0.9) *
          (1 - fc.hover * 0.25) *
          (1 - smoothstep(0.12, 0.85, op));
        if (Math.abs(k - fc.lastK) > 0.0015) {
          bendCardGeometry(mesh.geometry, k);
          fc.lastK = k;
        }

        // Visibility, fog & depth-test override while flying open
        const back = smoothstep(1.5, 9.5, X);
        const frontFade =
          smoothstep(-0.95, -0.25, X) * (1 - back * 0.85) * (1 - smoothstep(8.5, 10.5, X));
        const dim = 1 - openAmount * (1 - op) * 0.6;
        const alpha = (frontFade + (1 - frontFade) * op) * dim;
        const fog = Math.min(1, back * 0.35 * (1 - op) + openAmount * (1 - op) * 0.6);

        mesh.visible = alpha > 0.002;
        mesh.renderOrder = op > 0.02 ? 10 : 1;
        mesh.material.depthTest = op <= 0.02;
        mesh.material.uniforms.uAlpha.value = alpha;
        mesh.material.uniforms.uFog.value = fog;
        mesh.material.uniforms.uHover.value = fc.hover;
        mesh.material.uniforms.uGlint.value = isReduced ? 2 : fc.glint;
        mesh.material.uniforms.uStage.value.copy(stageCol);
        mesh.material.uniforms.uCorePos.value.copy(vCoreWorld);
        mesh.material.uniforms.uLitColor.value.copy(darkLitCol).lerp(lightLitCol, lightBlend);
      });

      // Update 7 Atmospheric Vortex Tail Frames (X = 4.3 .. 10.3 receding into core light)
      const tailShift = ((disp % 1) + 1) % 1;
      tailMeshes.forEach((mesh, t) => {
        const X = 4.35 + t - tailShift;
        const U = theta0 + dir * X * angleStep * (1 - warp * 0.06) + spin;
        const cosU = Math.cos(U);
        const sinU = Math.sin(U);
        const z = z0 - X * dz * (1 + warp * 0.2);

        mesh.position.set(axisX + radius * cosU, axisY + radius * sinU, z);
        vNormal.set(-cosU, -sinU, baseTilt).normalize();
        vUp.copy(vUpWorld).addScaledVector(vNormal, -vNormal.y).normalize();
        vRight.crossVectors(vUp, vNormal).normalize();
        mBasis.makeBasis(vRight, vUp, vNormal);
        mesh.quaternion.setFromRotationMatrix(mBasis);

        const fadeIn = smoothstep(3.9, 4.7, X);
        const fadeOut = 1 - smoothstep(8.2, 11.1, X);
        const alpha = fadeIn * fadeOut * 0.42 * (1 - openAmount * 0.72);
        const fog = clamp(0.35 + smoothstep(4.5, 10.5, X) * 0.55 + openAmount * 0.5, 0, 1);

        mesh.visible = alpha > 0.005;
        mesh.material.uniforms.uAlpha.value = alpha;
        mesh.material.uniforms.uFog.value = fog;
        mesh.material.uniforms.uStage.value.copy(stageCol);
        mesh.material.uniforms.uCorePos.value.copy(vCoreWorld);
        mesh.material.uniforms.uLitColor.value.copy(darkLitCol).lerp(lightLitCol, lightBlend);
      });

      renderer.clear();
      renderer.render(bgScene, bgCamera);
      renderer.clearDepth();
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (snapTimer !== null) window.clearTimeout(snapTimer);
      ro.disconnect();
      rmQuery.removeEventListener('change', onRmChange);
      document.removeEventListener('visibilitychange', onVisibility);
      if (mainEl) mainEl.removeEventListener('scroll', onScroll);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      stage.removeEventListener('pointerleave', onPointerLeave);

      bgGeom.dispose();
      bgMat.dispose();
      cardMeshes.forEach((m) => {
        m.geometry.dispose();
        m.material.dispose();
      });
      cardTextures.forEach((t) => t.dispose());
      tailMeshes.forEach((m) => {
        m.geometry.dispose();
        m.material.dispose();
      });
      tailTextures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, [count, measureSlot, openCase, scrollToProjectIndex, specs]);

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (openIdx !== null) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault();
      scrollToProjectIndex(currentIdx + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      scrollToProjectIndex(currentIdx - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      scrollToProjectIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      scrollToProjectIndex(count - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openCase(currentIdx);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profileConfig.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // Clipboard blocked silently
    }
  };

  const linkedinUrl = profileConfig.socials.find((s) => s.kind === 'linkedin')?.href;
  const githubUrl = profileConfig.socials.find((s) => s.kind === 'github')?.href;

  const activeCase = openIdx !== null ? specs[openIdx] : null;
  const hoveredSpec = hoveredIdx !== null ? specs[hoveredIdx] : null;
  const displayIdx = hoveredIdx ?? currentIdx;

  return (
    <div
      id="projects"
      ref={rootRef}
      className="vx"
      data-theme={resolvedTheme}
      data-case-open={openIdx !== null}
      data-index-open={indexOpen}
      style={{ '--n': count } as React.CSSProperties}
    >
      <div ref={pinRef} className="vx-pin">
        {/* 1. Interactive 3D WebGL Stage */}
        <div
          ref={stageRef}
          className="vx-stage"
          data-hover={hoveredIdx !== null}
          data-dragging={isDragging}
          tabIndex={0}
          role="group"
          aria-roledescription="carousel"
          aria-label={`${count} projects. Scroll or use the arrow keys to move through them, Enter to open the one in front.`}
          onKeyDown={handleStageKeyDown}
        >
          {!webglFailed ? (
            <canvas ref={canvasRef} className="vx-canvas" />
          ) : (
            <div className="vx-fallback">
              {specs.map((spec, idx) => (
                <button
                  key={spec.id}
                  type="button"
                  onClick={() => openCase(idx)}
                  className="vx-fallback-card flex flex-col justify-between p-6 text-left"
                  style={{ background: spec.color, color: spec.ink }}
                >
                  <span className="text-xs font-semibold opacity-80">
                    0{idx + 1} · {spec.year}
                  </span>
                  <div>
                    <p className="text-2xl font-extrabold">{spec.brand}</p>
                    <p className="text-sm opacity-85">{spec.title}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 2. Top Studio Header (below global FloatingNav) */}
        <div className="vx-bar">
          <button
            type="button"
            onClick={() => scrollToProjectIndex(0)}
            className="vx-wordmark bg-transparent border-0 p-0 text-left cursor-pointer"
          >
            Selected Works
          </button>
          <p className="vx-tagline">Interactive 3D Archive · Bangalore, India</p>

          <div className="vx-nav">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
              className="vx-pill vx-pill--icon"
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                className="vx-theme-ico vx-theme-ico--sun"
                aria-hidden="true"
              >
                <circle cx="10" cy="10" r="3.6" />
                <path d="M10 2.2v1.6M10 16.2v1.6M2.2 10h1.6M16.2 10h1.6M4.5 4.5l1.1 1.1M14.4 14.4l1.1 1.1M15.5 4.5l-1.1 1.1M5.6 14.4l-1.1 1.1" />
              </svg>
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                className="vx-theme-ico vx-theme-ico--moon"
                aria-hidden="true"
              >
                <path d="M15.6 12.4A6.2 6.2 0 0 1 7.6 4.4a6.2 6.2 0 1 0 8 8Z" />
              </svg>
            </button>

            <button
              type="button"
              aria-expanded={indexOpen}
              onClick={() => {
                setContactOpen(false);
                setIndexOpen((prev) => !prev);
              }}
              className="vx-pill"
            >
              <span>Index</span>
              <sup>{String(count).padStart(2, '0')}</sup>
            </button>

            <div className="vx-contact-wrap">
              <button
                type="button"
                aria-expanded={contactOpen}
                onClick={() => {
                  setIndexOpen(false);
                  setContactOpen((prev) => !prev);
                }}
                className="vx-pill"
              >
                Contact
              </button>

              <div
                className="vx-contact-pop"
                data-open={contactOpen}
                role="dialog"
                aria-label="Direct contact"
              >
                <p className="vx-contact-desc">
                  Building full-stack web apps, mobile systems, and AI-integrated products. Five
                  documented projects — click any card to inspect the full case study.
                </p>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-copied={copiedEmail}
                  className="vx-copy-btn"
                >
                  <span className="truncate">{profileConfig.email}</span>
                  <span className="vx-copy-ico" aria-hidden="true">
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="vx-copy-doc"
                    >
                      <rect x="7" y="7" width="9" height="10" rx="2" />
                      <path d="M4 13V5a2 2 0 0 1 2-2h7" />
                    </svg>
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="vx-copy-check"
                    >
                      <path d="M4.5 10.5 8.5 14.5 15.8 6.2" />
                    </svg>
                  </span>
                </button>
                <span className="sr-only" aria-live="polite">
                  {copiedEmail ? 'Email copied' : ''}
                </span>
                <div className="vx-contact-links">
                  {linkedinUrl && (
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      LinkedIn
                    </a>
                  )}
                  {githubUrl && (
                    <a
                      href={githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      GitHub
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Caption Block (Bottom Left — follows hovered card or front scrolled card) */}
        <div className="vx-caption">
          <div className="vx-counter">
            <span className="vx-roller" aria-hidden="true">
              <span
                className="vx-roller-strip"
                style={{ transform: `translateY(${-displayIdx * 1.3}em)` }}
              >
                {specs.map((s, idx) => (
                  <span key={s.id}>{String(idx + 1).padStart(2, '0')}</span>
                ))}
              </span>
            </span>
            <span className="opacity-55">/ {String(count).padStart(2, '0')}</span>
          </div>

          <div className="vx-meta-stack">
            {specs.map((s, idx) => (
              <div
                key={s.id}
                className="vx-meta-line"
                data-state={idx < displayIdx ? 'prev' : idx === displayIdx ? 'curr' : 'next'}
              >
                {s.role} · {s.channels} · {s.year}
              </div>
            ))}
          </div>

          <p className="vx-hint" data-gone={hintGone}>
            Scroll to travel · click a card to open
          </p>

          <div className="vx-title-stack">
            {specs.map((s, idx) => (
              <h2
                key={s.id}
                className="vx-title-item"
                data-state={idx < displayIdx ? 'prev' : idx === displayIdx ? 'curr' : 'next'}
              >
                <span className="vx-dot" style={{ background: s.color }} aria-hidden="true" />
                <span>{s.brand}</span>
              </h2>
            ))}
          </div>
        </div>

        {/* 4. Vertical Progress Meter (Right Edge; Horizontal on Mobile) */}
        <div className="vx-meter" aria-label="Project progress">
          <div className="vx-ticks">
            {specs.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                className="vx-tick"
                data-active={idx === displayIdx}
                style={{ '--tick-col': s.color } as React.CSSProperties}
                aria-label={`Jump to ${s.brand}`}
                onClick={() => scrollToProjectIndex(idx)}
              >
                <span className="vx-tick-tip">{s.brand}</span>
              </button>
            ))}
          </div>
          <div className="vx-rail" aria-hidden="true">
            <div ref={railFillRef} className="vx-rail-fill" />
          </div>
        </div>

        {/* 5. Cursor Follow Pill */}
        <div
          ref={followRef}
          className="vx-follow"
          data-show={hoveredSpec !== null && openIdx === null}
          aria-hidden="true"
        >
          <span
            className="vx-follow-dot"
            style={{ background: hoveredSpec?.color ?? '#D01C35' }}
          />
          <span>{hoveredSpec?.brand ?? ''}</span>
          <span className="vx-follow-view">View</span>
        </div>

        {/* 6. Case Study Layer (Shared-Element 3D Flight + Staggered Editorial Panel) */}
        <div
          className="vx-case"
          data-open={openIdx !== null}
          role="dialog"
          aria-modal={openIdx !== null}
          aria-label={activeCase ? `${activeCase.brand} case study` : 'Project case study'}
        >
          <div className="vx-case-backdrop" onClick={closeCase} />
          <div ref={slotRef} className="vx-slot" aria-hidden="true" />

          {activeCase && openIdx !== null && (
            <div className="vx-panel">
              <div
                className="vx-panel-item vx-case-kicker"
                style={{ transitionDelay: '0.42s' }}
              >
                <span
                  className="vx-case-kicker-dot"
                  style={{ background: activeCase.color }}
                  aria-hidden="true"
                />
                <span>
                  Case {String(openIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')} ·{' '}
                  {activeCase.year}
                </span>
              </div>

              <h3
                className="vx-panel-item vx-case-brand"
                style={{ transitionDelay: '0.475s' }}
              >
                {activeCase.brand}
              </h3>

              <p
                className="vx-panel-item vx-case-title"
                style={{ transitionDelay: '0.53s' }}
              >
                {activeCase.title}
              </p>

              <p
                className="vx-panel-item vx-case-desc"
                style={{ transitionDelay: '0.585s' }}
              >
                {activeCase.summary}
              </p>

              <div
                className="vx-panel-item vx-case-stats"
                style={{ transitionDelay: '0.64s' }}
              >
                <StatCell
                  value={activeCase.stats[0].value}
                  label={activeCase.stats[0].label}
                  triggerKey={`${activeCase.id}-0`}
                  reducedMotion={reducedMotion}
                />
                <StatCell
                  value={activeCase.stats[1].value}
                  label={activeCase.stats[1].label}
                  triggerKey={`${activeCase.id}-1`}
                  reducedMotion={reducedMotion}
                />
              </div>

              <div
                className="vx-panel-item vx-case-rows"
                style={{ transitionDelay: '0.695s' }}
              >
                <div className="vx-case-row">
                  <span className="vx-case-row-k">Role</span>
                  <span className="vx-case-row-v">{activeCase.role}</span>
                </div>
                <div className="vx-case-row">
                  <span className="vx-case-row-k">Stack</span>
                  <span className="vx-case-row-v">{activeCase.channels}</span>
                </div>
                <div className="vx-case-row">
                  <span className="vx-case-row-k">Status</span>
                  <span className="vx-case-row-v">{activeCase.project.status}</span>
                </div>
              </div>

              <div
                className="vx-panel-item vx-case-actions"
                style={{ transitionDelay: '0.75s' }}
              >
                <button
                  type="button"
                  onClick={() => onOpenFullCaseStudy(activeCase.id)}
                  className="vx-cta-primary"
                >
                  <span>Full case study</span>
                  <ArrowUpRight className="vx-cta-arrow h-4 w-4" aria-hidden="true" />
                </button>

                {activeCase.project.liveDemoUrl && (
                  <a
                    href={activeCase.project.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="vx-pill"
                    style={{ height: 44 }}
                  >
                    <span>Live Demo</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => openCase((openIdx - 1 + count) % count)}
                  aria-label="Previous project"
                  className="vx-cta-round"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => openCase((openIdx + 1) % count)}
                  aria-label="Next project"
                  className="vx-cta-round"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={closeCase}
            aria-label="Close case study"
            className="vx-case-close"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* 7. Index Drawer */}
        <div
          className="vx-index-layer"
          data-open={indexOpen}
          role="dialog"
          aria-label="Project index"
        >
          <div className="vx-index-list">
            {specs.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                className="vx-index-row"
                data-active={idx === currentIdx}
                style={{ transitionDelay: indexOpen ? `${idx * 18 + 60}ms` : '0ms' }}
                onMouseEnter={() => scrollToProjectIndex(idx)}
                onFocus={() => scrollToProjectIndex(idx)}
                onClick={() => openCase(idx)}
              >
                <span className="vx-index-num">{String(idx + 1).padStart(2, '0')}</span>
                <span className="vx-index-dot" style={{ background: s.color }} aria-hidden="true" />
                <span className="vx-index-brand">{s.brand}</span>
                <span className="vx-index-title">{s.title}</span>
                <span className="vx-index-year">{s.year}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
