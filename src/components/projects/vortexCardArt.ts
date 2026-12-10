import type { ProjectItem } from '@/types/projects';

export type VortexCardLayout = 'band' | 'full' | 'side';

export interface VortexProjectSpec {
  id: string;
  brand: string;
  title: string;
  headline: [string, string];
  layout: VortexCardLayout;
  color: string;
  ink: string;
  role: string;
  channels: string;
  year: string;
  stats: [
    { value: string; label: string },
    { value: string; label: string },
  ];
  summary: string;
  project: ProjectItem;
}

export function buildVortexSpecs(projects: ProjectItem[]): VortexProjectSpec[] {
  const byId = new Map(projects.map((p) => [p.id, p]));
  const get = (id: string) => byId.get(id) ?? projects[0];

  return [
    {
      id: 'resumetric',
      brand: 'Resumetric',
      title: 'AI Resume & Career Intelligence',
      headline: ['AI resume,', 'real signal.'],
      layout: 'band',
      color: '#D01C35',
      ink: '#FFF3F1',
      role: 'Solo Full-Stack & AI',
      channels: 'Web · iOS · Android',
      year: '2026',
      stats: [
        { value: '22+', label: 'Cross-platform screens' },
        { value: '45+', label: 'FastAPI REST endpoints' },
      ],
      summary:
        'Cross-platform AI career platform pairing OCR resume parsing, Llama 3.3 semantic ATS analysis, live ghost-text editing, mock interviews, and a single-container Docker deployment.',
      project: get('resumetric'),
    },
    {
      id: 'medfind',
      brand: 'MedFind',
      title: 'Healthcare Mobile Discovery',
      headline: ['Medicine,', 'when it counts.'],
      layout: 'full',
      color: '#FF5A3C',
      ink: '#FFF6F0',
      role: 'Mobile & Geospatial',
      channels: 'React Native · OSM · i18n',
      year: '2026',
      stats: [
        { value: '18', label: 'Mobile UI screens' },
        { value: '3', label: 'Languages · EN / KN / HI' },
      ],
      summary:
        'Privacy-conscious React Native healthcare app combining formulation matching, OpenStreetMap Overpass pharmacy lookup, 4-tier stock freshness transparency, and SHA-256 audit logging.',
      project: get('medfind'),
    },
    {
      id: 'vihaara',
      brand: 'VIHAARA',
      title: 'Time-Aware Urban Discovery',
      headline: ['Time is', 'the route.'],
      layout: 'side',
      color: '#E5E5E0',
      ink: '#141414',
      role: 'Product & Architecture',
      channels: 'Concept · Maps · Mobility',
      year: '2026',
      stats: [
        { value: '15', label: 'Designed UI screens' },
        { value: '10', label: 'Explore categories' },
      ],
      summary:
        'Conceptual location-aware discovery system governed by a 7-step deterministic temporal pruning gate that builds realistic 2-stop mini-itineraries around your exact free-time window.',
      project: get('vihaara'),
    },
    {
      id: 'wellbeing-analytics',
      brand: 'Wellbeing EDA',
      title: 'Student Stress Survey Analytics',
      headline: ['Data over', 'guesswork.'],
      layout: 'band',
      color: '#B3122B',
      ink: '#FFF1F1',
      role: 'Data Science & EDA',
      channels: 'Python · Pandas · ML',
      year: '2026',
      stats: [
        { value: '1,100', label: 'Student survey records' },
        { value: '87.91%', label: '5-fold RF accuracy' },
      ],
      summary:
        'Multi-stage exploratory analysis across 20 predictors and five wellbeing domains, auditing target-leakage hypotheses and validating a balanced 5-fold Random Forest comparison.',
      project: get('wellbeing-analytics'),
    },
    {
      id: 'mealmatrix',
      brand: 'MealMatrix',
      title: 'Structured Meal Planning App',
      headline: ['Plan once,', 'cook calm.'],
      layout: 'full',
      color: '#C9A27A',
      ink: '#141414',
      role: 'Web Application',
      channels: 'Prototype · Live Web',
      year: '2026',
      stats: [
        { value: 'Live', label: 'Deployed on Vercel' },
        { value: '7-Day', label: 'Weekly recipe matrix' },
      ],
      summary:
        'Clean culinary planning companion deployed live on Vercel to organize recipes, reduce daily cooking decision fatigue, and structure weekly meal workflows.',
      project: get('mealmatrix'),
    },
  ];
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Draws a rich, dark editorial software-studio backdrop tailored to each project
 * inside the clipped photo region of the 1024x640 WebGL card texture.
 */
function drawProjectBackdrop(
  ctx: CanvasRenderingContext2D,
  spec: VortexProjectSpec,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();

  // Deep atmospheric base gradient
  const baseGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  switch (spec.id) {
    case 'resumetric':
      baseGrad.addColorStop(0, '#12080c');
      baseGrad.addColorStop(0.55, '#25101a');
      baseGrad.addColorStop(1, '#3e1220');
      break;
    case 'medfind':
      baseGrad.addColorStop(0, '#09141d');
      baseGrad.addColorStop(0.55, '#132a3b');
      baseGrad.addColorStop(1, '#311a18');
      break;
    case 'vihaara':
      baseGrad.addColorStop(0, '#14131c');
      baseGrad.addColorStop(0.55, '#262036');
      baseGrad.addColorStop(1, '#1a1524');
      break;
    case 'wellbeing-analytics':
      baseGrad.addColorStop(0, '#110b12');
      baseGrad.addColorStop(0.55, '#261420');
      baseGrad.addColorStop(1, '#3a1424');
      break;
    default:
      baseGrad.addColorStop(0, '#16110c');
      baseGrad.addColorStop(0.55, '#2b2016');
      baseGrad.addColorStop(1, '#1d150e');
      break;
  }
  ctx.fillStyle = baseGrad;
  ctx.fillRect(x, y, w, h);

  // Volumetric studio spotlight glow
  const glow = ctx.createRadialGradient(
    x + w * 0.72,
    y + h * 0.28,
    12,
    x + w * 0.72,
    y + h * 0.28,
    w * 0.65
  );
  glow.addColorStop(0, `${spec.color}70`);
  glow.addColorStop(0.45, `${spec.color}22`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, w, h);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(255,255,255,0.055)';
  ctx.lineWidth = 1;
  const step = 44;
  for (let gx = x + step; gx < x + w; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
    ctx.stroke();
  }
  for (let gy = y + step; gy < y + h; gy += step) {
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
    ctx.stroke();
  }

  // Bespoke engineering visual motif per project
  if (spec.id === 'resumetric') {
    // ATS score ring + semantic match bars
    const cx = x + w * 0.74;
    const cy = y + h * 0.52;
    const rad = Math.min(w, h) * 0.3;
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ff4d6d';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, rad, -Math.PI * 0.5, Math.PI * 1.15);
    ctx.stroke();

    // Document schematic lines on left
    for (let i = 0; i < 6; i++) {
      const ly = y + h * 0.24 + i * 36;
      const lw = w * (0.24 + ((i * 19) % 22) / 100);
      ctx.fillStyle = i === 0 ? 'rgba(255,243,241,0.75)' : 'rgba(255,243,241,0.22)';
      roundedRectPath(ctx, x + 54, ly, lw, 12, 6);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,243,241,0.92)';
    ctx.font = '700 32px "Anybody", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ATS', cx, cy - 10);
    ctx.font = '500 18px "Anybody", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,243,241,0.65)';
    ctx.fillText('LLAMA 3.3', cx, cy + 20);
  } else if (spec.id === 'medfind') {
    // Geospatial radar arcs + OSM pharmacy nodes
    const cx = x + w * 0.65;
    const cy = y + h * 0.44;
    for (let r = 70; r <= 280; r += 65) {
      ctx.strokeStyle = 'rgba(255, 160, 130, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    const pins = [
      [cx - 120, cy - 45],
      [cx + 95, cy - 85],
      [cx + 150, cy + 40],
      [cx - 40, cy + 105],
      [cx + 10, cy - 10],
    ];
    ctx.strokeStyle = 'rgba(255, 90, 60, 0.38)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    pins.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    pins.forEach(([px, py], idx) => {
      ctx.fillStyle = idx === 4 ? '#FF5A3C' : 'rgba(255,246,240,0.85)';
      ctx.beginPath();
      ctx.arc(px, py, idx === 4 ? 11 : 6, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (spec.id === 'vihaara') {
    // Time-radius concentric arcs + 2-stop triangular loop
    const cx = x + w * 0.56;
    const cy = y + h * 0.52;
    [90, 165, 240].forEach((r, idx) => {
      ctx.strokeStyle = idx === 1 ? 'rgba(229,229,224,0.38)' : 'rgba(229,229,224,0.14)';
      ctx.setLineDash(idx === 2 ? [8, 8] : []);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    const pA = [cx, cy];
    const pB = [cx - 135, cy - 90];
    const pC = [cx + 125, cy - 45];
    ctx.strokeStyle = '#E5E5E0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pA[0], pA[1]);
    ctx.lineTo(pB[0], pB[1]);
    ctx.lineTo(pC[0], pC[1]);
    ctx.closePath();
    ctx.stroke();
    [pA, pB, pC].forEach(([px, py]) => {
      ctx.fillStyle = '#E5E5E0';
      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (spec.id === 'wellbeing-analytics') {
    // 5-domain correlation bars + distribution curve
    const bars = [0.42, 0.78, 0.64, 0.91, 0.55, 0.84, 0.71, 0.88, 0.49, 0.76, 0.66];
    const bw = (w - 140) / bars.length;
    bars.forEach((v, idx) => {
      const bh = v * (h * 0.58);
      const bx = x + 70 + idx * bw;
      const by = y + h - 46 - bh;
      ctx.fillStyle = idx === 3 || idx === 7 ? '#ff4d6d' : 'rgba(255,241,241,0.22)';
      roundedRectPath(ctx, bx + 6, by, bw - 14, bh, 8);
      ctx.fill();
    });
    // Smooth curve overlay
    ctx.strokeStyle = 'rgba(255,241,241,0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    bars.forEach((v, idx) => {
      const px = x + 70 + idx * bw + bw * 0.5;
      const py = y + h - 46 - v * (h * 0.58) - 18;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  } else {
    // MealMatrix weekly structured grid
    const cols = 7;
    const rows = 3;
    const padX = 56;
    const padY = 64;
    const gw = (w - padX * 2) / cols;
    const gh = (h * 0.52) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = x + padX + c * gw + 6;
        const cy = y + padY + r * gh + 6;
        const active = (r + c) % 3 === 0;
        ctx.fillStyle = active ? 'rgba(201,162,122,0.52)' : 'rgba(255,255,255,0.09)';
        roundedRectPath(ctx, cx, cy, gw - 12, gh - 12, 10);
        ctx.fill();
      }
    }
  }

  ctx.restore();
}

function drawBrandPill(
  ctx: CanvasRenderingContext2D,
  name: string,
  rightX: number,
  centerY: number,
  size: number,
  inkColor: string,
  dotInnerColor: string
) {
  ctx.save();
  ctx.font = `800 ${size}px "Anybody", system-ui, sans-serif`;
  if ('fontStretch' in ctx) {
    (ctx as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = 'condensed';
  }
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';
  ctx.fillStyle = inkColor;
  ctx.fillText(name, rightX, centerY);

  const textW = ctx.measureText(name).width;
  const dotR = size * 0.34;
  const dotX = rightX - textW - dotR * 1.9;
  ctx.fillStyle = inkColor;
  ctx.beginPath();
  ctx.arc(dotX, centerY, dotR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = dotInnerColor;
  ctx.beginPath();
  ctx.arc(dotX, centerY, dotR * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  weight: number,
  stretch: CanvasFontStretch,
  startSize: number,
  maxWidth: number
): number {
  let sz = startSize;
  while (sz > 24) {
    ctx.font = `${weight} ${sz}px "Anybody", system-ui, sans-serif`;
    if ('fontStretch' in ctx) {
      ctx.fontStretch = stretch;
    }
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (widest <= maxWidth) return sz;
    sz -= 2;
  }
  return sz;
}

/**
 * Renders one 1024x640 campaign card onto the supplied HTMLCanvasElement
 * following the exact Redline Works `band`, `side`, and `full` layouts.
 */
export function renderVortexCardCanvas(
  canvas: HTMLCanvasElement,
  spec: VortexProjectSpec
) {
  const W = 1024;
  const H = 640;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const m = 30;
  ctx.fillStyle = spec.color;
  ctx.fillRect(0, 0, W, H);

  if (spec.layout === 'band') {
    // Photo box in rounded rect from (30, 168) to bottom/right margins
    const px = m;
    const py = 168;
    const pw = W - m * 2;
    const ph = H - py - m;
    ctx.save();
    roundedRectPath(ctx, px, py, pw, ph, 20);
    ctx.clip();
    drawProjectBackdrop(ctx, spec, px, py, pw, ph);
    ctx.restore();

    // Headline centered vertically in top 168px band
    const lines = spec.headline;
    const sz = fitFontSize(ctx, lines, 800, 'condensed', 66, 620);
    const lh = sz * 0.94;
    const totalH = lines.length * lh;
    let ty = (168 - totalH) / 2 + sz * 0.78;
    ctx.fillStyle = spec.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `800 ${sz}px "Anybody", system-ui, sans-serif`;
    lines.forEach((line) => {
      ctx.fillText(line, 42, ty);
      ty += lh;
    });

    // Top-right brand pill
    drawBrandPill(ctx, spec.brand, W - 40, 64, 36, spec.ink, spec.color);
  } else if (spec.layout === 'side') {
    // Photo fills x: 250 -> right margin, full height inside margins
    const px = 250;
    const py = m;
    const pw = W - px - m;
    const ph = H - m * 2;
    ctx.save();
    roundedRectPath(ctx, px, py, pw, ph, 20);
    ctx.clip();
    drawProjectBackdrop(ctx, spec, px, py, pw, ph);
    ctx.restore();

    // Rotated -90deg uppercase headline up the left strip
    const lines = spec.headline.map((l) => l.toUpperCase());
    const sz = fitFontSize(ctx, lines, 900, 'extra-condensed', 102, H - 72);
    const lh = sz * 0.88;
    ctx.save();
    ctx.translate(42, H - 34);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = spec.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = `900 ${sz}px "Anybody", system-ui, sans-serif`;
    lines.forEach((line, i) => {
      ctx.fillText(line, 0, i * lh);
    });
    ctx.restore();

    // Top-right white brand pill over backdrop
    drawBrandPill(ctx, spec.brand, W - 56, 74, 32, '#FFFFFF', spec.color);
  } else {
    // Full bleed inside 18px frame (radius 22)
    const pad = 18;
    const px = pad;
    const py = pad;
    const pw = W - pad * 2;
    const ph = H - pad * 2;
    ctx.save();
    roundedRectPath(ctx, px, py, pw, ph, 22);
    ctx.clip();
    drawProjectBackdrop(ctx, spec, px, py, pw, ph);

    // Bottom darkening gradient
    const scrim = ctx.createLinearGradient(0, py + ph * 0.38, 0, py + ph);
    scrim.addColorStop(0, 'rgba(0,0,0,0)');
    scrim.addColorStop(1, 'rgba(0,0,0,0.68)');
    ctx.fillStyle = scrim;
    ctx.fillRect(px, py, pw, ph);
    ctx.restore();

    // White headline bottom-left
    const lines = spec.headline;
    const sz = fitFontSize(ctx, lines, 800, 'condensed', 74, 720);
    const lh = sz * 0.92;
    let ty = H - 62 - (lines.length - 1) * lh;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `800 ${sz}px "Anybody", system-ui, sans-serif`;
    lines.forEach((line) => {
      ctx.fillText(line, 58, ty);
      ty += lh;
    });

    // Top-right solid campaign-coloured pill badge
    ctx.save();
    ctx.font = '800 30px "Anybody", system-ui, sans-serif';
    const nameW = ctx.measureText(spec.brand).width;
    const pillW = nameW + 78;
    const pillH = 54;
    const pillX = W - 40 - pillW;
    const pillY = 40;
    ctx.fillStyle = spec.color;
    roundedRectPath(ctx, pillX, pillY, pillW, pillH, 27);
    ctx.fill();
    drawBrandPill(ctx, spec.brand, pillX + pillW - 22, pillY + pillH / 2, 30, spec.ink, spec.color);
    ctx.restore();
  }
}

/**
 * Renders subtle dark architectural depth frames for the receding vortex tail
 * behind the 5 real project cards so the spiral winds all the way into the light.
 */
export function renderVortexTailCanvas(canvas: HTMLCanvasElement, accentHex: string) {
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 256, 160);
  grad.addColorStop(0, '#171115');
  grad.addColorStop(1, '#26181f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 160);

  ctx.strokeStyle = `${accentHex}44`;
  ctx.lineWidth = 3;
  roundedRectPath(ctx, 10, 10, 236, 140, 14);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  roundedRectPath(ctx, 26, 28, 120, 10, 5);
  ctx.fill();
  roundedRectPath(ctx, 26, 48, 76, 8, 4);
  ctx.fill();
}
