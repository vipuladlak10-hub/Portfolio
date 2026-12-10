import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface RetroComputer3DProps {
  /** Ref holding current scroll progress P (0..4.6) updated passively by parent */
  progressRef: React.MutableRefObject<number>;
}

const PC_GLB_URL = 'https://cdn.jsdelivr.net/gh/MahumSamar/crt-dive-studio-model@v1/pc.glb';

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smoothstep = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

interface PoseKey {
  p: number;
  rotY: number;
  rotX: number;
  y: number;
  scale: number;
}

const POSE_KEYS: PoseKey[] = [
  { p: 0.0, rotY: -0.78, rotX: 0.16, y: 0.0, scale: 0.94 },
  { p: 1.0, rotY: -0.55, rotX: 0.2, y: 0.0, scale: 1.0 },
  { p: 2.0, rotY: 0.38, rotX: 0.12, y: 0.0, scale: 1.0 },
  { p: 3.0, rotY: -0.22, rotX: 0.42, y: -0.02, scale: 1.0 },
  { p: 4.6, rotY: -1.05, rotX: 0.18, y: 0.2, scale: 0.96 },
];

function samplePose(P: number): { rotY: number; rotX: number; y: number; scale: number } {
  if (P <= POSE_KEYS[0].p) return POSE_KEYS[0];
  const last = POSE_KEYS[POSE_KEYS.length - 1];
  if (P >= last.p) return last;

  for (let i = 0; i < POSE_KEYS.length - 1; i++) {
    const a = POSE_KEYS[i];
    const b = POSE_KEYS[i + 1];
    if (P >= a.p && P <= b.p) {
      const t = smoothstep((P - a.p) / (b.p - a.p));
      return {
        rotY: a.rotY + (b.rotY - a.rotY) * t,
        rotX: a.rotX + (b.rotX - a.rotX) * t,
        y: a.y + (b.y - a.y) * t,
        scale: a.scale + (b.scale - a.scale) * t,
      };
    }
  }
  return last;
}

// 14x13 pixel-art coin bitmap with "V" mark (0=empty, 1=rim, 2=face, 3=highlight)
const COIN_PIXELS = [
  '....111111....',
  '..1122332211..',
  '.122332222221.',
  '.123222222221.',
  '12321222212221',
  '12221222212221',
  '12222122122221',
  '12222122122221',
  '12222211222221',
  '.122222222221.',
  '.122222222221.',
  '..1122222211..',
  '....111111....',
];

function buildFloppyLabelTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1c1a19';
    ctx.fillRect(0, 0, 256, 256);

    // Orange label block
    ctx.fillStyle = '#ff8a3d';
    ctx.fillRect(28, 22, 200, 126);

    // Cream header strip
    ctx.fillStyle = '#f2ede6';
    ctx.fillRect(28, 22, 200, 34);

    ctx.fillStyle = '#101010';
    ctx.font = '700 20px "Sometype Mono", monospace';
    ctx.fillText('VIPUL', 40, 46);

    ctx.fillStyle = '#101010';
    ctx.font = '700 18px "Sometype Mono", monospace';
    ctx.fillText('PROFILE_01', 40, 86);
    ctx.font = '500 15px "Sometype Mono", monospace';
    ctx.fillText('64K  OPEN', 40, 122);

    // Grey metal shutter at bottom (rotated 180 so shutter enters slot first)
    ctx.fillStyle = '#9e9992';
    ctx.fillRect(68, 166, 120, 86);
    ctx.fillStyle = '#1c1a19';
    ctx.fillRect(142, 182, 26, 56);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.rotation = Math.PI;
  tex.center.set(0.5, 0.5);
  return tex;
}

export function RetroComputer3D({ progressRef }: RetroComputer3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.55;

    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 30);

    // Studio Lighting (exact PHOSPHOR palette)
    const keyLight = new THREE.DirectionalLight('#ffe1c4', 2.4);
    keyLight.position.set(-1.6, 2.4, 2.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#ff8a3d', 2.2);
    rimLight.position.set(2.2, 1.2, -1.8);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#ff9d5c', 0.6);
    fillLight.position.set(1.5, -0.4, 2.0);
    scene.add(fillLight);

    const ambLight = new THREE.AmbientLight('#6b3a20', 0.6);
    scene.add(ambLight);

    // Model hierarchy: pc (rotation YXZ) -> raw (centered offset)
    const pc = new THREE.Group();
    pc.rotation.order = 'YXZ';
    scene.add(pc);

    const raw = new THREE.Group();
    raw.position.set(0.004, -0.2985, -0.045);
    pc.add(raw);

    // Live Curved 640x400 CRT Screen Canvas
    const screenCv = document.createElement('canvas');
    screenCv.width = 640;
    screenCv.height = 400;
    const screenCtx = screenCv.getContext('2d');
    const screenTex = new THREE.CanvasTexture(screenCv);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

    const screenGeom = new THREE.PlaneGeometry(0.43, 0.252, 24, 16);
    const sPos = screenGeom.attributes.position as THREE.BufferAttribute;
    const v0 = -0.01;
    for (let i = 0; i < sPos.count; i++) {
      const u = sPos.getX(i);
      const v = sPos.getY(i);
      const z = 0.0958 - 0.66 * u * u - 0.87 * Math.pow(v + v0 + 0.028, 2) + 0.0035;
      sPos.setZ(i, z);
    }
    screenGeom.computeVertexNormals();

    const screenMat = new THREE.MeshBasicMaterial({
      map: screenTex,
      transparent: true,
      toneMapped: false,
    });
    const screenMesh = new THREE.Mesh(screenGeom, screenMat);
    screenMesh.position.set(-0.004, 0.362, 0.145);
    screenMesh.rotation.x = -0.199;
    screenMesh.translateY(v0);
    raw.add(screenMesh);

    // Orange screen glow point light
    const screenLight = new THREE.PointLight('#ff6a1a', 0.45, 1.4, 1.6);
    screenLight.position.set(-0.004, 0.31, 0.35);
    raw.add(screenLight);

    // Code-built Floppy Disk
    const floppyGeom = new THREE.BoxGeometry(0.112, 0.0045, 0.116);
    const floppyLabelTex = buildFloppyLabelTexture();
    const floppyBodyMat = new THREE.MeshStandardMaterial({
      color: '#1c1a19',
      roughness: 0.55,
      metalness: 0.1,
    });
    const floppyTopMat = new THREE.MeshStandardMaterial({
      map: floppyLabelTex,
      roughness: 0.45,
      metalness: 0.15,
    });
    const floppyMesh = new THREE.Mesh(floppyGeom, [
      floppyBodyMat,
      floppyBodyMat,
      floppyTopMat,
      floppyBodyMat,
      floppyBodyMat,
      floppyBodyMat,
    ]);
    raw.add(floppyMesh);

    // Gold Metal Coin
    const coinGeom = new THREE.CylinderGeometry(0.042, 0.042, 0.008, 32);
    const coinMat = new THREE.MeshStandardMaterial({
      color: '#ffbe4f',
      metalness: 1,
      roughness: 0.28,
      emissive: '#3a1200',
    });
    const coinMesh = new THREE.Mesh(coinGeom, coinMat);
    coinMesh.rotation.x = Math.PI / 2;
    coinMesh.visible = false;
    raw.add(coinMesh);

    // Coin Slot Bezel + Slit on monitor top
    const slotGroup = new THREE.Group();
    const bezelGeom = new THREE.BoxGeometry(0.11, 0.004, 0.03);
    const bezelMat = new THREE.MeshStandardMaterial({ color: '#8d877f', roughness: 0.55 });
    const bezelMesh = new THREE.Mesh(bezelGeom, bezelMat);
    const slitGeom = new THREE.BoxGeometry(0.092, 0.005, 0.011);
    const slitMat = new THREE.MeshBasicMaterial({ color: '#090706' });
    const slitMesh = new THREE.Mesh(slitGeom, slitMat);
    slitMesh.position.y = 0.0006;
    slotGroup.add(bezelMesh, slitMesh);
    let slotTopY = 0.585;
    slotGroup.position.set(-0.02, slotTopY, -0.12);
    raw.add(slotGroup);

    // Load 1980s All-in-One Computer GLB with MeshoptDecoder
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    let loadedModel: THREE.Object3D | null = null;

    loader.load(
      PC_GLB_URL,
      (gltf) => {
        if (disposed) return;
        loadedModel = gltf.scene;
        raw.add(loadedModel);
        loadedModel.updateMatrixWorld(true);

        // Downward raycast at (-0.02, 1.2, -0.12) in raw space to place top coin slot cleanly
        const ray = new THREE.Raycaster(
          new THREE.Vector3(-0.02, 1.2, -0.12),
          new THREE.Vector3(0, -1, 0)
        );
        const hits = ray.intersectObject(loadedModel, true);
        if (hits.length > 0) {
          const localHit = raw.worldToLocal(hits[0].point.clone());
          slotTopY = localHit.y + 0.002;
          slotGroup.position.set(-0.02, slotTopY, -0.12);
        }
      },
      undefined,
      () => {
        // Fallback minimal retro chassis if GLB network load fails
        if (disposed) return;
        const chassis = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 0.56, 0.52),
          new THREE.MeshStandardMaterial({ color: '#cfc5b4', roughness: 0.65 })
        );
        chassis.position.set(0, 0.3, -0.04);
        raw.add(chassis);
      }
    );

    // ResizeObserver for responsive desktop/mobile framing
    const resize = () => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      const aspect = w / h;
      const isMobile = window.innerWidth <= 990;
      renderer.setSize(w, h, false);
      camera.aspect = aspect;
      const dist = isMobile ? (aspect >= 1 ? 2.75 : 3.0) : aspect < 0.75 ? 3.45 : 3.05;
      camera.position.set(0, 0.34 * dist, dist);
      camera.lookAt(0, isMobile ? -0.02 : -0.03, 0);
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    // Pause WebGL rendering when off-screen or hidden
    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Animated state with frame-rate-independent damping
    let curRotY = POSE_KEYS[0].rotY;
    let curRotX = POSE_KEYS[0].rotX;
    let curY = POSE_KEYS[0].y;
    let curScale = POSE_KEYS[0].scale;
    let curFloppy = 0;
    let curCoin = 0;

    type ScreenMode = 'load' | 'logo' | 'coin';
    let lastMode: ScreenMode = 'load';
    let glitchStrength = 0;
    let lastScreenDrawMs = 0;
    let lastTs = performance.now();
    let rafId = 0;

    const drawScreenCanvas = (mode: ScreenMode, tSec: number) => {
      if (!screenCtx) return;
      const W = 640;
      const H = 400;

      screenCtx.save();
      screenCtx.clearRect(0, 0, W, H);

      // Rounded clip (inset 6px, radius 46px)
      screenCtx.beginPath();
      const r = 46;
      const pad = 6;
      screenCtx.moveTo(pad + r, pad);
      screenCtx.arcTo(W - pad, pad, W - pad, H - pad, r);
      screenCtx.arcTo(W - pad, H - pad, pad, H - pad, r);
      screenCtx.arcTo(pad, H - pad, pad, pad, r);
      screenCtx.arcTo(pad, pad, W - pad, pad, r);
      screenCtx.closePath();
      screenCtx.clip();

      // Radial burnt-orange CRT glow background
      const bg = screenCtx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.6);
      bg.addColorStop(0, '#4a1a06');
      bg.addColorStop(1, '#120400');
      screenCtx.fillStyle = bg;
      screenCtx.fillRect(0, 0, W, H);

      screenCtx.fillStyle = '#ffb36b';
      screenCtx.shadowColor = '#ff5a10';
      screenCtx.shadowBlur = 14;

      if (mode === 'load') {
        screenCtx.textAlign = 'left';
        screenCtx.textBaseline = 'alphabetic';
        screenCtx.font = '700 40px "Sometype Mono", monospace';
        screenCtx.fillText('> LOAD PROFILE', 88, 142);
        screenCtx.fillText('> READY', 88, 202);

        if (Math.floor(tSec * 2) % 2 === 0) {
          screenCtx.fillRect(92, 224, 24, 8);
        }

        screenCtx.globalAlpha = 0.72;
        screenCtx.font = '500 20px "Sometype Mono", monospace';
        screenCtx.fillText('DSK VIPUL_26   64K OK', 90, 318);
        screenCtx.globalAlpha = 1;
      } else if (mode === 'logo') {
        screenCtx.textAlign = 'center';
        screenCtx.textBaseline = 'middle';
        screenCtx.font = '700 84px "Sometype Mono", monospace';
        screenCtx.fillText('VIPUL', W / 2, 185);

        screenCtx.globalAlpha = 0.78;
        screenCtx.font = '500 22px "Sometype Mono", monospace';
        screenCtx.fillText('FULL-STACK DEV   v2.6', W / 2, 244);
        screenCtx.globalAlpha = 1;

        // 4 slanted phosphor bars
        screenCtx.save();
        screenCtx.translate(W / 2 - 58, 294);
        screenCtx.transform(1, 0, -0.5, 1, 0, 0);
        for (let b = 0; b < 4; b++) {
          screenCtx.fillRect(b * 32, 0, 22, 26);
        }
        screenCtx.restore();
      } else {
        // Pixel flames (22 columns of 13px cells)
        screenCtx.shadowBlur = 0;
        const cols = 22;
        const cell = 13;
        const startX = (W - cols * cell) / 2;
        for (let i = 0; i < cols; i++) {
          const d = (i / (cols - 1)) * 2 - 1;
          const hCells = Math.max(
            1,
            Math.round(
              (1 - d * d) * (9 + 3 * Math.sin(9 * tSec + 1.7 * i) + 2 * Math.sin(13.3 * tSec + 0.6 * i))
            )
          );
          for (let row = 0; row < hCells; row++) {
            const frac = row / Math.max(1, hCells);
            screenCtx.fillStyle = frac < 0.35 ? '#ffd27a' : frac < 0.7 ? '#ff8a3d' : '#d8380c';
            screenCtx.fillRect(startX + i * cell, H - 56 - (row + 1) * cell, cell - 1, cell - 1);
          }
        }

        // Bobbing 14x13 pixel-art coin with "V" mark
        const cCell = 12;
        const bobY = Math.round(Math.sin(tSec * 5) * 3);
        const cx = Math.round((W - 14 * cCell) / 2);
        const cy = 92 + bobY;
        for (let rIdx = 0; rIdx < COIN_PIXELS.length; rIdx++) {
          const line = COIN_PIXELS[rIdx];
          for (let cIdx = 0; cIdx < line.length; cIdx++) {
            const ch = line[cIdx];
            if (ch === '.') continue;
            screenCtx.fillStyle = ch === '1' ? '#c2500e' : ch === '2' ? '#ffb347' : '#fff0c9';
            screenCtx.fillRect(cx + cIdx * cCell, cy + rIdx * cCell, cCell, cCell);
          }
        }

        screenCtx.fillStyle = '#ffb36b';
        screenCtx.shadowColor = '#ff5a10';
        screenCtx.shadowBlur = 12;
        screenCtx.textAlign = 'center';
        screenCtx.textBaseline = 'alphabetic';
        screenCtx.font = '700 25px "Sometype Mono", monospace';
        screenCtx.fillText('1UP   OPEN TO ROLES', W / 2, 354);
      }

      // Scrolling scanlines every 4px
      screenCtx.shadowBlur = 0;
      screenCtx.fillStyle = 'rgba(0,0,0,0.34)';
      const scanOffset = (tSec * 30) % 4;
      for (let sy = scanOffset; sy < H; sy += 4) {
        screenCtx.fillRect(0, sy, W, 1.6);
      }

      // Horizontal glitch bars on mode transition
      if (glitchStrength > 0.04) {
        for (let g = 0; g < 10; g++) {
          const gy = Math.random() * H;
          const gh = 3 + Math.random() * 14 * glitchStrength;
          screenCtx.fillStyle = `rgba(255, 138, 61, ${(0.55 * glitchStrength).toFixed(2)})`;
          screenCtx.fillRect(0, gy, W, gh);
        }
        glitchStrength *= 0.9;
      } else {
        glitchStrength = 0;
      }

      // Radial CRT glass vignette
      const vig = screenCtx.createRadialGradient(W / 2, H / 2, W * 0.28, W / 2, H / 2, W * 0.62);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.62)');
      screenCtx.fillStyle = vig;
      screenCtx.fillRect(0, 0, W, H);

      screenCtx.restore();
      screenTex.needsUpdate = true;
    };

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (disposed || !inView || document.hidden) return;

      const dtMs = Math.min(50, Math.max(1, now - lastTs));
      lastTs = now;
      const tSec = now * 0.001;

      const P = clamp(progressRef.current, 0, 4.6);
      const targetPose = samplePose(P);

      // Floppy progress: 0 until P 0.55 -> 0.5 at P 1.0 -> 1.0 at P 1.6
      let targetFloppy = 0;
      if (P > 0.55 && P <= 1.0) {
        targetFloppy = ((P - 0.55) / 0.45) * 0.5;
      } else if (P > 1.0) {
        targetFloppy = 0.5 + clamp((P - 1.0) / 0.6, 0, 1) * 0.5;
      }

      // Coin drop progress: P 2.35 -> 3.0
      const targetCoin = clamp((P - 2.35) / 0.65, 0, 1);

      // Frame-rate-independent damping
      const k = 1 - Math.pow(1 - 0.085, dtMs / 16.7);
      const kProp = Math.min(1, k * 1.3);

      curRotY += (targetPose.rotY - curRotY) * k;
      curRotX += (targetPose.rotX - curRotX) * k;
      curY += (targetPose.y - curY) * k;
      curScale += (targetPose.scale - curScale) * k;
      curFloppy += (targetFloppy - curFloppy) * kProp;
      curCoin += (targetCoin - curCoin) * kProp;

      const floatY = isReduced ? 0 : 0.012 * Math.sin(1.4 * tSec);
      const floatRotZ = isReduced ? 0 : 0.012 * Math.sin(0.9 * tSec);

      pc.rotation.set(curRotX, curRotY, floatRotZ);
      pc.position.set(0, curY + floatY, 0);
      pc.scale.setScalar(curScale);

      // Floppy path in raw coordinates
      const h = 1 - clamp(2 * curFloppy, 0, 1);
      const ins = clamp(2 * (curFloppy - 0.5), 0, 1);
      floppyMesh.visible = curFloppy < 0.985;
      floppyMesh.position.set(
        0.205,
        0.054 + 0.13 * h + (isReduced ? 0 : 0.008 * Math.sin(2 * tSec) * h),
        0.43 + 0.058 + 0.16 * h - 0.136 * ins
      );
      floppyMesh.rotation.set(0.55 * h, -0.35 * h, 0.12 * h);

      // Coin drop path into top slot
      coinMesh.visible = curCoin > 0.01 && curCoin < 0.97;
      if (coinMesh.visible) {
        const dropY = slotTopY + 0.3 * (1 - curCoin * curCoin);
        coinMesh.position.set(-0.02, dropY, -0.12);
        coinMesh.rotation.set(Math.PI / 2, 0, 6 * (1 - curCoin));
      }

      // Live screen mode & 24fps canvas update
      const mode: ScreenMode = P >= 2.6 ? 'coin' : P >= 1.55 ? 'logo' : 'load';
      if (mode !== lastMode) {
        lastMode = mode;
        glitchStrength = 1;
      }

      screenLight.intensity = 0.45 + 0.1 * Math.sin(7 * tSec) + glitchStrength * 0.45;

      if (now - lastScreenDrawMs >= 42 || glitchStrength > 0.1) {
        lastScreenDrawMs = now;
        drawScreenCanvas(mode, tSec);
      }

      renderer.render(scene, camera);
    };

    drawScreenCanvas('load', 0);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      pmrem.dispose();
      envTex.dispose();
      screenGeom.dispose();
      screenMat.dispose();
      screenTex.dispose();
      floppyGeom.dispose();
      floppyBodyMat.dispose();
      floppyTopMat.dispose();
      floppyLabelTex.dispose();
      coinGeom.dispose();
      coinMat.dispose();
      bezelGeom.dispose();
      bezelMat.dispose();
      slitGeom.dispose();
      slitMat.dispose();
      if (loadedModel) {
        loadedModel.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
            if (Array.isArray(obj.material)) {
              obj.material.forEach((m) => m.dispose());
            } else {
              obj.material?.dispose();
            }
          }
        });
      }
      renderer.dispose();
    };
  }, [progressRef]);

  return (
    <div ref={containerRef} className="relative h-full w-full">
      <div className="ph-3d-glow" aria-hidden="true" />
      <canvas ref={canvasRef} className="ph-3d-canvas" />
    </div>
  );
}
