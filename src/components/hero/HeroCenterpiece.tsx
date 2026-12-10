import { lazy, Suspense, useCallback, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTheme } from '@/hooks/useTheme';

const LazyHero3DCore = lazy(() => import('@/components/hero/Hero3DCore'));

function SpatialFallbackVisual() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <svg
        viewBox="0 0 320 320"
        aria-hidden="true"
        className="h-[84%] w-[84%] text-[var(--accent)]"
      >
        <defs>
          <radialGradient id="sapphireCrystalGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff8dc" stopOpacity="0.48" />
            <stop offset="45%" stopColor="#e5bd53" stopOpacity="0.24" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="160" cy="160" r="130" fill="url(#sapphireCrystalGlow)" />
        <ellipse
          cx="160"
          cy="160"
          rx="116"
          ry="44"
          transform="rotate(24 160 160)"
          fill="none"
          stroke="#fef3c7"
          strokeOpacity="0.55"
        />
        <ellipse
          cx="160"
          cy="160"
          rx="112"
          ry="40"
          transform="rotate(-30 160 160)"
          fill="none"
          stroke="#e5bd53"
          strokeOpacity="0.45"
        />
        {/* Isometric 4-layer glass stack fallback */}
        <polygon
          points="160,64 250,104 160,144 70,104"
          fill="var(--surface-elevated)"
          fillOpacity="0.9"
          stroke="#f7da7c"
          strokeWidth="1.5"
        />
        <polygon
          points="160,114 250,154 160,194 70,154"
          fill="var(--surface-elevated)"
          fillOpacity="0.82"
          stroke="#e5bd53"
          strokeWidth="1.5"
        />
        <polygon
          points="160,164 250,204 160,244 70,204"
          fill="var(--surface-elevated)"
          fillOpacity="0.74"
          stroke="#e5bd53"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}

/**
 * Spatial 3D Hero Centerpiece featuring a shimmering iridescent liquid-sapphire crystal,
 * halo rings, pointer parallax, drag rotation, and graceful WebGL fallback.
 */
export function HeroCenterpiece() {
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [telemetry, setTelemetry] = useState({ x: '0.0', y: '0.0', hovered: false });

  const handleUnavailable = useCallback(() => {
    setWebglUnavailable(true);
  }, []);

  return (
    <div
      aria-label="Interactive 3D shimmering sapphire crystal sculpture"
      className="relative flex w-full flex-col items-center"
    >
      <div className="relative aspect-square w-full max-w-[32rem] sm:aspect-[1/0.95]">
        {/* Shimmery blue & ice-white studio aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-6 rounded-full blur-3xl transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(circle, rgba(186, 230, 253, 0.16) 0%, var(--ambient-violet) 45%, transparent 74%)',
          }}
        />

        {/* Subtle telemetry */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-2 right-2 z-10 font-mono text-[10px] tracking-wider text-[var(--text-muted)]"
        >
          {telemetry.hovered ? `ORBIT(${telemetry.x}, ${telemetry.y})` : 'DRAG TO SPIN'}
        </div>

        {/* 3D WebGL Renderer or Vector Fallback */}
        <div className="relative z-10 h-full w-full">
          {webglUnavailable ? (
            <SpatialFallbackVisual />
          ) : (
            <Suspense fallback={<SpatialFallbackVisual />}>
              <LazyHero3DCore
                mode="architecture"
                theme={resolvedTheme}
                reducedMotion={prefersReducedMotion}
                onWebGLUnavailable={handleUnavailable}
                onTelemetryChange={setTelemetry}
              />
            </Suspense>
          )}
        </div>
      </div>
    </div>
  );
}
