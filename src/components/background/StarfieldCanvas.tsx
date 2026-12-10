import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTheme } from '@/hooks/useTheme';

interface Star {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
  isGold: boolean;
}

/**
 * Lightweight hardware-accelerated golden & pearl-white starfield canvas.
 * Pauses automatically under prefers-reduced-motion.
 */
export function StarfieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let pointerX = 0;
    let pointerY = 0;

    const count = width < 640 ? 42 : 88;
    const stars: Star[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.45 + 0.45,
      vx: (Math.random() - 0.5) * 0.14,
      vy: -(Math.random() * 0.16 + 0.04),
      alpha: Math.random() * 0.55 + 0.25,
      twinkleSpeed: Math.random() * 0.02 + 0.008,
      phase: Math.random() * Math.PI * 2,
      isGold: i % 3 !== 0,
    }));

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(1, width) - 0.5) * 18;
      pointerY = (e.clientY / Math.max(1, height) - 0.5) * 18;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const isDark = resolvedTheme === 'dark';
    let tick = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      tick += 1;

      for (const s of stars) {
        if (!prefersReducedMotion) {
          s.x += s.vx;
          s.y += s.vy;
          if (s.y < -4) s.y = height + 4;
          if (s.x < -4) s.x = width + 4;
          if (s.x > width + 4) s.x = -4;
        }

        const twinkle = prefersReducedMotion
          ? 1
          : 0.65 + 0.35 * Math.sin(tick * s.twinkleSpeed + s.phase);
        const a = s.alpha * twinkle * (isDark ? 0.9 : 0.45);

        const drawX = s.x + pointerX * (s.r * 0.35);
        const drawY = s.y + pointerY * (s.r * 0.35);

        ctx.beginPath();
        ctx.arc(drawX, drawY, s.r, 0, Math.PI * 2);
        if (s.isGold) {
          ctx.fillStyle = isDark
            ? `rgba(247, 218, 124, ${a})`
            : `rgba(184, 137, 31, ${a})`;
        } else {
          ctx.fillStyle = isDark
            ? `rgba(255, 255, 255, ${a})`
            : `rgba(10, 10, 10, ${a * 0.6})`;
        }
        ctx.fill();
      }
    };

    const loop = () => {
      draw();
      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    draw();
    if (!prefersReducedMotion) {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [prefersReducedMotion, resolvedTheme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
