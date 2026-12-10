import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { studioEase } from '@/utilities/motion';

interface RoleSwitcherProps {
  roles: string[];
  intervalMs?: number;
}

export function RoleSwitcher({ roles, intervalMs = 3200 }: RoleSwitcherProps) {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (roles.length <= 1 || isPaused || prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % roles.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [roles.length, intervalMs, isPaused, prefersReducedMotion]);

  const currentRole = roles[index] ?? roles[0] ?? 'Software Developer';

  return (
    <div
      className="inline-flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]/80 px-3.5 py-2 backdrop-blur-sm"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent-secondary)]">
        role:
      </span>
      <div className="relative h-6 min-w-[13.5rem] overflow-hidden sm:min-w-[15rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={currentRole}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: studioEase }}
            className="absolute inset-0 flex items-center font-mono text-sm font-medium text-[var(--text-primary)]"
          >
            {currentRole}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}
