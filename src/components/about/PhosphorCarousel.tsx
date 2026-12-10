import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ExploringItem } from '@/types/portfolio';

const POSTER_SHEET_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=' +
  encodeURIComponent(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261204_052646_70e44779-a76d-4d71-8b3b-22a0ff0cc17d.png'
  ) +
  '&w=2048&q=85';

// Exact 2x2 tile crops from the PHOSPHOR poster sheet
const POSTER_CROPS: string[] = [
  '96.69% 3.51%', // RAM Riders
  '3.40% 3.51%', // Bit Forest
  '3.40% 94.03%', // Signal Lost
  '96.69% 94.03%', // Null Island
  '96.69% 3.51%', // RAM Riders II
  '3.40% 3.51%', // Bit Forest II
];

const MARQUEE_WORDS = [
  'FULL-STACK SYSTEMS',
  'REST APIS',
  'GENERATIVE AI',
  'UI INTERACTION',
  'PYTHON AUTOMATION',
  'DATA STRUCTURES',
  'REACT.JS',
  'NODE.JS & SQL',
];

interface PhosphorCarouselProps {
  items: ExploringItem[];
  scrollDirRef: React.MutableRefObject<1 | -1>;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function PhosphorCarousel({ items, scrollDirRef }: PhosphorCarouselProps) {
  const [selectedIdx, setSelectedIdx] = useState(1);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hoverTimerRef = useRef<number | null>(null);

  const animRef = useRef({
    pos: 1,
    target: 1,
    hovered: null as number | null,
  });

  // 1. Direction-Flipping Marquee Loop
  useEffect(() => {
    const track = marqueeTrackRef.current;
    if (!track) return;
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReduced) return;

    let offsetPct = -25;
    let lastTs = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const speed = window.innerWidth <= 540 ? 6.5 : window.innerWidth <= 1024 ? 4.5 : 3.2;
      offsetPct -= scrollDirRef.current * speed * dt;
      if (offsetPct <= -50) offsetPct += 50;
      if (offsetPct > 0) offsetPct -= 50;

      track.style.transform = `translate3d(${offsetPct.toFixed(3)}%, 0, 0)`;
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [scrollDirRef]);

  const selectIndex = (next: number) => {
    const clamped = clamp(next, 0, items.length - 1);
    animRef.current.target = clamped;
    setSelectedIdx(clamped);
  };

  // 2. Smooth 3D Perspective + Hover Pop-Up Engine
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      rafId = window.requestAnimationFrame(loop);
      if (document.hidden) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const st = animRef.current;
      const k = 1 - Math.exp(-9 * dt);
      st.pos += (st.target - st.pos) * k;
      if (Math.abs(st.target - st.pos) < 0.0005) st.pos = st.target;

      const W = Math.max(320, window.innerWidth);
      const slideSpacing = W <= 560 ? W * 0.82 : W <= 990 ? W * 0.74 : Math.min(W * 0.455, 645);

      slideRefs.current.forEach((el, idx) => {
        if (!el) return;
        const dx = (idx - st.pos) * slideSpacing;
        const norm = clamp(dx / W, -1, 1);
        const isHovered = st.hovered === idx;
        const baseScale = 1 - Math.abs(norm) * 0.46;
        const scale = isHovered ? baseScale * 1.055 : baseScale;
        const liftY = isHovered ? -12 : 0;
        const rotY = norm * 42;
        const opacity = isHovered ? 1 : 1 - Math.min(0.45, Math.abs(norm) * 0.42);

        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${liftY}px, 0) perspective(${W}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(isHovered ? 200 : 100 - Math.round(Math.abs(idx - st.pos) * 10));
      });
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current);
    };
  }, [items.length]);

  const handleCardEnter = (idx: number) => {
    animRef.current.hovered = idx;
    setHoveredIdx(idx);
    if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current);
    // Smoothly bring the hovered card to center so hovering side cards glides & pops them up
    hoverTimerRef.current = window.setTimeout(() => {
      selectIndex(idx);
    }, 90);
  };

  const handleCardLeave = (idx: number) => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (animRef.current.hovered === idx) {
      animRef.current.hovered = null;
      setHoveredIdx(null);
    }
  };

  return (
    <>
      {/* Direction-Flipping Marquee */}
      <div className="ph-marquee-shell" aria-label="Technical focus marquee">
        <div ref={marqueeTrackRef} className="ph-marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {MARQUEE_WORDS.map((word) => (
                <span key={`${copy}-${word}`} className="ph-marquee-item">
                  <span>{word}</span>
                  <span className="ph-marquee-slash" aria-hidden="true">
                    ·
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Hover-to-Pop 3D Perspective Poster Carousel */}
      <div className="ph-carousel-viewport ph-carousel-viewport--hover">
        <div className="ph-carousel-stage">
          {items.map((item, idx) => (
            <div
              key={item.id}
              ref={(el) => {
                slideRefs.current[idx] = el;
              }}
              className="ph-poster-slide"
              data-selected={idx === selectedIdx}
              data-hovered={idx === hoveredIdx}
              onMouseEnter={() => handleCardEnter(idx)}
              onMouseLeave={() => handleCardLeave(idx)}
              onClick={() => selectIndex(idx)}
            >
              <div
                className="ph-poster-box"
                style={{
                  backgroundImage: `url(${POSTER_SHEET_URL})`,
                  backgroundSize: '213.333% auto',
                  backgroundPosition: POSTER_CROPS[idx % POSTER_CROPS.length],
                }}
              >
                <div className="ph-poster-overlay">
                  <span className="ph-poster-badge">{item.status}</span>
                  <div className="ph-poster-body">
                    <h3 className="ph-poster-topic">{item.topic}</h3>
                    <p className="ph-poster-desc">{item.description}</p>
                  </div>
                </div>
              </div>

              <div className="ph-poster-meta">
                <span>{item.topic}</span>
                <span>{item.technologies.slice(0, 3).join(' · ')}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="ph-carousel-controls" role="tablist" aria-label="Select exploring area">
          <button
            type="button"
            onClick={() => selectIndex(selectedIdx - 1)}
            disabled={selectedIdx === 0}
            aria-label="Previous exploring card"
            className="ph-carousel-arrow"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === selectedIdx}
              aria-label={`View ${item.topic}`}
              className="ph-carousel-dot"
              data-active={idx === selectedIdx}
              onMouseEnter={() => selectIndex(idx)}
              onClick={() => selectIndex(idx)}
            />
          ))}

          <button
            type="button"
            onClick={() => selectIndex(selectedIdx + 1)}
            disabled={selectedIdx === items.length - 1}
            aria-label="Next exploring card"
            className="ph-carousel-arrow"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );
}
