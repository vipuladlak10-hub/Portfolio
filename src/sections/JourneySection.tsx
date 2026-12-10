import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Box,
  Check,
  Copy,
  FileText,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  buildJourneyMilestones,
  getDomCropStyle,
  getGalleryPrintUrl,
  type JourneyMilestone,
} from '@/components/journey/journeyMilestones';
import { ResumeModal } from '@/components/ui/ResumeModal';
import '@/styles/journey-gallery.css';

// Corridor geometry constants from the Zestwell recreation brief
const R_OUTER = 18;
const R_INNER = 12.2;
const WALL_H = 6.2;
const PW = 1.36;
const PH = (1.36 * 763) / 567; // ~1.83m
const PY = 1.95;
const OUTER_COUNT = 36;
const INNER_COUNT = 24;
const STEP_ANGLE = (Math.PI * 2) / OUTER_COUNT;

const SMALL_SCREEN_QUERY =
  '(max-width: 819px), ((orientation: portrait) and (max-width: 1100px)), ((orientation: landscape) and (max-height: 500px))';

interface CameraPose {
  th: number;
  r: number;
  yaw: number;
  y: number;
  pitch: number;
}

interface PrintEntry {
  mesh: THREE.Mesh;
  milestoneIdx: number;
  angle: number;
  isOuter: boolean;
}

function makeVerticalGradientTex(stops: [number, string][]): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 4;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    stops.forEach(([pos, col]) => grad.addColorStop(pos, col));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 4, 256);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFloorGradientTex(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 1024;
  const ctx = cv.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      512,
      512,
      (512 * R_INNER) / R_OUTER,
      512,
      512,
      512
    );
    grad.addColorStop(0, '#1e0f15');
    grad.addColorStop(0.55, '#170b10');
    grad.addColorStop(1, '#12080c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRadialSoftTex(innerColor: string, solidStop: number): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(solidStop, innerColor);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function renderPlaqueTexture(milestone: JourneyMilestone): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 640;
  cv.height = 260;
  const ctx = cv.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 640, 260);
    ctx.fillStyle = '#F5EEF0';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    ctx.font = '500 50px "Newsreader", Georgia, serif';
    ctx.fillText(milestone.organization, 26, 82, 590);

    ctx.font = 'italic 400 48px "Newsreader", Georgia, serif';
    ctx.fillText(milestone.title, 26, 150, 590);

    ctx.fillStyle = '#E08898';
    ctx.font = '400 28px "DM Mono", monospace';
    ctx.fillText(`${milestone.year} · ${milestone.kindLabel}`, 26, 215, 590);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function getWalkPose(th: number, isPortraitSmall: boolean): CameraPose {
  return isPortraitSmall
    ? { th, r: 15.4, yaw: -0.42, y: 1.9, pitch: -0.1 }
    : { th, r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 };
}

function getFocusPose(angle: number, isOuter: boolean, isPortraitSmall: boolean): CameraPose {
  const dist = isPortraitSmall ? 5.2 : 4.26;
  const yOff = isPortraitSmall ? 1.05 : 0.52;
  return {
    th: angle,
    r: isOuter ? R_OUTER - dist : R_INNER + dist,
    yaw: isOuter ? Math.PI / 2 : -Math.PI / 2,
    y: PY - yOff,
    pitch: 0,
  };
}

function nearestAngleCopy(baseAngle: number, refAngle: number): number {
  let diff = ((baseAngle - refAngle + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  return refAngle + diff;
}

function CroppedArtBox({
  index,
  className,
  style,
}: {
  index: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 200, h: 270 });

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setDims({ w: r.width, h: r.height });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={boxRef}
      className={className}
      style={{ ...getDomCropStyle(index, dims.w, dims.h), ...style }}
    />
  );
}

export function JourneySection() {
  const milestones = useMemo(() => buildJourneyMilestones(), []);

  const [ready, setReady] = useState(false);
  const [viewMode, setViewMode] = useState<'gallery' | 'list' | 'detail'>('gallery');
  const [activeMilestoneIdx, setActiveMilestoneIdx] = useState<number>(0);
  const [detailRevealed, setDetailRevealed] = useState(true);
  const [detailArtVisible, setDetailArtVisible] = useState(true);
  const [isFocused, setIsFocused] = useState(false);
  const [isHoveringPrint, setIsHoveringPrint] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showOpenPill, setShowOpenPill] = useState(false);
  const [selectedFocusChip, setSelectedFocusChip] = useState(0);
  const [openAccordion, setOpenAccordion] = useState<number | null>(0);
  const [savedBriefIds, setSavedBriefIds] = useState<string[]>([
    'kodnest-internship',
    'impetus-internship',
  ]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);

  const galleryRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const pageScrollRef = useRef<HTMLElement>(null);
  const detailMatRef = useRef<HTMLDivElement>(null);

  // Mutable bridge between React UI and Three.js rAF loop
  const engineRef = useRef<{
    stepBy: (dir: 1 | -1) => void;
    stepBack: () => void;
    returnToMilestone: (idx: number) => void;
    openFocusedPrint: () => void;
    viewMode: 'gallery' | 'list' | 'detail';
    activeMilestoneIdx: number;
    drawerOpen: boolean;
  }>({
    stepBy: () => {},
    stepBack: () => {},
    returnToMilestone: () => {},
    openFocusedPrint: () => {},
    viewMode: 'gallery',
    activeMilestoneIdx: 0,
    drawerOpen: false,
  });

  useEffect(() => {
    engineRef.current.viewMode = viewMode;
  }, [viewMode]);

  useEffect(() => {
    engineRef.current.activeMilestoneIdx = activeMilestoneIdx;
  }, [activeMilestoneIdx]);

  useEffect(() => {
    engineRef.current.drawerOpen = drawerOpen;
  }, [drawerOpen]);

  // Shared-element Web Animations API flyer from projected 3D rect (or card rect) -> Detail Page mat
  const openMilestoneDetail = useCallback(
    (milestoneIdx: number, sourceRect?: DOMRect | null) => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setActiveMilestoneIdx(milestoneIdx);
      setSelectedFocusChip(0);
      setOpenAccordion(0);
      setViewMode('detail');
      setShowOpenPill(false);

      if (pageScrollRef.current) {
        pageScrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
      }

      if (reduced || !sourceRect || sourceRect.width < 10 || sourceRect.height < 10) {
        setDetailArtVisible(true);
        setDetailRevealed(true);
        return;
      }

      setDetailArtVisible(false);
      setDetailRevealed(false);

      // Launch flyer once detail mat is laid out
      requestAnimationFrame(() => {
        const targetEl = detailMatRef.current;
        if (!targetEl) {
          setDetailArtVisible(true);
          setDetailRevealed(true);
          return;
        }
        const targetRect = targetEl.getBoundingClientRect();
        const flyer = document.createElement('div');
        const cropStyle = getDomCropStyle(milestoneIdx, sourceRect.width, sourceRect.height);
        Object.assign(flyer.style, {
          position: 'fixed',
          left: `${sourceRect.left}px`,
          top: `${sourceRect.top}px`,
          width: `${sourceRect.width}px`,
          height: `${sourceRect.height}px`,
          zIndex: '45',
          pointerEvents: 'none',
          transformOrigin: 'top left',
          boxShadow: '0 0 0 8px #241319, 0 12px 32px rgba(0,0,0,0.55)',
          ...cropStyle,
        });
        document.body.appendChild(flyer);

        const dx = targetRect.left - sourceRect.left;
        const dy = targetRect.top - sourceRect.top;
        const sx = targetRect.width / Math.max(1, sourceRect.width);
        const sy = targetRect.height / Math.max(1, sourceRect.height);

        const anim = flyer.animate(
          [
            { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
            { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})` },
          ],
          {
            duration: 320,
            easing: 'cubic-bezier(0.25, 0.75, 0.25, 1)',
            fill: 'forwards',
          }
        );

        anim.onfinish = () => {
          setDetailArtVisible(true);
          flyer.remove();
        };

        window.setTimeout(() => {
          setDetailRevealed(true);
        }, 420);
      });
    },
    []
  );

  // Main Three.js 3D Curved Ring Gallery
  useEffect(() => {
    const galleryEl = galleryRef.current;
    const canvas = canvasRef.current;
    if (!galleryEl || !canvas) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setReady(true);
      setViewMode('list');
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#11090C');
    scene.fog = new THREE.Fog('#11090C', 10, 46);

    const camera = new THREE.PerspectiveCamera(56, 1, 0.05, 100);

    // Reference museum lights
    scene.add(new THREE.HemisphereLight(0x2d141c, 0x11090c, 1.4));
    scene.add(new THREE.AmbientLight(0x200d13, 0.55));

    // Curved Corridor Geometry (Dark Obsidian with subtle crimson-burgundy warmth)
    const outerWallTex = makeVerticalGradientTex([
      [0, '#14090E'],
      [0.2, '#211017'],
      [0.6, '#1E0E14'],
      [0.86, '#170B10'],
      [1, '#0F070A'],
    ]);
    const outerWallGeom = new THREE.CylinderGeometry(R_OUTER, R_OUTER, WALL_H, 160, 1, true);
    const outerWallMat = new THREE.MeshBasicMaterial({
      map: outerWallTex,
      side: THREE.BackSide,
    });
    const outerWall = new THREE.Mesh(outerWallGeom, outerWallMat);
    outerWall.position.y = WALL_H / 2;
    scene.add(outerWall);

    const innerWallTex = makeVerticalGradientTex([
      [0, '#160A0F'],
      [0.3, '#25121A'],
      [0.8, '#1E0E15'],
      [1, '#11080B'],
    ]);
    const innerWallGeom = new THREE.CylinderGeometry(R_INNER, R_INNER, WALL_H, 120, 1, true);
    const innerWallMat = new THREE.MeshBasicMaterial({
      map: innerWallTex,
      side: THREE.FrontSide,
    });
    const innerWall = new THREE.Mesh(innerWallGeom, innerWallMat);
    innerWall.position.y = WALL_H / 2;
    scene.add(innerWall);

    const floorTex = makeFloorGradientTex();
    const floorGeom = new THREE.CircleGeometry(R_OUTER, 160);
    const floorMat = new THREE.MeshBasicMaterial({ map: floorTex });
    const floor = new THREE.Mesh(floorGeom, floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const ceilingGeom = new THREE.CircleGeometry(R_OUTER, 160);
    const ceilingMat = new THREE.MeshBasicMaterial({ color: '#13090D', side: THREE.BackSide });
    const ceiling = new THREE.Mesh(ceilingGeom, ceilingMat);
    ceiling.rotation.x = -Math.PI / 2;
    ceiling.position.y = WALL_H;
    scene.add(ceiling);

    // Shared Print Geometries & Materials (Soft crimson-warm gallery spotlight halo + deep shadow)
    const haloTex = makeRadialSoftTex('rgba(216, 78, 102, 0.24)', 0.3);
    const shadowTex = makeRadialSoftTex('rgba(4, 1, 2, 0.62)', 0.25);

    const haloGeom = new THREE.PlaneGeometry(PW * 2.1, PH * 1.75);
    const haloMat = new THREE.MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      depthWrite: false,
      fog: true,
    });

    const shadowGeom = new THREE.PlaneGeometry(PW * 1.25, PH * 1.18);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      fog: true,
    });

    const frameGeom = new THREE.BoxGeometry(PW + 0.07, PH + 0.07, 0.06);
    const frameMat = new THREE.MeshBasicMaterial({ color: '#8F6A47' });

    const printGeom = new THREE.PlaneGeometry(PW, PH);
    const labelGeom = new THREE.PlaneGeometry(0.92, (0.92 * 260) / 640);

    // 9 Print Materials & 9 Plaque Label Materials
    const printMats: THREE.MeshBasicMaterial[] = milestones.map(
      () => new THREE.MeshBasicMaterial({ color: '#241319' })
    );
    const printTextures: THREE.Texture[] = [];
    const labelTextures: THREE.CanvasTexture[] = milestones.map((m) => renderPlaqueTexture(m));
    const labelMats: THREE.MeshBasicMaterial[] = labelTextures.map(
      (tex) => new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    );

    const printEntries: PrintEntry[] = [];

    const addPrintGroup = (angle: number, isOuter: boolean, milestoneIdx: number) => {
      const group = new THREE.Group();
      const rad = isOuter ? R_OUTER - 0.02 : R_INNER + 0.02;
      const gx = rad * Math.cos(angle);
      const gz = rad * Math.sin(angle);
      group.position.set(gx, 0, gz);
      if (isOuter) {
        group.lookAt(0, 0, 0);
      } else {
        group.lookAt(gx * 2, 0, gz * 2);
      }

      const halo = new THREE.Mesh(haloGeom, haloMat);
      halo.position.set(0, PY + 0.05, 0.005);
      group.add(halo);

      const shadow = new THREE.Mesh(shadowGeom, shadowMat);
      shadow.position.set(0.05, PY - 0.06, 0.01);
      group.add(shadow);

      const frame = new THREE.Mesh(frameGeom, frameMat);
      frame.position.set(0, PY, 0.045);
      group.add(frame);

      const printMesh = new THREE.Mesh(printGeom, printMats[milestoneIdx]);
      printMesh.position.set(0, PY, 0.077);
      const entryIdx = printEntries.length;
      printMesh.userData.entryIdx = entryIdx;
      group.add(printMesh);

      const labelMesh = new THREE.Mesh(labelGeom, labelMats[milestoneIdx]);
      labelMesh.position.set(-PW / 2 + 0.46, PY - PH / 2 - 0.42, 0.02);
      group.add(labelMesh);

      scene.add(group);
      printEntries.push({ mesh: printMesh, milestoneIdx, angle, isOuter });
    };

    for (let s = 0; s < OUTER_COUNT; s++) {
      addPrintGroup((s * Math.PI * 2) / OUTER_COUNT, true, s % 9);
    }
    for (let k = 0; k < INNER_COUNT; k++) {
      addPrintGroup(((k + 0.5) * Math.PI * 2) / INNER_COUNT, false, (k + 4) % 9);
    }

    // Load all 9 bespoke CS / study / internship gouache prints as crisp SRGB textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const texLoader = new THREE.TextureLoader();
    const artLoadedPromise = Promise.all(
      milestones.map(
        (_, idx) =>
          new Promise<void>((resolve) => {
            texLoader.load(
              getGalleryPrintUrl(idx),
              (tex) => {
                if (disposed) {
                  tex.dispose();
                  resolve();
                  return;
                }
                tex.colorSpace = THREE.SRGBColorSpace;
                tex.anisotropy = maxAniso;
                tex.needsUpdate = true;
                printTextures.push(tex);
                printMats[idx].color.set('#FFFFFF');
                printMats[idx].map = tex;
                printMats[idx].needsUpdate = true;
                resolve();
              },
              undefined,
              () => resolve()
            );
          })
      )
    );

    // Responsive sizing & small-screen media query
    const smallMq = window.matchMedia(SMALL_SCREEN_QUERY);
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isSmall = smallMq.matches;
    let isPortraitSmall = isSmall && window.innerHeight > window.innerWidth;
    let isReduced = reducedMq.matches;

    const getWalkOffsetD = () => (isPortraitSmall ? 0.14 + 0.9 * STEP_ANGLE : 0.14);

    let W = window.innerWidth;
    let H = window.innerHeight;
    const resize = () => {
      W = galleryEl.clientWidth || window.innerWidth;
      H = galleryEl.clientHeight || window.innerHeight;
      isSmall = smallMq.matches;
      isPortraitSmall = isSmall && H > W;
      renderer.setSize(W, H, false);
      camera.aspect = W / Math.max(1, H);
      camera.fov = W >= H ? 56 : 70;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(galleryEl);
    resize();

    // Camera state: walking vs focusing vs intro glide
    const startD = getWalkOffsetD();
    let targetTh = startD;
    let curPose: CameraPose = {
      ...getWalkPose(startD, isPortraitSmall),
      th: startD + (isReduced ? 0 : 0.16),
      r: getWalkPose(startD, isPortraitSmall).r - (isReduced ? 0 : 0.35),
    };

    let introActive = false;
    let introStartMs = 0;
    const introFromPose: CameraPose = { ...curPose };

    let focusedEntryIdx: number | null = null;
    let glideActive = false;
    let glideStartMs = 0;
    let glideFrom: CameraPose = { ...curPose };
    let glideTo: CameraPose = { ...curPose };

    const applyCameraPose = (p: CameraPose) => {
      const cx = p.r * Math.cos(p.th);
      const cz = p.r * Math.sin(p.th);
      camera.position.set(cx, p.y, cz);

      const tx = Math.sin(p.th);
      const tz = -Math.cos(p.th);
      const nx = Math.cos(p.th);
      const nz = Math.sin(p.th);

      const dx = Math.cos(p.yaw) * tx + Math.sin(p.yaw) * nx;
      const dz = Math.cos(p.yaw) * tz + Math.sin(p.yaw) * nz;

      camera.lookAt(cx + dx, p.y + p.pitch, cz + dz);
    };

    const startGlide = (to: CameraPose) => {
      introActive = false;
      if (isReduced) {
        curPose = { ...to };
        targetTh = to.th;
        glideActive = false;
        return;
      }
      glideFrom = { ...curPose };
      glideTo = { ...to };
      glideStartMs = performance.now();
      glideActive = true;
    };

    const focusPrint = (entryIdx: number) => {
      const entry = printEntries[entryIdx];
      if (!entry) return;
      const targetAngle = nearestAngleCopy(entry.angle, curPose.th);
      focusedEntryIdx = entryIdx;
      setIsFocused(true);
      setActiveMilestoneIdx(entry.milestoneIdx);
      startGlide(getFocusPose(targetAngle, entry.isOuter, isPortraitSmall));
    };

    const stepBack = () => {
      if (focusedEntryIdx === null) return;
      focusedEntryIdx = null;
      setIsFocused(false);
      setShowOpenPill(false);
      const nextWalkTh = curPose.th + getWalkOffsetD();
      targetTh = nextWalkTh;
      startGlide(getWalkPose(nextWalkTh, isPortraitSmall));
    };

    const stepBy = (dir: 1 | -1) => {
      if (focusedEntryIdx !== null) {
        stepBack();
        return;
      }
      const D = getWalkOffsetD();
      targetTh = (Math.round((targetTh - D) / STEP_ANGLE) - dir) * STEP_ANGLE + D;
    };

    const projectPrintRect = (entryIdx: number): DOMRect => {
      const entry = printEntries[entryIdx];
      if (!entry) return new DOMRect(W * 0.35, H * 0.25, W * 0.3, H * 0.5);
      entry.mesh.updateWorldMatrix(true, false);
      const corners = [
        new THREE.Vector3(-PW / 2, -PH / 2, 0),
        new THREE.Vector3(PW / 2, -PH / 2, 0),
        new THREE.Vector3(-PW / 2, PH / 2, 0),
        new THREE.Vector3(PW / 2, PH / 2, 0),
      ];
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      corners.forEach((c) => {
        c.applyMatrix4(entry.mesh.matrixWorld).project(camera);
        const sx = (c.x * 0.5 + 0.5) * W;
        const sy = (-c.y * 0.5 + 0.5) * H;
        minX = Math.min(minX, sx);
        maxX = Math.max(maxX, sx);
        minY = Math.min(minY, sy);
        maxY = Math.max(maxY, sy);
      });
      return new DOMRect(minX, minY, Math.max(20, maxX - minX), Math.max(20, maxY - minY));
    };

    const openFocusedPrint = () => {
      if (focusedEntryIdx === null) return;
      const entry = printEntries[focusedEntryIdx];
      if (!entry) return;
      const rect = projectPrintRect(focusedEntryIdx);
      openMilestoneDetail(entry.milestoneIdx, rect);
    };

    const returnToMilestone = (milestoneIdx: number) => {
      // Find outer-wall copy of this milestone nearest current th
      let bestIdx = 0;
      let bestDist = Infinity;
      printEntries.forEach((entry, idx) => {
        if (!entry.isOuter || entry.milestoneIdx !== milestoneIdx) return;
        const copy = nearestAngleCopy(entry.angle, curPose.th);
        const d = Math.abs(copy - curPose.th);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });
      focusPrint(bestIdx);
    };

    engineRef.current.stepBy = stepBy;
    engineRef.current.stepBack = stepBack;
    engineRef.current.returnToMilestone = returnToMilestone;
    engineRef.current.openFocusedPrint = openFocusedPrint;

    // Opening animation once art texture + fonts ready (4s failsafe)
    const startEntrance = () => {
      if (disposed) return;
      // Re-render crisp plaques once Newsreader + DM Mono are loaded
      milestones.forEach((m, idx) => {
        const nextTex = renderPlaqueTexture(m);
        labelTextures[idx].dispose();
        labelTextures[idx] = nextTex;
        labelMats[idx].map = nextTex;
        labelMats[idx].needsUpdate = true;
      });
      setReady(true);
      if (!isReduced) {
        introStartMs = performance.now();
        introActive = true;
      } else {
        curPose = getWalkPose(targetTh, isPortraitSmall);
      }
    };

    const failsafe = window.setTimeout(startEntrance, 4000);
    Promise.all([artLoadedPromise, document.fonts?.ready ?? Promise.resolve()]).then(() => {
      window.clearTimeout(failsafe);
      startEntrance();
    });

    // Interactions: Wheel, Drag, Click Raycast, Hover Open Pill, Keyboard
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    const printMeshes = printEntries.map((e) => e.mesh);

    let dragActive = false;
    let dragMoved = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartTh = targetTh;

    const onWheel = (e: WheelEvent) => {
      if (engineRef.current.viewMode !== 'gallery') return;
      e.preventDefault();
      if (focusedEntryIdx !== null) {
        stepBack();
        return;
      }
      const mult = e.deltaMode === 1 ? 33 : 1;
      targetTh -= e.deltaY * mult * 0.0016;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (engineRef.current.viewMode !== 'gallery' || e.button !== 0) return;
      dragActive = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartTh = targetTh;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (engineRef.current.viewMode !== 'gallery') return;
      const rect = galleryEl.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      pointerNdc.set(nx, ny);

      if (dragActive) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (!dragMoved && Math.hypot(dx, dy) > 6) {
          dragMoved = true;
          setIsDragging(true);
          if (focusedEntryIdx !== null) {
            stepBack();
            dragStartTh = targetTh;
          }
        }
        if (dragMoved) {
          const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
          const rate = isSmall ? 0.0042 : 0.0022;
          targetTh = dragStartTh + delta * rate;
        }
        return;
      }

      if (e.pointerType === 'mouse') {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(printMeshes, false);
        const hitIdx = hits.length > 0 ? (hits[0].object.userData.entryIdx as number) : null;
        setIsHoveringPrint(hitIdx !== null);

        if (focusedEntryIdx !== null && hitIdx === focusedEntryIdx && !isSmall) {
          setShowOpenPill(true);
          if (pillRef.current) {
            pillRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
          }
        } else if (!isSmall) {
          setShowOpenPill(false);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragActive) return;
      const wasDrag = dragMoved;
      dragActive = false;
      dragMoved = false;
      setIsDragging(false);

      if (wasDrag || engineRef.current.viewMode !== 'gallery') return;

      const rect = galleryEl.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
      const hits = raycaster.intersectObjects(printMeshes, false);

      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.entryIdx as number;
        if (focusedEntryIdx === hitIdx) {
          openFocusedPrint();
        } else {
          focusPrint(hitIdx);
        }
      } else if (focusedEntryIdx !== null) {
        stepBack();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (engineRef.current.drawerOpen) {
          setDrawerOpen(false);
        } else if (engineRef.current.viewMode !== 'gallery') {
          setViewMode('gallery');
          returnToMilestone(engineRef.current.activeMilestoneIdx);
        } else if (focusedEntryIdx !== null) {
          stepBack();
        }
        return;
      }
      if (engineRef.current.viewMode !== 'gallery') return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        stepBy(-1);
      } else if (e.key === 'Enter' && focusedEntryIdx !== null) {
        e.preventDefault();
        openFocusedPrint();
      }
    };

    galleryEl.addEventListener('wheel', onWheel, { passive: false });
    galleryEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);

    // Main 60fps Render Loop
    let lastTs = performance.now();
    let rafId = 0;

    const renderLoop = (now: number) => {
      rafId = window.requestAnimationFrame(renderLoop);
      if (disposed || document.hidden) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (introActive) {
        const t = Math.min(1, (now - introStartMs) / 1400);
        const e = t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
        const walkGoal = getWalkPose(targetTh, isPortraitSmall);
        curPose.th = introFromPose.th + (walkGoal.th - introFromPose.th) * e;
        curPose.r = introFromPose.r + (walkGoal.r - introFromPose.r) * e;
        curPose.yaw = walkGoal.yaw;
        curPose.y = walkGoal.y;
        curPose.pitch = walkGoal.pitch;
        if (t >= 1) introActive = false;
      } else if (glideActive) {
        const t = Math.min(1, (now - glideStartMs) / 950);
        const eTh = 1 - Math.pow(1 - t, 4); // quartic ease-out
        const eYaw = 1 - Math.pow(1 - t, 2); // quadratic ease-out
        const eCub = 1 - Math.pow(1 - t, 3); // cubic ease-out

        curPose.th = glideFrom.th + (glideTo.th - glideFrom.th) * eTh;
        curPose.yaw = glideFrom.yaw + (glideTo.yaw - glideFrom.yaw) * eYaw;
        curPose.r = glideFrom.r + (glideTo.r - glideFrom.r) * eCub;
        curPose.y = glideFrom.y + (glideTo.y - glideFrom.y) * eCub;
        curPose.pitch = glideFrom.pitch + (glideTo.pitch - glideFrom.pitch) * eCub;

        if (t >= 1) {
          glideActive = false;
          if (focusedEntryIdx !== null && isSmall && pillRef.current) {
            const rect = projectPrintRect(focusedEntryIdx);
            pillRef.current.style.transform = `translate3d(${rect.left + rect.width / 2}px, ${rect.top + rect.height * 0.55}px, 0) translate(-50%, -50%)`;
            setShowOpenPill(true);
          }
        }
      } else if (focusedEntryIdx === null) {
        // Exponential walking follow (time constant 0.36s -> ~0.8s smooth glide tail)
        const walkGoal = getWalkPose(targetTh, isPortraitSmall);
        const alpha = isReduced ? 1 : 1 - Math.exp(-dt / 0.36);
        curPose.th += (targetTh - curPose.th) * alpha;
        curPose.r += (walkGoal.r - curPose.r) * alpha;
        curPose.yaw += (walkGoal.yaw - curPose.yaw) * alpha;
        curPose.y += (walkGoal.y - curPose.y) * alpha;
        curPose.pitch += (walkGoal.pitch - curPose.pitch) * alpha;
      }

      applyCameraPose(curPose);
      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(failsafe);
      ro.disconnect();
      galleryEl.removeEventListener('wheel', onWheel);
      galleryEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);

      outerWallGeom.dispose();
      outerWallMat.dispose();
      outerWallTex.dispose();
      innerWallGeom.dispose();
      innerWallMat.dispose();
      innerWallTex.dispose();
      floorGeom.dispose();
      floorMat.dispose();
      floorTex.dispose();
      ceilingGeom.dispose();
      ceilingMat.dispose();
      haloGeom.dispose();
      haloMat.dispose();
      haloTex.dispose();
      shadowGeom.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      frameGeom.dispose();
      frameMat.dispose();
      printGeom.dispose();
      labelGeom.dispose();
      printMats.forEach((m) => m.dispose());
      printTextures.forEach((t) => t.dispose());
      labelMats.forEach((m) => m.dispose());
      labelTextures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, [milestones, openMilestoneDetail]);

  const activeMilestone = milestones[activeMilestoneIdx] ?? milestones[0];
  const collectionNeighbors = useMemo(
    () => [0, 1, 2, 3].map((offset) => milestones[(activeMilestoneIdx + offset) % milestones.length]),
    [activeMilestoneIdx, milestones]
  );

  const savedMilestones = useMemo(
    () => milestones.filter((m) => savedBriefIds.includes(m.id)),
    [milestones, savedBriefIds]
  );

  const handleSaveToBrief = (id: string) => {
    setSavedBriefIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setDrawerOpen(true);
  };

  const handleRemoveFromBrief = (id: string) => {
    setSavedBriefIds((prev) => prev.filter((item) => item !== id));
  };

  const handleCopyBrief = async () => {
    const lines = savedMilestones.map(
      (m) => `• ${m.title} (${m.organization}, ${m.period}): ${m.highlights[0] ?? m.description}`
    );
    const text = `Vipul Adlak — Journey Brief\n\n${lines.join('\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 1800);
    } catch {
      // Clipboard blocked silently
    }
  };

  const returnToGallery = () => {
    setViewMode('gallery');
    engineRef.current.returnToMilestone(activeMilestoneIdx);
  };

  return (
    <div
      id="journey"
      className="zw"
      data-ready={ready}
      data-overlay={viewMode !== 'gallery'}
      tabIndex={-1}
      aria-label="Journey 3D curved gallery"
    >
      {/* 1. Gallery Sub-Navigation (cleanly below global FloatingNav) */}
      <div className="zw-subbar">
        <div className="zw-brand-group">
          <button type="button" onClick={returnToGallery} className="zw-logo">
            Journey Archive
          </button>
          <div className="zw-sublinks">
            <button
              type="button"
              onClick={returnToGallery}
              data-active={viewMode === 'gallery'}
              className="zw-sublink"
            >
              Gallery
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              data-active={viewMode === 'list'}
              className="zw-sublink"
            >
              All Milestones
            </button>
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="zw-sublink"
            >
              Résumé Sheet
            </button>
          </div>
        </div>

        <div className="zw-right-group">
          <button
            type="button"
            onClick={() => setResumeOpen(true)}
            className="zw-pill-btn"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>RÉSUMÉ</span>
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open saved journey brief drawer"
            className="zw-bag-btn"
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            {savedBriefIds.length > 0 && (
              <span className="zw-bag-badge">{savedBriefIds.length}</span>
            )}
          </button>
        </div>
      </div>

      {/* 2. 3D Curved Corridor WebGL Gallery */}
      <div
        ref={galleryRef}
        className="zw-gallery"
        data-hover={isHoveringPrint}
        data-dragging={isDragging}
      >
        <canvas ref={canvasRef} className="zw-canvas" />
        <div className="zw-veil" data-open={ready} aria-hidden="true" />
      </div>

      {/* 3. Gallery HUD Overlay */}
      <div className="zw-gui">
        {/* Left Navigation Arrows */}
        <div className="zw-arrows">
          <button
            type="button"
            onClick={() => engineRef.current.stepBy(-1)}
            aria-label="Previous milestone"
            className="zw-arrow-btn"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => engineRef.current.stepBy(1)}
            aria-label="Next milestone"
            className="zw-arrow-btn"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Dynamic Walk / Focus Hint */}
        <div className="zw-hint">
          <span className="zw-mask">
            <span className="zw-rise" style={{ animationDelay: '250ms' }}>
              {isFocused ? 'Click the print to inspect' : 'Scroll or drag to walk round'}
            </span>
          </span>
          <span className="zw-mask">
            <span className="zw-rise" style={{ animationDelay: '310ms' }}>
              {isFocused ? 'Esc or click away to step back' : 'Click any milestone to look closer'}
            </span>
          </span>
        </div>

        {/* Gallery / List Toggle */}
        <div className="zw-toggle" role="tablist" aria-label="Gallery view mode">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'gallery'}
            data-active={viewMode === 'gallery'}
            onClick={returnToGallery}
            className="zw-toggle-btn"
          >
            GALLERY
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'list'}
            data-active={viewMode === 'list'}
            onClick={() => setViewMode('list')}
            className="zw-toggle-btn"
          >
            LIST
          </button>
        </div>

        {/* Bottom-Left Oversized Caption Block */}
        <div className="zw-caption">
          <div className="zw-kicker">
            <span className="zw-mask">
              <span className="zw-rise" style={{ animationDelay: '370ms' }}>
                YOU ARE WALKING THROUGH
              </span>
            </span>
          </div>
          <div className="zw-headline-row">
            <h1 className="zw-h1">
              <span className="zw-mask">
                <span className="zw-rise" style={{ animationDelay: '430ms' }}>
                  CAREER TIMELINE
                </span>
              </span>
            </h1>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className="zw-enter-link"
            >
              <span className="zw-mask">
                <span className="zw-rise" style={{ animationDelay: '490ms' }}>
                  VIEW ALL MILESTONES →
                </span>
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. Hover Focus Pill ("OPEN MILESTONE") */}
      <div
        ref={pillRef}
        className="zw-open-pill"
        data-show={showOpenPill && viewMode === 'gallery'}
        onClick={() => engineRef.current.openFocusedPrint()}
      >
        OPEN MILESTONE
      </div>

      {/* 5. Milestone Detail Page */}
      <section
        ref={pageScrollRef}
        className="zw-page"
        data-open={viewMode === 'detail'}
        aria-label={`${activeMilestone.title} details`}
      >
        <div className="zw-page-grid">
          {/* Left Sticky Framed Print */}
          <div className="zw-page-left">
            <div ref={detailMatRef}>
              <CroppedArtBox
                index={activeMilestone.index}
                className="zw-art-mat"
                style={{ opacity: detailArtVisible ? 1 : 0 }}
              />
            </div>

            <div className="zw-page-meta" style={{ opacity: detailRevealed ? 1 : 0 }}>
              <span>0{activeMilestone.index + 1} / 09</span>
              <button
                type="button"
                onClick={returnToGallery}
                className="inline-flex items-center gap-1.5 hover:opacity-65"
              >
                <Box className="h-4 w-4" aria-hidden="true" />
                <span>View in gallery</span>
              </button>
              <button
                type="button"
                onClick={() => handleSaveToBrief(activeMilestone.id)}
                aria-label="Save milestone to brief"
                className="hover:opacity-65"
              >
                <Bookmark
                  className="h-4 w-4"
                  fill={savedBriefIds.includes(activeMilestone.id) ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* Right Editorial Detail Column */}
          <div className="zw-page-right" style={{ opacity: detailRevealed ? 1 : 0 }}>
            <h2 className="zw-detail-title">{activeMilestone.title}</h2>
            <p className="zw-detail-org">{activeMilestone.organization}</p>
            <p className="zw-detail-desc">{activeMilestone.description}</p>

            <p className="zw-detail-period">
              {activeMilestone.period} · {activeMilestone.kindLabel}
            </p>
            <p className="zw-detail-sub">{activeMilestone.location}</p>

            {/* Focus Area Chips */}
            <div className="zw-opt-group">
              <div className="zw-opt-label">
                FOCUS AREA
                <span>{activeMilestone.focusAreas[selectedFocusChip]}</span>
              </div>
              <div className="zw-chips">
                {activeMilestone.focusAreas.map((area, idx) => (
                  <button
                    key={area}
                    type="button"
                    data-selected={selectedFocusChip === idx}
                    onClick={() => setSelectedFocusChip(idx)}
                    className="zw-chip"
                  >
                    {area}
                  </button>
                ))}
              </div>
            </div>

            {/* Verified Skills Chips */}
            <div className="zw-opt-group">
              <div className="zw-opt-label">
                TECHNOLOGIES &amp; SKILLS
                <span>{activeMilestone.skills.length} verified</span>
              </div>
              <div className="zw-chips">
                {activeMilestone.skills.map((skill) => (
                  <span
                    key={skill}
                    className="zw-chip inline-flex items-center"
                    style={{ cursor: 'default' }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Row */}
            <div className="zw-action-row">
              <button
                type="button"
                onClick={() => handleSaveToBrief(activeMilestone.id)}
                className="zw-primary-btn"
              >
                {savedBriefIds.includes(activeMilestone.id)
                  ? 'SAVED IN BRIEF — OPEN'
                  : 'SAVE TO RECRUITER BRIEF'}
              </button>
              <button
                type="button"
                onClick={returnToGallery}
                className="zw-secondary-btn"
              >
                ← GALLERY
              </button>
            </div>

            {/* Smooth Height-Animated Accordions */}
            <div className="zw-accordions">
              {[
                {
                  title: 'Key Highlights & Work',
                  body: (
                    <ul className="space-y-2 list-disc pl-4">
                      {activeMilestone.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  ),
                },
                {
                  title: 'Verification & Timeline',
                  body: <p>{activeMilestone.verificationNote}</p>,
                },
                {
                  title: 'Core Portfolio Context',
                  body: (
                    <p>
                      Every milestone in this gallery reflects verified internships, academic
                      degrees, certifications, and technologies documented on Vipul Adlak’s résumé.
                    </p>
                  ),
                },
              ].map((acc, idx) => (
                <div
                  key={acc.title}
                  className="zw-acc-row"
                  data-open={openAccordion === idx}
                >
                  <button
                    type="button"
                    onClick={() => setOpenAccordion((prev) => (prev === idx ? null : idx))}
                    className="zw-acc-trigger"
                    aria-expanded={openAccordion === idx}
                  >
                    <span>{acc.title}</span>
                    <span className="zw-acc-plus" aria-hidden="true">
                      +
                    </span>
                  </button>
                  <div className="zw-acc-body">
                    <div className="zw-acc-inner">
                      <div className="zw-acc-content">{acc.body}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Warm Collection Band ("CONTINUE THE JOURNEY") */}
        <div className="zw-collection" style={{ opacity: detailRevealed ? 1 : 0 }}>
          <h3 className="zw-collection-heading">CONTINUE THE JOURNEY</h3>
          <div className="zw-collection-row">
            {collectionNeighbors.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={(e) => {
                  const imgEl = e.currentTarget.querySelector('.zw-card-img');
                  openMilestoneDetail(item.index, imgEl?.getBoundingClientRect() ?? null);
                }}
                className="zw-card"
              >
                <CroppedArtBox index={item.index} className="zw-card-img" />
                <p className="zw-card-title">{item.title}</p>
                <p className="zw-card-org">{item.organization}</p>
                <p className="zw-card-meta">
                  {item.year} · {item.kindLabel}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6. All 9 Milestones List View */}
      <section
        className="zw-list"
        data-open={viewMode === 'list'}
        aria-label="All journey milestones"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="zw-collection-heading" style={{ marginBottom: 0 }}>
            CAREER TIMELINE — ALL MILESTONES
          </h2>
          <button type="button" onClick={returnToGallery} className="zw-pill-btn">
            ← RETURN TO 3D GALLERY
          </button>
        </div>

        <div className="zw-list-grid">
          {milestones.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={(e) => {
                const imgEl = e.currentTarget.querySelector('.zw-card-img');
                openMilestoneDetail(item.index, imgEl?.getBoundingClientRect() ?? null);
              }}
              className="zw-card"
            >
              <CroppedArtBox index={item.index} className="zw-card-img" />
              <p className="zw-card-title">{item.title}</p>
              <p className="zw-card-org">{item.organization}</p>
              <p className="zw-card-meta">
                {item.year} · {item.kindLabel}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* 7. Warm Blush Recruiter Brief Drawer */}
      <div
        className="zw-drawer-backdrop"
        data-open={drawerOpen}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className="zw-drawer"
        data-open={drawerOpen}
        aria-label="Saved journey brief"
      >
        <div className="zw-drawer-head">
          <h3 className="zw-drawer-title">YOUR BRIEF</h3>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close brief drawer"
            className="p-1.5 hover:opacity-65"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="zw-drawer-items">
          {savedMilestones.length === 0 ? (
            <p className="mt-24 text-center font-mono text-xs tracking-widest opacity-60">
              NO MILESTONES SAVED YET
            </p>
          ) : (
            savedMilestones.map((item) => (
              <div key={item.id} className="zw-drawer-item">
                <CroppedArtBox index={item.index} className="zw-drawer-thumb" />
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      openMilestoneDetail(item.index);
                    }}
                    className="block truncate text-left text-sm font-medium hover:underline"
                  >
                    {item.title}
                  </button>
                  <p className="truncate text-xs italic opacity-75">{item.organization}</p>
                  <p className="mt-1 font-mono text-[11px] opacity-65">
                    {item.year} · {item.kindLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveFromBrief(item.id)}
                  aria-label={`Remove ${item.title}`}
                  className="p-1.5 opacity-60 hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="zw-drawer-foot">
          <div className="flex items-center justify-between font-mono text-xs">
            <span>SAVED MILESTONES</span>
            <span>{savedMilestones.length} / 09</span>
          </div>
          <button
            type="button"
            onClick={handleCopyBrief}
            disabled={savedMilestones.length === 0}
            className="zw-secondary-btn w-full inline-flex items-center justify-center gap-2 disabled:opacity-40"
          >
            {copiedBrief ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>BRIEF COPIED</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>COPY BRIEF SUMMARY</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              setResumeOpen(true);
            }}
            className="zw-primary-btn w-full"
          >
            OPEN FULL RÉSUMÉ →
          </button>
        </div>
      </aside>

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
