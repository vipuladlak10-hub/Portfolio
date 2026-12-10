import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { ResolvedTheme } from '@/types/portfolio';

export type SpatialMode = 'architecture' | 'neural' | 'dataflow';

interface Hero3DCoreProps {
  mode: SpatialMode;
  theme: ResolvedTheme;
  reducedMotion: boolean;
  onWebGLUnavailable: () => void;
  onTelemetryChange?: (coords: { x: string; y: string; hovered: boolean }) => void;
}

interface LayerSpec {
  y: number;
  tag: string;
  title: string;
  subtitle: string;
  pattern: 'ui' | 'api' | 'logic' | 'db';
}

const ARCHITECTURE_LAYERS: LayerSpec[] = [
  {
    y: 1.05,
    tag: '01 · FRONTEND',
    title: 'REACT.JS / UI',
    subtitle: 'Components · State · Glass UI',
    pattern: 'ui',
  },
  {
    y: 0.35,
    tag: '02 · API LAYER',
    title: 'NODE & EXPRESS',
    subtitle: 'REST APIs · Auth · WebSockets',
    pattern: 'api',
  },
  {
    y: -0.35,
    tag: '03 · CORE LOGIC',
    title: 'PYTHON & AI',
    subtitle: 'Automation · NLP · Analytics',
    pattern: 'logic',
  },
  {
    y: -1.05,
    tag: '04 · PERSISTENCE',
    title: 'MYSQL & MONGODB',
    subtitle: 'Schemas · Queries · Indexing',
    pattern: 'db',
  },
];

function createGlassLayerTexture(spec: LayerSpec, isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Translucent frosted obsidian or pearl-white surface
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    if (isDark) {
      grad.addColorStop(0, 'rgba(26, 23, 17, 0.84)');
      grad.addColorStop(0.5, 'rgba(12, 12, 14, 0.78)');
      grad.addColorStop(1, 'rgba(34, 28, 16, 0.88)');
    } else {
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.90)');
      grad.addColorStop(1, 'rgba(246, 238, 218, 0.86)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Fine internal grid
    ctx.strokeStyle = isDark ? 'rgba(247, 218, 124, 0.08)' : 'rgba(184, 137, 31, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 48; i < 512; i += 48) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    // Crisp outer gold border
    ctx.strokeStyle = isDark ? 'rgba(247, 218, 124, 0.75)' : 'rgba(184, 137, 31, 0.75)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 492, 492);

    // Top-left gold tag
    ctx.fillStyle = isDark ? '#f7da7c' : '#9a7018';
    ctx.font = '600 22px "Fira Code", monospace';
    ctx.fillText(spec.tag, 36, 62);

    // Layer title
    ctx.fillStyle = isDark ? '#ffffff' : '#0a0a0a';
    ctx.font = '700 40px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(spec.title, 36, 118);

    // Subtitle
    ctx.fillStyle = isDark ? 'rgba(240, 234, 220, 0.75)' : 'rgba(40, 36, 28, 0.75)';
    ctx.font = '400 20px "Fira Code", monospace';
    ctx.fillText(spec.subtitle, 36, 156);

    // Pattern-specific technical schematic on lower half
    ctx.strokeStyle = isDark ? 'rgba(247, 218, 124, 0.65)' : 'rgba(184, 137, 31, 0.65)';
    ctx.fillStyle = isDark ? 'rgba(229, 189, 83, 0.16)' : 'rgba(184, 137, 31, 0.12)';
    ctx.lineWidth = 2.5;

    if (spec.pattern === 'ui') {
      // Browser/UI wireframe blocks
      ctx.fillRect(36, 200, 440, 64);
      ctx.strokeRect(36, 200, 440, 64);
      ctx.fillRect(36, 284, 210, 180);
      ctx.strokeRect(36, 284, 210, 180);
      ctx.fillRect(266, 284, 210, 82);
      ctx.strokeRect(266, 284, 210, 82);
      ctx.fillRect(266, 382, 210, 82);
      ctx.strokeRect(266, 382, 210, 82);
    } else if (spec.pattern === 'api') {
      // REST route bars + status dots
      [216, 284, 352, 420].forEach((y, idx) => {
        ctx.beginPath();
        ctx.arc(58, y, 10, 0, Math.PI * 2);
        ctx.fillStyle = idx % 2 === 0 ? '#f7da7c' : '#ffffff';
        ctx.fill();
        ctx.fillStyle = isDark ? 'rgba(229, 189, 83, 0.22)' : 'rgba(184, 137, 31, 0.18)';
        ctx.fillRect(88, y - 14, 360 - idx * 35, 28);
        ctx.strokeRect(88, y - 14, 360 - idx * 35, 28);
      });
    } else if (spec.pattern === 'logic') {
      // Connected circuit / neural nodes
      const pts = [
        [90, 260],
        [256, 225],
        [420, 260],
        [150, 395],
        [360, 395],
      ];
      ctx.beginPath();
      ctx.moveTo(90, 260);
      ctx.lineTo(256, 225);
      ctx.lineTo(420, 260);
      ctx.lineTo(360, 395);
      ctx.lineTo(150, 395);
      ctx.closePath();
      ctx.moveTo(256, 225);
      ctx.lineTo(150, 395);
      ctx.moveTo(256, 225);
      ctx.lineTo(360, 395);
      ctx.stroke();

      pts.forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 14, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? '#ffffff' : '#b8891f';
        ctx.fill();
        ctx.stroke();
      });
    } else {
      // Database stacked rings / tables
      [220, 305, 390].forEach((y) => {
        ctx.beginPath();
        ctx.ellipse(256, y, 170, 34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Interactive 3D Full-Stack Glass Architecture Stack:
 * Four floating frosted-glass architectural layers (React UI -> Node/Express API ->
 * Python/AI Logic -> MySQL/MongoDB) connected by vertical data-flow beams
 * and animated shimmering gold/white light packets.
 */
export default function Hero3DCore({
  theme,
  reducedMotion,
  onWebGLUnavailable,
  onTelemetryChange,
}: Hero3DCoreProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const reducedRef = useRef<boolean>(reducedMotion);
  const telemetryCbRef = useRef(onTelemetryChange);

  useEffect(() => {
    reducedRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    telemetryCbRef.current = onTelemetryChange;
  }, [onTelemetryChange]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2', { antialias: true, alpha: true }) ||
        testCanvas.getContext('webgl', { antialias: true, alpha: true });
      if (!gl) {
        onWebGLUnavailable();
        return;
      }
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebGLUnavailable();
      return;
    }

    const isLowPower =
      (typeof navigator !== 'undefined' && navigator.hardwareConcurrency <= 4) ||
      window.innerWidth < 640;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isLowPower ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 1.55, 6.2);
    camera.lookAt(0, 0, 0);

    const isDark = theme === 'dark';
    const goldHex = isDark ? 0xf7da7c : 0xb8891f;
    const warmGoldHex = isDark ? 0xe5bd53 : 0x9a7018;
    const whiteHex = isDark ? 0xffffff : 0x1a1814;

    // Bright, crisp lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const topLight = new THREE.DirectionalLight(0xfffbeb, 1.6);
    topLight.position.set(3, 6, 4);
    scene.add(topLight);

    // Master isometric architecture assembly
    const stackGroup = new THREE.Group();
    stackGroup.rotation.x = 0.24;
    stackGroup.rotation.y = -0.58;
    scene.add(stackGroup);

    const disposables: { dispose: () => void }[] = [];
    const layerGroups: THREE.Group[] = [];

    const slabGeo = new THREE.BoxGeometry(2.35, 0.06, 2.35);
    const slabEdgesGeo = new THREE.EdgesGeometry(slabGeo);
    const sideMat = new THREE.MeshStandardMaterial({
      color: warmGoldHex,
      emissive: warmGoldHex,
      emissiveIntensity: 0.3,
      metalness: 0.85,
      roughness: 0.2,
      transparent: true,
      opacity: 0.85,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: goldHex,
      transparent: true,
      opacity: 0.9,
    });
    disposables.push(slabGeo, slabEdgesGeo, sideMat, edgeMat);

    // Build 4 stacked glass architectural layers
    ARCHITECTURE_LAYERS.forEach((spec) => {
      const layerGroup = new THREE.Group();
      layerGroup.position.y = spec.y;

      const faceTex = createGlassLayerTexture(spec, isDark);
      const topFaceMat = new THREE.MeshBasicMaterial({
        map: faceTex,
        transparent: true,
        opacity: 0.94,
      });
      const bottomFaceMat = new THREE.MeshBasicMaterial({
        color: isDark ? 0x14120e : 0xf4efe4,
        transparent: true,
        opacity: 0.55,
      });
      disposables.push(faceTex, topFaceMat, bottomFaceMat);

      const materials = [
        sideMat,
        sideMat,
        topFaceMat,
        bottomFaceMat,
        sideMat,
        sideMat,
      ];

      const slabMesh = new THREE.Mesh(slabGeo, materials);
      layerGroup.add(slabMesh);

      const borderLines = new THREE.LineSegments(slabEdgesGeo, edgeMat);
      layerGroup.add(borderLines);

      stackGroup.add(layerGroup);
      layerGroups.push(layerGroup);
    });

    // Vertical Data-Flow Pillars connecting all 4 layers
    const pillarPositions: [number, number][] = [
      [-0.82, -0.82],
      [0.82, -0.82],
      [0.82, 0.82],
      [-0.82, 0.82],
    ];

    const pillarGeo = new THREE.CylinderGeometry(0.009, 0.009, 2.15, 8);
    const pillarMat = new THREE.MeshBasicMaterial({
      color: goldHex,
      transparent: true,
      opacity: 0.35,
    });
    disposables.push(pillarGeo, pillarMat);

    // Animated traveling white-gold data packets along each pillar
    const packetGeo = new THREE.OctahedronGeometry(0.055, 0);
    const packetMat = new THREE.MeshBasicMaterial({ color: whiteHex });
    const packetGlowMat = new THREE.MeshBasicMaterial({ color: goldHex });
    disposables.push(packetGeo, packetMat, packetGlowMat);

    const packets: { mesh: THREE.Mesh; phase: number; direction: number }[] = [];

    pillarPositions.forEach(([x, z], idx) => {
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.set(x, 0, z);
      stackGroup.add(pillar);

      const packet = new THREE.Mesh(packetGeo, idx % 2 === 0 ? packetMat : packetGlowMat);
      packet.position.set(x, 0, z);
      stackGroup.add(packet);
      packets.push({
        mesh: packet,
        phase: idx * 1.55,
        direction: idx % 2 === 0 ? 1 : -1,
      });
    });

    // Subtle outer golden orbit accent ring around the architecture stack
    const ringGeo = new THREE.TorusGeometry(2.15, 0.008, 12, 120);
    const ringMat = new THREE.MeshBasicMaterial({
      color: goldHex,
      transparent: true,
      opacity: 0.42,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = -0.05;
    stackGroup.add(ringMesh);
    disposables.push(ringGeo, ringMat);

    // Resize handling
    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    handleResize();

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Visibility pause
    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(container);

    // Pointer & drag state
    const pointer = {
      targetX: 0,
      targetY: 0,
      currentX: 0,
      currentY: 0,
      hovered: false,
      dragOffsetY: 0,
      dragOffsetX: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
    };

    const onPointerEnter = () => {
      pointer.hovered = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      pointer.targetX = Math.max(-1, Math.min(1, nx));
      pointer.targetY = Math.max(-1, Math.min(1, ny));

      if (pointer.dragging) {
        pointer.dragOffsetY += (e.clientX - pointer.lastX) * 0.008;
        pointer.dragOffsetX += (e.clientY - pointer.lastY) * 0.005;
        pointer.lastX = e.clientX;
        pointer.lastY = e.clientY;
      }

      telemetryCbRef.current?.({
        x: (pointer.targetX * 15).toFixed(1),
        y: (pointer.targetY * 15).toFixed(1),
        hovered: true,
      });
    };

    const onPointerDown = (e: PointerEvent) => {
      pointer.dragging = true;
      pointer.lastX = e.clientX;
      pointer.lastY = e.clientY;
    };

    const onPointerUp = () => {
      pointer.dragging = false;
    };

    const onPointerLeave = () => {
      pointer.hovered = false;
      pointer.dragging = false;
      pointer.targetX = 0;
      pointer.targetY = 0;
      telemetryCbRef.current?.({ x: '0.0', y: '0.0', hovered: false });
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      onWebGLUnavailable();
    };

    container.addEventListener('pointerenter', onPointerEnter);
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    let rafId = 0;
    const clock = new THREE.Clock();
    let expandFactor = 1;

    const renderScene = () => {
      const elapsed = clock.getElapsedTime();
      const isReduced = reducedRef.current;

      pointer.currentX += (pointer.targetX - pointer.currentX) * 0.06;
      pointer.currentY += (pointer.targetY - pointer.currentY) * 0.06;

      // Gently fan out the 4 architectural layers on hover for true 3D inspection!
      const targetExpand = pointer.hovered ? 1.18 : 1.0;
      expandFactor += (targetExpand - expandFactor) * 0.08;

      layerGroups.forEach((group, idx) => {
        const baseY = ARCHITECTURE_LAYERS[idx].y;
        const floatY = isReduced ? 0 : Math.sin(elapsed * 1.4 + idx * 0.7) * 0.03;
        group.position.y = baseY * expandFactor + floatY;
      });

      // Stream data packets vertically between Frontend, API, Logic & Database
      packets.forEach((p) => {
        if (!isReduced) {
          const cycle = ((elapsed * 0.65 + p.phase) % 2) / 2; // 0..1
          const t = p.direction > 0 ? cycle : 1 - cycle;
          p.mesh.position.y = (-1.05 + t * 2.1) * expandFactor;
          p.mesh.rotation.y = elapsed * 2.5;
        }
      });

      if (!isReduced) {
        stackGroup.rotation.y =
          -0.58 + Math.sin(elapsed * 0.35) * 0.18 + pointer.currentX * 0.35 + pointer.dragOffsetY;
        stackGroup.rotation.x = 0.24 + pointer.currentY * 0.22 + pointer.dragOffsetX;
        ringMesh.rotation.z = elapsed * 0.2;
      } else {
        stackGroup.rotation.y = -0.58 + pointer.currentX * 0.28 + pointer.dragOffsetY;
        stackGroup.rotation.x = 0.24 + pointer.currentY * 0.18 + pointer.dragOffsetX;
      }

      renderer.render(scene, camera);
    };

    const animate = () => {
      if (isVisible) {
        renderScene();
      }
      if (!reducedRef.current) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    renderScene();
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(animate);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      container.removeEventListener('pointerenter', onPointerEnter);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      disposables.forEach((d) => d.dispose());
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theme, reducedMotion, onWebGLUnavailable]);

  return <div ref={mountRef} className="h-full w-full touch-none cursor-grab active:cursor-grabbing" />;
}
