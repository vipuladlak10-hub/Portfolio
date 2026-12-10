import { StarfieldCanvas } from '@/components/background/StarfieldCanvas';

/**
 * Luminous Aurora Glass Backdrop with subtle hardware-accelerated starfield.
 * Places soft golden & pearl light orbs behind the frosted glass UI.
 */
export function StudioBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      {/* Base canvas */}
      <div className="absolute inset-0 bg-[var(--bg)] transition-colors duration-300" />

      {/* Hardware-accelerated shimmering starfield */}
      <StarfieldCanvas />

      {/* Subtle architectural glass grid */}
      <div
        className="absolute inset-0 opacity-75"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)',
          backgroundSize: '88px 88px',
          maskImage:
            'radial-gradient(ellipse 80% 70% at 50% 35%, #000 30%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 70% at 50% 35%, #000 30%, transparent 100%)',
        }}
      />

      {/* Primary Aurora Emerald Orb (top-right) */}
      <div
        className="absolute -top-36 right-[-8%] h-[42rem] w-[42rem] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, var(--ambient-violet) 0%, transparent 66%)',
        }}
      />

      {/* Sea-Glass Teal Orb (bottom-left) */}
      <div
        className="absolute -bottom-44 left-[-8%] h-[40rem] w-[40rem] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, var(--ambient-cyan) 0%, transparent 66%)',
        }}
      />

      {/* Warm Pearl-Gold Accent Orb (mid-center-left for rich glass refraction) */}
      <div
        className="absolute top-[36%] left-[22%] h-[28rem] w-[28rem] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, var(--ambient-warm) 0%, transparent 70%)',
        }}
      />
    </div>
  );
}
