import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Briefcase,
  Code2,
  Compass,
  Cpu,
  FileText,
  Layers,
  Mail,
  User,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ResumeModal } from '@/components/ui/ResumeModal';
import { siteConfig } from '@/config/site';
import type { SectionId } from '@/types/portfolio';
import '@/styles/skyline-hero.css';

interface SkylineHeroSectionProps {
  onNavigate: (id: SectionId) => void;
}

const HERO_PLATE_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=' +
  encodeURIComponent(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261119_114206_b326116b-1b08-4b0a-95c7-e0b20c6986ee.png'
  ) +
  '&w=2048&q=85';

const ROOM_PLATE_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=' +
  encodeURIComponent(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261119_114205_7235737c-137f-49d3-b967-ff0d65b5c4d3.png'
  ) +
  '&w=2048&q=85';

const HERO_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261119_131845_acb065cd-9dea-4e18-8f20-1d2634228a92.mp4';

// Exact 19-stop twilight sky gradient from the brief
const SKY_STOPS: [number, string][] = [
  [0.0, 'rgb(98,115,201)'],
  [0.389, 'rgb(98,115,201)'],
  [0.411, 'rgb(103,118,203)'],
  [0.434, 'rgb(110,121,206)'],
  [0.457, 'rgb(117,124,208)'],
  [0.48, 'rgb(125,127,210)'],
  [0.503, 'rgb(133,131,211)'],
  [0.526, 'rgb(141,134,211)'],
  [0.549, 'rgb(148,136,212)'],
  [0.572, 'rgb(156,139,212)'],
  [0.595, 'rgb(165,142,210)'],
  [0.618, 'rgb(175,144,208)'],
  [0.641, 'rgb(187,148,204)'],
  [0.664, 'rgb(196,150,199)'],
  [0.687, 'rgb(204,153,195)'],
  [0.71, 'rgb(210,154,189)'],
  [0.732, 'rgb(215,155,184)'],
  [0.756, 'rgb(220,155,178)'],
  [0.779, 'rgb(224,152,171)'],
  [0.801, 'rgb(227,148,163)'],
  [1.0, 'rgb(227,148,163)'],
];

// Tower silhouette polygon in 2048x1360 source plate coordinates
const TOWER_POLY: [number, number][] = [
  [978, 1222],
  [986, 1150],
  [990, 700],
  [994, 420],
  [990, 340],
  [994, 316],
  [1054, 316],
  [1058, 340],
  [1062, 420],
  [1065, 1000],
  [1068, 1200],
  [1074, 1222],
];

// Cubic bezier evaluator
function makeBezier(x1: number, y1: number, x2: number, y2: number) {
  const sampleX = (t: number) =>
    ((1 - 3 * x2 + 3 * x1) * t + (3 * x2 - 6 * x1)) * t * t + 3 * x1 * t;
  const sampleY = (t: number) =>
    ((1 - 3 * y2 + 3 * y1) * t + (3 * y2 - 6 * y1)) * t * t + 3 * y1 * t;
  const slopeX = (t: number) =>
    (3 * (1 - 3 * x2 + 3 * x1) * t + 2 * (3 * x2 - 6 * x1)) * t + 3 * x1;

  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const dx = sampleX(t) - x;
      const d = slopeX(t);
      if (Math.abs(d) < 1e-6) break;
      t = Math.max(0, Math.min(1, t - dx / d));
    }
    return sampleY(t);
  };
}

// Monotone cubic spline for ln(S) pullback keyframes
const LN_S_T = [9.0, 9.2, 9.5, 9.8, 10.1, 10.4, 10.63, 10.8, 10.97, 11.1, 11.3];
const LN_S_V = [1.93, 1.749, 1.526, 1.253, 0.956, 0.642, 0.358, 0.166, 0.058, 0, 0];

function makeMonotoneSpline(xs: number[], ys: number[]) {
  const n = xs.length;
  const dxs: number[] = [];
  const ms: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = xs[i + 1] - xs[i];
    dxs.push(dx);
    ms.push((ys[i + 1] - ys[i]) / dx);
  }
  const c1s: number[] = [ms[0]];
  for (let i = 0; i < dxs.length - 1; i++) {
    const m = ms[i];
    const mNext = ms[i + 1];
    if (m * mNext <= 0) {
      c1s.push(0);
    } else {
      const dx = dxs[i];
      const dxNext = dxs[i + 1];
      const common = dx + dxNext;
      c1s.push((3 * common) / ((common + dxNext) / m + (common + dx) / mNext));
    }
  }
  c1s.push(ms[ms.length - 1]);

  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * h * c1s[i] +
      (-2 * t3 + 3 * t2) * ys[i + 1] +
      (t3 - t2) * h * c1s[i + 1]
    );
  };
}

const evalLnS = makeMonotoneSpline(LN_S_T, LN_S_V);
const easePan = makeBezier(0.45, 0.6, 0.65, 1);
const easeSkyRise1 = makeBezier(0.08, 0.9, 0.45, 0.95);
const easeSkyRise2 = makeBezier(0.45, 0, 0.55, 1);
const easeWordRise = makeBezier(0.3, 0.15, 0.2, 1);
const easeCopyIn = makeBezier(0.22, 1, 0.36, 1);
const easeCopyOut = makeBezier(0.5, 0, 0.75, 0.4);
const easePush = makeBezier(0.45, 0, 0.55, 1);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

interface RoomChapterCard {
  sectionId: SectionId;
  chapter: string;
  title: string;
  subtitle: string;
  badge: string;
  gradient: string;
  tag: string;
  specs: [string, string, string];
}

const ROOM_PORTFOLIO_CARDS: RoomChapterCard[] = [
  {
    sectionId: 'about',
    chapter: '01 · ABOUT',
    title: 'About & Profile',
    subtitle: 'B.Tech CSE · Bangalore',
    badge: 'Profile',
    gradient: 'linear-gradient(135deg, #1b2452 0%, #3a3478 52%, #8663a8 100%)',
    tag: 'Snapshot · Focus · Mindset',
    specs: ['Bio', 'Focus', 'Mindset'],
  },
  {
    sectionId: 'projects',
    chapter: '02 · PROJECTS',
    title: 'Selected Works',
    subtitle: 'Resumetric, MedFind & more',
    badge: '5 Works',
    gradient: 'linear-gradient(135deg, #122645 0%, #1e4b6e 52%, #4e7ca8 100%)',
    tag: 'Case Studies · Live Apps',
    specs: ['5 Apps', 'AI', 'EDA'],
  },
  {
    sectionId: 'journey',
    chapter: '03 · JOURNEY',
    title: 'Journey & Stack',
    subtitle: 'KodNest, Impetus & Certs',
    badge: 'Timeline',
    gradient: 'linear-gradient(135deg, #1f1d45 0%, #4a3568 55%, #b5738c 100%)',
    tag: 'Internships · Certs · Radar',
    specs: ['2 Roles', '3 Certs', 'Stack'],
  },
  {
    sectionId: 'contact',
    chapter: '04 · CONTACT',
    title: "Let's Connect",
    subtitle: 'Open to Software Roles',
    badge: 'Direct',
    gradient: 'linear-gradient(135deg, #15213d 0%, #2b3c6b 55%, #7c6ca6 100%)',
    tag: 'Email · LinkedIn · GitHub',
    specs: ['Email', 'LinkedIn', 'GitHub'],
  },
];

export function SkylineHeroSection({ onNavigate }: SkylineHeroSectionProps) {
  const [resumeOpen, setResumeOpen] = useState(false);

  const storyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const backCvRef = useRef<HTMLCanvasElement>(null);
  const frontCvRef = useRef<HTMLCanvasElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const scriptRef = useRef<HTMLSpanElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const buildRef = useRef<HTMLDivElement>(null);
  const paraRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const roomDockRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([null, null, null, null]);

  useEffect(() => {
    const story = storyRef.current;
    const stage = stageRef.current;
    const backCv = backCvRef.current;
    const frontCv = frontCvRef.current;
    if (!story || !stage || !backCv || !frontCv) return;

    const backCtx = backCv.getContext('2d', { alpha: false });
    const frontCtx = frontCv.getContext('2d', { alpha: true });
    if (!backCtx || !frontCtx) return;

    const mainEl = document.getElementById('main-content');
    let rafId = 0;
    let disposed = false;
    let introStartMs: number | null = null;
    let targetScrollTop = mainEl ? mainEl.scrollTop : 0;
    let pCur = 0;
    let lastTs = performance.now();
    let dirty = true;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isReduced = reducedMotionQuery.matches;

    // Pre-baked offscreen plates (1440x956 — crisp & super fast to drawImage at 60fps!)
    const OFF_W = 1440;
    const OFF_H = 956;
    const skylineOff = document.createElement('canvas');
    skylineOff.width = OFF_W;
    skylineOff.height = OFF_H;
    const towerOff = document.createElement('canvas');
    towerOff.width = OFF_W;
    towerOff.height = OFF_H;
    const roomOff = document.createElement('canvas');
    roomOff.width = OFF_W;
    roomOff.height = OFF_H;

    let heroReady = false;
    let roomReady = false;
    let videoPlaying = false;

    // Off-DOM looping harbour video (drawn straight onto backCv — zero GPU tile drops!)
    const heroVid = document.createElement('video');
    heroVid.src = HERO_VIDEO_URL;
    heroVid.muted = true;
    heroVid.loop = true;
    heroVid.playsInline = true;
    heroVid.preload = 'auto';
    heroVid.crossOrigin = 'anonymous';

    const syncVideo = () => {
      if (isReduced) {
        heroVid.pause();
        videoPlaying = false;
      } else {
        heroVid
          .play()
          .then(() => {
            if (!disposed) {
              videoPlaying = true;
              dirty = true;
            }
          })
          .catch(() => {
            videoPlaying = false;
          });
      }
    };

    const onReducedChange = () => {
      isReduced = reducedMotionQuery.matches;
      syncVideo();
      dirty = true;
    };
    reducedMotionQuery.addEventListener('change', onReducedChange);

    // Load Hero Plate & bake masked skyline + masked glowing tower ONCE
    const heroImg = new Image();
    heroImg.crossOrigin = 'anonymous';
    const heroReadyPromise = new Promise<void>((resolve) => {
      heroImg.onload = () => {
        if (disposed) {
          resolve();
          return;
        }
        // 1. Bake Skyline Plate (smooth alpha gradient 61% -> 65.2%)
        const sCtx = skylineOff.getContext('2d');
        if (sCtx) {
          sCtx.clearRect(0, 0, OFF_W, OFF_H);
          sCtx.drawImage(heroImg, 0, 0, OFF_W, OFF_H);
          sCtx.globalCompositeOperation = 'destination-in';
          const sMask = sCtx.createLinearGradient(0, OFF_H * 0.61, 0, OFF_H * 0.652);
          sMask.addColorStop(0, 'rgba(0,0,0,0)');
          sMask.addColorStop(1, 'rgba(0,0,0,1)');
          sCtx.fillStyle = sMask;
          sCtx.fillRect(0, 0, OFF_W, OFF_H);
          sCtx.globalCompositeOperation = 'source-over';
        }

        // 2. Bake Tower Layer (exact polygon + soft radial crown glow)
        const tCtx = towerOff.getContext('2d');
        if (tCtx) {
          tCtx.clearRect(0, 0, OFF_W, OFF_H);
          const sx = OFF_W / 2048;
          const sy = OFF_H / 1360;

          // Build alpha mask first
          tCtx.fillStyle = '#ffffff';
          tCtx.beginPath();
          TOWER_POLY.forEach(([px, py], i) => {
            if (i === 0) tCtx.moveTo(px * sx, py * sy);
            else tCtx.lineTo(px * sx, py * sy);
          });
          tCtx.closePath();
          tCtx.fill();

          // Soft crown glow ellipse at (1024, 322)
          const gx = 1024 * sx;
          const gy = 322 * sy;
          const grad = tCtx.createRadialGradient(gx, gy, 10 * sx, gx, gy, 88 * sx);
          grad.addColorStop(0, 'rgba(255,255,255,1)');
          grad.addColorStop(0.5, 'rgba(255,255,255,0.75)');
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          tCtx.fillStyle = grad;
          tCtx.beginPath();
          tCtx.ellipse(gx, gy, 92 * sx, 62 * sy, 0, 0, Math.PI * 2);
          tCtx.fill();

          // Intersect with hero plate
          tCtx.globalCompositeOperation = 'source-in';
          tCtx.drawImage(heroImg, 0, 0, OFF_W, OFF_H);
          tCtx.globalCompositeOperation = 'source-over';
        }

        heroReady = true;
        dirty = true;
        resolve();
      };
      heroImg.onerror = () => resolve();
    });
    heroImg.src = HERO_PLATE_URL;

    // Load Room Plate & bake chroma-keyed window + bottom floor fade ONCE
    const roomImg = new Image();
    roomImg.crossOrigin = 'anonymous';
    roomImg.onload = () => {
      if (disposed) return;
      const rCtx = roomOff.getContext('2d', { willReadFrequently: true });
      if (!rCtx) return;
      rCtx.drawImage(roomImg, 0, 0, OFF_W, OFF_H);
      try {
        const imgData = rCtx.getImageData(0, 0, OFF_W, OFF_H);
        const data = imgData.data;
        const fadeStartY = Math.floor(OFF_H * 0.86);
        const fadeSpan = Math.max(1, OFF_H - fadeStartY);
        for (let y = 0; y < OFF_H; y++) {
          const rowFade = y >= fadeStartY ? 1 - smoothstep(0, 1, (y - fadeStartY) / fadeSpan) : 1;
          const rowOffset = y * OFF_W * 4;
          for (let x = 0; x < OFF_W; x++) {
            const i = rowOffset + x * 4;
            const r = data[i] / 255;
            const g = data[i + 1] / 255;
            const b = data[i + 2] / 255;
            const m = Math.max(r, b);
            const k = g - m;
            let a = rowFade;
            if (k > 0.05) {
              a *= 1 - smoothstep(0.1, 0.38, k);
              data[i + 1] = Math.round(Math.min(g, m * 0.96) * 255);
            }
            if (a < 1) {
              data[i + 3] = Math.round(data[i + 3] * a);
            }
          }
        }
        rCtx.putImageData(imgData, 0, 0);
      } catch {
        // Fallback if canvas read fails
      }
      roomReady = true;
      dirty = true;
    };
    roomImg.src = ROOM_PLATE_URL;

    // Layout metrics (never read layout inside rAF!)
    const layout = {
      W: window.innerWidth,
      H: stage.clientHeight || window.innerHeight,
      dpr: Math.min(window.devicePixelRatio || 1, 1.5),
      scrollSpan: Math.max(1, Math.round(2.2 * (stage.clientHeight || window.innerHeight))),
      phone: false,
      s: 1,
      sc: 1,
      pw: 2048,
      ph: 1360,
      ox: 0,
      oy: 0,
      g: { x: 0, y: 0, w: 0, h: 0 },
      sEnd: 1,
      gyEnd: 0,
      cardsFinal: [
        { x: 0, y: 0, w: 266, fromLeft: true, row: 0 },
        { x: 0, y: 0, w: 266, fromLeft: false, row: 0 },
        { x: 0, y: 0, w: 266, fromLeft: true, row: 1 },
        { x: 0, y: 0, w: 266, fromLeft: false, row: 1 },
      ],
    };

    const measureCanvas = document.createElement('canvas');
    const measureCtx = measureCanvas.getContext('2d');

    const computeLayout = () => {
      const W = window.innerWidth;
      const H = stage.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const phone = H > 1.15 * W;
      const s = phone
        ? Math.min(W / 390, H / 700, 1.9)
        : Math.max(0.62, Math.min(1.35, Math.min(W / 1440, H / 900)));

      const travelPx = Math.round(2.2 * H);
      story.style.setProperty('--s', s.toFixed(4));
      story.style.setProperty('--travel', `${travelPx}px`);

      // Resize viewport canvases cleanly
      backCv.width = Math.round(W * dpr);
      backCv.height = Math.round(H * dpr);
      frontCv.width = Math.round(W * dpr);
      frontCv.height = Math.round(H * dpr);

      const sc = Math.max(W / 2048, H / 1360);
      const pw = 2048 * sc;
      const ph = 1360 * sc;
      const ox = (W - pw) / 2;
      const oy = (H - ph) / 2;
      const g = {
        x: ox + 1025 * sc,
        y: oy + 561.5 * sc,
        w: 1004 * sc,
        h: 773 * sc,
      };
      const sEnd = phone ? Math.min(1, (0.92 * W) / g.w) : 1;

      layout.W = W;
      layout.H = H;
      layout.dpr = dpr;
      layout.scrollSpan = Math.max(1, travelPx);
      layout.phone = phone;
      layout.s = s;
      layout.sc = sc;
      layout.pw = pw;
      layout.ph = ph;
      layout.ox = ox;
      layout.oy = oy;
      layout.g = g;
      layout.sEnd = sEnd;

      const navBottom = phone ? 84 : 88;

      if (buildRef.current) {
        if (phone) {
          buildRef.current.style.left = `${20 * s}px`;
          buildRef.current.style.top = `${navBottom + 16 * s}px`;
          const thumb = buildRef.current.querySelector<HTMLElement>('.skyline-thumb');
          if (thumb) {
            thumb.style.width = `${76 * s}px`;
            thumb.style.height = `${60 * s}px`;
          }
        } else {
          buildRef.current.style.left = `${(W * 93) / 1418}px`;
          buildRef.current.style.top = `${Math.max(navBottom + 14 * s, (H * 169) / 1012)}px`;
          const thumb = buildRef.current.querySelector<HTMLElement>('.skyline-thumb');
          if (thumb) {
            thumb.style.width = `${121 * s}px`;
            thumb.style.height = `${95 * s}px`;
          }
        }
      }

      const buildBottom = buildRef.current
        ? buildRef.current.offsetTop + buildRef.current.offsetHeight
        : navBottom + 96 * s;

      if (paraRef.current) {
        if (phone) {
          paraRef.current.classList.add('wrap');
          paraRef.current.style.left = `${20 * s}px`;
          paraRef.current.style.right = `${20 * s}px`;
          paraRef.current.style.top = 'auto';
          paraRef.current.style.bottom = `${0.045 * H}px`;
          paraRef.current.style.width = 'auto';
        } else if (H < 620) {
          paraRef.current.classList.add('wrap');
          paraRef.current.style.left = 'auto';
          paraRef.current.style.right = `${(W * 68) / 1418}px`;
          paraRef.current.style.top = `${Math.max(navBottom + 14 * s, (H * 182) / 1012)}px`;
          paraRef.current.style.bottom = 'auto';
          paraRef.current.style.width = `${0.4 * W}px`;
        } else {
          paraRef.current.classList.remove('wrap');
          paraRef.current.style.left = 'auto';
          paraRef.current.style.right = `${(W * 68) / 1418}px`;
          paraRef.current.style.top = `${Math.max(navBottom + 14 * s, (H * 182) / 1012)}px`;
          paraRef.current.style.bottom = 'auto';
          paraRef.current.style.width = 'auto';
        }
      }

      // Ink-measured Headline "PORTFOLIO" + Script "Vipul Adlak"
      if (measureCtx && wordRef.current && scriptRef.current) {
        measureCtx.font = '330 100px "Outfit", sans-serif';
        const mWord = measureCtx.measureText('PORTFOLIO');
        const capAscent = mWord.actualBoundingBoxAscent || 72;
        const fontAscent = mWord.fontBoundingBoxAscent || 92;
        const fontDescent = mWord.fontBoundingBoxDescent || 24;
        const rawInkW =
          (mWord.actualBoundingBoxLeft || 0) + (mWord.actualBoundingBoxRight || mWord.width);

        measureCtx.font = '400 100px "Pinyon Script", cursive';
        const mScript = measureCtx.measureText('Vipul Adlak');
        const sAsc = mScript.actualBoundingBoxAscent || 68;
        const sDesc = mScript.actualBoundingBoxDescent || 24;
        const sInkH = sAsc + sDesc;
        const sInkW =
          (mScript.actualBoundingBoxLeft || 0) +
          (mScript.actualBoundingBoxRight || mScript.width);
        const sFontAsc = mScript.fontBoundingBoxAscent || 88;
        const sFontDesc = mScript.fontBoundingBoxDescent || 30;

        let wordW: number;
        let cap: number;
        let inkLeft: number;
        let capTop: number;
        let scriptInkW: number;
        let scriptLeft: number;
        let scriptInkTop: number;

        if (phone) {
          wordW = W - 40 * s;
          cap = (wordW * 150) / 1303;
          inkLeft = 20 * s;
          scriptInkW = Math.min(W * 0.54, 260 * s);
          scriptLeft = 20 * s;
          const scriptScale = scriptInkW / Math.max(1, sInkW);
          scriptInkTop = buildBottom + 20 * s;
          capTop = scriptInkTop + sInkH * scriptScale * 1.04;
        } else {
          wordW = (W * 1303) / 1440;
          cap = Math.min(((150 * H) / 900) * 1.22, (wordW * 150) / 1303);
          wordW = Math.min(wordW, ((cap * 1303) / 150) * 1.25);
          inkLeft = (W * 70) / 1440;
          capTop = (H * 446) / 900;
          scriptInkW = Math.min((W * 406) / 1440, (wordW * 406) / 1303);
          scriptLeft = (W * 73) / 1440;
          const scriptScale = scriptInkW / Math.max(1, sInkW);
          scriptInkTop = capTop - sInkH * scriptScale * 0.836;
        }

        const wordFontSize = (100 * cap) / capAscent;
        const wordInkAtSize = rawInkW * (wordFontSize / 100);
        const scaleX = wordW / Math.max(1, wordInkAtSize);
        const halfLeading = (wordFontSize - (fontAscent + fontDescent) * (wordFontSize / 100)) / 2;
        const wordTop =
          capTop - (halfLeading + (fontAscent - capAscent) * (wordFontSize / 100));
        const wordLeft =
          inkLeft + (mWord.actualBoundingBoxLeft || 0) * (wordFontSize / 100) * scaleX;

        wordRef.current.style.fontSize = `${wordFontSize}px`;
        wordRef.current.style.left = `${wordLeft}px`;
        wordRef.current.style.top = `${wordTop}px`;
        wordRef.current.style.transform = `scaleX(${scaleX})`;

        const scriptFontSize = (100 * scriptInkW) / Math.max(1, sInkW);
        const sHalfLeading =
          (scriptFontSize - (sFontAsc + sFontDesc) * (scriptFontSize / 100)) / 2;
        const scriptTop =
          scriptInkTop - (sHalfLeading + (sFontAsc - sAsc) * (scriptFontSize / 100));
        const scriptBoxLeft =
          scriptLeft + (mScript.actualBoundingBoxLeft || 0) * (scriptFontSize / 100);

        scriptRef.current.style.fontSize = `${scriptFontSize}px`;
        scriptRef.current.style.left = `${scriptBoxLeft}px`;
        scriptRef.current.style.top = `${scriptTop}px`;
      }

      // Compute final 4-card positions inside the indigo room
      const cards = cardRefs.current.filter((c): c is HTMLButtonElement => c !== null);
      if (cards.length === 4) {
        if (phone) {
          const gap = 10 * s;
          const cw = Math.min(266 * s * 0.9, (W - 32 * s - gap) / 2);
          const cs = cw / 266;
          cards.forEach((c) => {
            c.style.setProperty('--cs', cs.toFixed(4));
            c.style.setProperty('--ph', '0.72');
          });
          const ch = cards[0].offsetHeight || 200 * cs;
          const gridH = 2 * ch + gap;
          const gridTop = H - 64 * s - gridH;
          const startX = (W - (2 * cw + gap)) / 2;

          layout.cardsFinal = [
            { x: startX, y: gridTop, w: cw, fromLeft: true, row: 0 },
            { x: startX + cw + gap, y: gridTop, w: cw, fromLeft: false, row: 0 },
            { x: startX, y: gridTop + ch + gap, w: cw, fromLeft: true, row: 1 },
            { x: startX + cw + gap, y: gridTop + ch + gap, w: cw, fromLeft: false, row: 1 },
          ];

          const minGyEnd = navBottom + 10 * s + (g.h * sEnd) / 2;
          const desiredGyEnd = gridTop - 6 * s - (860 - 561.5) * sc * sEnd;
          layout.gyEnd = Math.max(minGyEnd, Math.min(g.y, desiredGyEnd));
        } else {
          layout.gyEnd = g.y;
          const topBound = navBottom + 14 * s;
          const bottomBound = H - 62 * s;
          const rowGap = 14 * s;

          let cs = s;
          let phRatio = 1;
          const applyCardScale = (cScale: number, pRatio: number) => {
            cards.forEach((c) => {
              c.style.setProperty('--cs', cScale.toFixed(4));
              c.style.setProperty('--ph', pRatio.toFixed(4));
            });
          };

          applyCardScale(cs, phRatio);
          let ch = cards[0].offsetHeight || 240 * cs;

          while (2 * ch + rowGap > bottomBound - topBound && cs > 0.55) {
            cs = Math.max(0.55, cs - 0.05);
            applyCardScale(cs, phRatio);
            ch = cards[0].offsetHeight || 240 * cs;
          }
          while (2 * ch + rowGap > bottomBound - topBound && phRatio > 0.5) {
            phRatio = Math.max(0.5, phRatio - 0.08);
            applyCardScale(cs, phRatio);
            ch = cards[0].offsetHeight || 240 * cs;
          }

          const cw = cards[0].offsetWidth || 266 * cs;
          const mockTopY = (H * 185) / 998;
          const mockBotY = (H * 560) / 998;
          const yTop = Math.min(Math.max(topBound, mockTopY), bottomBound - 2 * ch - rowGap);
          const yBot = Math.max(Math.min(bottomBound - ch, mockBotY), topBound + ch + rowGap);

          const x1 = (W * 79) / 1418;
          const x2 = (W * (1351 - 12)) / 1418 - cw;
          const x3 = (W * 212) / 1418;
          const x4 = (W * (1221 - 12)) / 1418 - cw;

          layout.cardsFinal = [
            { x: x1, y: yTop, w: cw, fromLeft: true, row: 0 },
            { x: x2, y: yTop, w: cw, fromLeft: false, row: 0 },
            { x: x3, y: yBot, w: cw, fromLeft: true, row: 1 },
            { x: x4, y: yBot, w: cw, fromLeft: false, row: 1 },
          ];
        }
      }

      dirty = true;
    };

    const onScroll = () => {
      targetScrollTop = mainEl ? mainEl.scrollTop : window.scrollY;
      dirty = true;
    };
    if (mainEl) {
      mainEl.addEventListener('scroll', onScroll, { passive: true });
    } else {
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    const startIntro = () => {
      if (introStartMs !== null || disposed) return;
      computeLayout();
      introStartMs = performance.now();
      syncVideo();
      dirty = true;
    };

    const failsafeTimer = window.setTimeout(startIntro, 3000);
    Promise.all([heroReadyPromise, document.fonts?.ready ?? Promise.resolve()]).then(() => {
      window.clearTimeout(failsafeTimer);
      startIntro();
    });

    const onResize = () => computeLayout();
    window.addEventListener('resize', onResize, { passive: true });
    computeLayout();

    // Helper: apply exact Verane view transform to a 2D canvas context
    const applyViewTransform = (
      ctx: CanvasRenderingContext2D,
      rcx: number,
      rcy: number,
      rBottom: number,
      push: number,
      panY: number,
      kc: number,
      panScale: number,
      W: number,
      H: number
    ) => {
      ctx.translate(rcx, rBottom);
      ctx.scale(push, push);
      ctx.translate(-rcx, -rBottom);
      ctx.translate(rcx, rcy + panY);
      ctx.scale(kc * panScale, kc * panScale);
      ctx.translate(-W / 2, -H / 2);
    };

    // Main 60fps Dual-Canvas Render Loop
    const render = (now: number) => {
      if (disposed) return;
      rafId = window.requestAnimationFrame(render);

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const { W, H, dpr, scrollSpan, s, ox, oy, pw, ph, sc, g, sEnd, gyEnd, phone, cardsFinal } =
        layout;

      const pT = clamp01(targetScrollTop / scrollSpan);

      let I = isReduced ? 10 : introStartMs !== null ? (now - introStartMs) / 1000 : 0;
      if (pT > 0.01 && I < 6.5) I = 6.5;

      const introActive = I < 4.8;
      const scrollDiff = pT - pCur;
      const scrollActive = Math.abs(scrollDiff) >= 1e-4;
      const videoNeedsDraw = videoPlaying && heroVid.readyState >= 2 && !isReduced;

      if (!dirty && !introActive && !scrollActive && !videoNeedsDraw) {
        return;
      }
      dirty = false;

      if (isReduced) {
        pCur = pT >= 0.5 ? 1 : 0;
      } else if (scrollActive) {
        // Direct, silky momentum tracking (0.075s time constant)
        pCur += scrollDiff * (1 - Math.exp(-dt / 0.075));
        if (Math.abs(pT - pCur) < 1e-4) pCur = pT;
      } else {
        pCur = pT;
      }

      const T = 6.8 + pCur * 6.6;

      // Intro curves (snappy 4.2s choreography)
      const panProgress = easePan(prog(I, 0, 1.9));
      const panY = lerp(0.32 * H, 0, panProgress);
      const panScale = lerp(1.11, 1, panProgress);

      let skyOffsetNorm = 0.42;
      if (I >= 0.8 && I < 1.7) {
        skyOffsetNorm = lerp(0.42, -0.045, easeSkyRise1(prog(I, 0.8, 1.7)));
      } else if (I >= 1.7) {
        skyOffsetNorm = lerp(-0.045, 0, easeSkyRise2(prog(I, 1.7, 2.7)));
      }

      const wordRiseY = lerp(0.58 * H, 0, easeWordRise(prog(I, 1.8, 3.2)));
      const scriptRiseY = lerp(0.58 * H, 0, easeWordRise(prog(I, 1.95, 3.35)));
      const copyInP = easeCopyIn(prog(I, 3.3, 4.1));

      // Scroll exit curves
      const scriptExitP = easeCopyOut(prog(T, 6.82, 7.25));
      const headExitP = easeCopyOut(prog(T, 7.0, 7.42));
      const copyExitP = easeCopyOut(prog(T, 6.85, 7.35));

      // Pull-back through 3-pane window
      const lnS = T >= 9.0 ? evalLnS(T) : 1.93;
      const q = clamp01(1 - lnS / 1.93);
      const S = Math.exp(lnS) * Math.pow(sEnd, q);
      const gy = lerp(g.y, gyEnd, q);

      // Push-in on view
      const pushBase = lerp(1, 1.24, easePush(prog(T, 7.5, 8.35)));
      const push = lerp(pushBase, 1, q);

      let rLeft = 0;
      let rTop = 0;
      let rRight = W;
      let rBottom = H;
      if (T >= 8.98 && roomReady) {
        const gw = g.w * S;
        const gh = g.h * S;
        rLeft = Math.max(0, g.x - gw / 2);
        rRight = Math.min(W, g.x + gw / 2);
        rTop = Math.max(0, gy - gh / 2);
        rBottom = Math.min(H, gy + gh / 2);
      }
      const rW = Math.max(1, rRight - rLeft);
      const rH = Math.max(1, rBottom - rTop);
      const kc = Math.max(rW / Math.max(1, W), rH / Math.max(1, H));
      const rcx = (rLeft + rRight) / 2;
      const rcy = (rTop + rBottom) / 2;
      const skyRisePx = (skyOffsetNorm * H - panY) / Math.max(0.01, kc * panScale);

      // ── 1. DRAW BACK CANVAS (Sky Gradient + Skyline + Live Harbour Video) ──
      backCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      backCtx.fillStyle = '#6372c8';
      backCtx.fillRect(0, 0, W, H);

      backCtx.save();
      applyViewTransform(backCtx, rcx, rcy, rBottom, push, panY, kc, panScale, W, H);

      // Sky gradient covering 1.6x plate height
      const skyTop = oy - 0.6 * ph;
      const skyH = 1.6 * ph;
      const skyGrad = backCtx.createLinearGradient(0, skyTop, 0, skyTop + skyH);
      for (let i = 0; i < SKY_STOPS.length; i++) {
        skyGrad.addColorStop(SKY_STOPS[i][0], SKY_STOPS[i][1]);
      }
      backCtx.fillStyle = skyGrad;
      backCtx.fillRect(ox - pw * 0.25, skyTop, pw * 1.5, skyH + ph * 0.5);

      if (heroReady) {
        backCtx.drawImage(skylineOff, ox, oy + skyRisePx, pw, ph);
      }

      // Draw shimmering harbour water & lower city lights from video (rows 65%->100% of plate)
      if (videoNeedsDraw && heroVid.videoWidth > 0 && heroVid.videoHeight > 0) {
        const vw = heroVid.videoWidth;
        const vh = heroVid.videoHeight;
        // Video covers plate rows 208..1360 (1152px); harbour/water starts around plate row 920 (~62% down video)
        const srcY = vh * 0.62;
        const srcH = vh - srcY;
        const dstY = oy + skyRisePx + (208 + 1152 * 0.62) * sc;
        const dstH = 1152 * 0.38 * sc;
        backCtx.drawImage(heroVid, 0, srcY, vw, srcH, ox, dstY, pw, dstH);
      }
      backCtx.restore();

      // ── 2. DRAW FRONT CANVAS (Glowing Tower + Chroma-Keyed Indigo Room) ──
      frontCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      frontCtx.clearRect(0, 0, W, H);

      if (heroReady) {
        frontCtx.save();
        applyViewTransform(frontCtx, rcx, rcy, rBottom, push, panY, kc, panScale, W, H);
        frontCtx.drawImage(towerOff, ox, oy, pw, ph);
        frontCtx.restore();
      }

      if (T >= 8.98 && roomReady) {
        frontCtx.save();
        frontCtx.translate(g.x, gy);
        frontCtx.scale(S, S);
        frontCtx.translate(-g.x + ox, -g.y + oy);

        // Seamless edge fills around room plate (clipped automatically to viewport WxH by GPU!)
        // Top ceiling band
        frontCtx.fillStyle = '#151f3f';
        frontCtx.fillRect(-pw, -ph, pw * 3, ph + 2);

        // Bottom floor extension (blends seamlessly under the 86%->100% faded canvas edge)
        const floorGrad = frontCtx.createLinearGradient(0, ph * 0.75, 0, ph * 1.9);
        floorGrad.addColorStop(0, '#4a3d6a');
        floorGrad.addColorStop(0.5, '#2e2850');
        floorGrad.addColorStop(1, '#221d40');
        frontCtx.fillStyle = floorGrad;
        frontCtx.fillRect(-pw, ph * 0.75, pw * 3, ph * 1.25);

        // Side wall extensions
        const wallGrad = frontCtx.createLinearGradient(0, 0, 0, ph);
        wallGrad.addColorStop(0, '#151f3f');
        wallGrad.addColorStop(0.58, '#121b3b');
        wallGrad.addColorStop(0.61, '#272548');
        wallGrad.addColorStop(1, '#4a3d6a');
        frontCtx.fillStyle = wallGrad;
        frontCtx.fillRect(-pw, 0, pw + 2, ph);
        frontCtx.fillRect(pw - 2, 0, pw + 2, ph);

        // Chroma-keyed room plate itself
        frontCtx.drawImage(roomOff, 0, 0, pw, ph);
        frontCtx.restore();
      }

      // ── 3. UPDATE CRISP DOM OVERLAYS & 4 GLIDING PORTFOLIO CARDS ──
      if (headRef.current) {
        const y = wordRiseY + panY + headExitP * 25 * s;
        headRef.current.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
        headRef.current.style.opacity = `${(1 - headExitP).toFixed(3)}`;
      }

      if (scriptRef.current) {
        const y = scriptRiseY + panY + scriptExitP * 25 * s;
        scriptRef.current.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
        scriptRef.current.style.opacity = `${(1 - scriptExitP).toFixed(3)}`;
      }

      const copyOp = copyInP * (1 - copyExitP);
      const copyY = (1 - copyInP) * 18 * s + copyExitP * 25 * s;
      if (buildRef.current) {
        buildRef.current.style.opacity = `${copyOp.toFixed(3)}`;
        buildRef.current.style.transform = `translate3d(0, ${copyY.toFixed(2)}px, 0)`;
        buildRef.current.style.pointerEvents = copyOp > 0.2 ? 'auto' : 'none';
      }
      if (paraRef.current) {
        paraRef.current.style.opacity = `${copyOp.toFixed(3)}`;
        paraRef.current.style.transform = `translate3d(0, ${copyY.toFixed(2)}px, 0)`;
        paraRef.current.style.pointerEvents = copyOp > 0.2 ? 'auto' : 'none';
      }
      if (shadeRef.current) {
        shadeRef.current.style.opacity = phone ? `${copyOp.toFixed(3)}` : '0';
      }

      if (scrollHintRef.current) {
        const hintOp = prog(I, 3.6, 4.2) * (1 - prog(T, 6.82, 7.15));
        scrollHintRef.current.style.opacity = `${hintOp.toFixed(3)}`;
      }

      // 4 Gliding Portfolio Cards around the indigo room window
      cardRefs.current.forEach((card, idx) => {
        if (!card) return;
        const spec = cardsFinal[idx];
        const tStart = spec.row === 0 ? 10.65 : 11.05;
        const tEnd = spec.row === 0 ? 12.45 : 12.85;
        const pCard = easeCopyIn(prog(T, tStart, tEnd));
        const slideDist = spec.fromLeft ? -(spec.w + 80) : spec.w + 80;
        const curX = spec.x + (1 - pCard) * slideDist;
        const cardScale = 0.95 + 0.05 * pCard;
        const cardOp = clamp01(pCard * 1.9);
        card.style.transform = `translate3d(${curX.toFixed(2)}px, ${spec.y.toFixed(2)}px, 0) scale(${cardScale.toFixed(4)})`;
        card.style.opacity = cardOp.toFixed(3);
        card.style.pointerEvents = pCard > 0.5 ? 'auto' : 'none';
      });

      if (roomDockRef.current) {
        const dockP = easeCopyIn(prog(T, 11.4, 12.8));
        roomDockRef.current.style.opacity = dockP.toFixed(3);
        roomDockRef.current.style.transform = `translate3d(-50%, ${((1 - dockP) * 14).toFixed(2)}px, 0)`;
        roomDockRef.current.style.pointerEvents = dockP > 0.5 ? 'auto' : 'none';
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(failsafeTimer);
      heroVid.pause();
      heroVid.src = '';
      window.removeEventListener('resize', onResize);
      if (mainEl) {
        mainEl.removeEventListener('scroll', onScroll);
      } else {
        window.removeEventListener('scroll', onScroll);
      }
      reducedMotionQuery.removeEventListener('change', onReducedChange);
    };
  }, []);

  const handleStepIntoStudio = () => {
    const mainEl = document.getElementById('main-content');
    const story = storyRef.current;
    if (mainEl && story) {
      mainEl.scrollTo({
        top: story.offsetHeight - window.innerHeight,
        behavior: 'smooth',
      });
    }
  };

  const handleBackToSkyline = () => {
    const mainEl = document.getElementById('main-content');
    if (mainEl) {
      mainEl.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderCardIcon = (sectionId: SectionId) => {
    switch (sectionId) {
      case 'about':
        return <User className="h-3 w-3 shrink-0 text-[#65647d]" aria-hidden="true" />;
      case 'projects':
        return <Layers className="h-3 w-3 shrink-0 text-[#65647d]" aria-hidden="true" />;
      case 'journey':
        return <Briefcase className="h-3 w-3 shrink-0 text-[#65647d]" aria-hidden="true" />;
      case 'contact':
        return <Mail className="h-3 w-3 shrink-0 text-[#65647d]" aria-hidden="true" />;
      default:
        return <Compass className="h-3 w-3 shrink-0 text-[#65647d]" aria-hidden="true" />;
    }
  };

  return (
    <div id="home" ref={storyRef} className="skyline-story" tabIndex={-1} aria-label="Home skyline experience">
      <div ref={stageRef} className="skyline-stage">
        {/* 1. Back Canvas: Sky Gradient + Skyline Plate + Live Shimmering Harbour */}
        <canvas ref={backCvRef} className="skyline-canvas skyline-canvas--back" aria-hidden="true" />

        {/* 2. Giant "PORTFOLIO" Headline (behind tower) */}
        <div ref={headRef} className="skyline-head">
          <span ref={wordRef} className="skyline-word">
            PORTFOLIO
          </span>
        </div>

        {/* 3. Front Canvas: Glowing Supertall Tower + Chroma-Keyed Indigo Room */}
        <canvas ref={frontCvRef} className="skyline-canvas skyline-canvas--front" aria-hidden="true" />

        {/* 4. Cursive Script "Vipul Adlak" (in front of tower) */}
        <span ref={scriptRef} className="skyline-script">
          Vipul Adlak
        </span>

        {/* 5. Mobile Bottom Scrim */}
        <div ref={shadeRef} className="skyline-shade" aria-hidden="true" />

        {/* 6. "Shape Your Future." Block */}
        <div ref={buildRef} className="skyline-build">
          <button
            type="button"
            onClick={handleStepIntoStudio}
            aria-label="Scroll into studio room showcase"
            className="skyline-thumb"
            style={{
              backgroundImage: `linear-gradient(135deg, rgba(21,31,63,0.35), rgba(134,99,168,0.28)), url(${HERO_PLATE_URL})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center 68%',
            }}
          >
            <svg
              viewBox="0 0 34 38"
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: 'calc(30px * var(--s))',
                height: 'calc(34px * var(--s))',
                transform: 'translate(-40%, -50%)',
              }}
            >
              <path
                d="M4 3.5 C4 1.2 6.5 0 8.5 1.2 L30.5 15.7 C32.4 16.9 32.4 19.6 30.5 20.8 L8.5 35.3 C6.5 36.5 4 35.3 4 33 Z"
                fill="white"
              />
            </svg>
          </button>
          <div className="skyline-build-text">
            Shape Your
            <br />
            Future.
          </div>
        </div>

        {/* 7. Editorial Portfolio Paragraph */}
        <div ref={paraRef} className="skyline-para">
          <span>B.Tech Computer Science graduate engineering resilient </span>
          <span>full-stack web applications, REST APIs, and responsive </span>
          <span>React.js interfaces. Scroll to step inside the studio </span>
          <span>and explore About, Projects, Journey, and Contact.</span>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 font-sans text-xs font-semibold text-[#1d224a] shadow-md transition-transform hover:scale-105 cursor-pointer"
            >
              <span>Explore Projects</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (siteConfig.resume.url) {
                  window.open(siteConfig.resume.url, '_blank', 'noopener,noreferrer');
                } else {
                  setResumeOpen(true);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-[#151f3f]/45 px-3.5 py-1.5 font-sans text-xs font-medium text-white transition-colors hover:bg-[#151f3f]/65 cursor-pointer"
            >
              <span>View Résumé</span>
            </button>
          </div>
        </div>

        {/* Subtle Scroll Cue */}
        <div
          ref={scrollHintRef}
          className="pointer-events-none absolute inset-x-0 bottom-5 z-10 flex justify-center opacity-0"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#151f3f]/75 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-white/90">
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" aria-hidden="true" />
            <span>Scroll to step inside</span>
          </span>
        </div>

        {/* 8. Four Sliding Portfolio Chapter Cards inside the Indigo Room */}
        {ROOM_PORTFOLIO_CARDS.map((card, idx) => (
          <button
            key={card.sectionId}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            type="button"
            onClick={() => onNavigate(card.sectionId)}
            className="skyline-card"
            aria-label={`Open ${card.title} section`}
          >
            <div className="skyline-card-visual" style={{ background: card.gradient }}>
              <div className="flex items-center justify-between text-[10px] font-mono opacity-85">
                <span className="truncate">{card.chapter}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </div>
              <div className="min-w-0 space-y-1">
                <p className="truncate font-mono text-[10px] text-white/85">{card.tag}</p>
                <div className="h-1 w-2/3 rounded-full bg-white/35" />
              </div>
            </div>

            <div className="skyline-card-row">
              <div className="min-w-0">
                <p className="skyline-card-title">{card.title}</p>
                <p className="skyline-card-sub">{card.subtitle}</p>
              </div>
              <span className="skyline-card-badge">{card.badge}</span>
            </div>

            <div className="skyline-card-specs">
              <span className="skyline-card-spec-item">
                {renderCardIcon(card.sectionId)}
                <span className="truncate">{card.specs[0]}</span>
              </span>
              <span className="skyline-card-spec-item">
                <Cpu className="h-3 w-3 shrink-0 text-[#65647d]" aria-hidden="true" />
                <span className="truncate">{card.specs[1]}</span>
              </span>
              <span className="skyline-card-spec-item">
                <Code2 className="h-3 w-3 shrink-0 text-[#65647d]" aria-hidden="true" />
                <span className="truncate">{card.specs[2]}</span>
              </span>
            </div>
          </button>
        ))}

        {/* Room Bottom Action Dock (Contact + Résumé + Back to Skyline) */}
        <div ref={roomDockRef} className="skyline-room-dock">
          <div className="flex items-center gap-2 rounded-full border border-white/25 bg-[#151f3f]/92 px-3 py-1.5 shadow-xl">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 font-sans text-xs font-semibold text-[#1d224a] transition-transform hover:scale-105 cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Let&apos;s Connect</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (siteConfig.resume.url) {
                  window.open(siteConfig.resume.url, '_blank', 'noopener,noreferrer');
                } else {
                  setResumeOpen(true);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 font-sans text-xs font-medium text-white transition-colors hover:bg-white/20 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Résumé</span>
            </button>
            <button
              type="button"
              onClick={handleBackToSkyline}
              aria-label="Scroll back to twilight skyline"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/85 transition-colors hover:bg-white/20 hover:text-white cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
