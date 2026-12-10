import { useEffect, useRef, useState } from 'react';

interface BinaryScrambleProps {
  text: string;
  active?: boolean;
  staggerMs?: number;
  revealDelayMs?: number;
  hoverScramble?: boolean;
  className?: string;
}

/**
 * Splits text into characters that flicker through "0" and "1" before settling
 * into the real character — faithful to the PHOSPHOR binary decode mechanic.
 */
export function BinaryScramble({
  text,
  active = true,
  staggerMs = 28,
  revealDelayMs = 200,
  hoverScramble = false,
  className,
}: BinaryScrambleProps) {
  const [rendered, setRendered] = useState<string>(() => (active ? '' : text));
  const rafRef = useRef<number>(0);

  const runScramble = (source: string, stg: number, revDelay: number) => {
    window.cancelAnimationFrame(rafRef.current);

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setRendered(source);
      return;
    }

    const start = performance.now();
    const chars = Array.from(source);
    const totalDuration = chars.length * stg + revDelay + 120;

    const tick = (now: number) => {
      const elapsed = now - start;
      let out = '';
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        if (ch === ' ' || ch === '\n') {
          out += ch;
          continue;
        }
        const charStart = i * stg;
        if (elapsed < charStart) {
          out += '\u00A0';
        } else if (elapsed < charStart + revDelay) {
          out += Math.random() > 0.5 ? '1' : '0';
        } else {
          out += ch;
        }
      }
      setRendered(out);

      if (elapsed < totalDuration) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        setRendered(source);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (!active) return;
    runScramble(text, staggerMs, revealDelayMs);
    return () => window.cancelAnimationFrame(rafRef.current);
  }, [active, text, staggerMs, revealDelayMs]);

  return (
    <span
      className={className}
      onMouseEnter={hoverScramble ? () => runScramble(text, 20, 180) : undefined}
    >
      {rendered || text}
    </span>
  );
}
