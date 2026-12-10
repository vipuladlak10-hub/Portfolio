import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { profileConfig } from '@/config/profile';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { studioEase } from '@/utilities/motion';

export function DeveloperPhilosophy() {
  const statements = profileConfig.about.philosophy;
  const [activeId, setActiveId] = useState<string>(statements[0]?.id ?? '');
  const prefersReducedMotion = useReducedMotion();

  const activeItem = statements.find((item) => item.id === activeId) ?? statements[0];

  return (
    <div className="relative py-4">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
        {/* Editorial Stage — Focal Principle Display */}
        <div className="relative lg:col-span-6">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
            Engineering Manifesto
          </p>
          <h3 className="mt-1.5 font-display text-[length:var(--text-xl)] font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            My Developer Philosophy
          </h3>

          {activeItem && (
            <div className="relative mt-6 overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--surface)]/75 p-6 backdrop-blur-sm sm:p-8">
              {/* Oversized editorial index watermark */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-4 right-4 select-none font-display text-7xl font-bold tracking-tighter text-[var(--accent)]/10 sm:text-8xl"
              >
                {activeItem.index}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeItem.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.25, ease: studioEase }}
                  className="relative z-10 min-h-[8.5rem] space-y-3"
                >
                  <span className="inline-block font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--accent-secondary)]">
                    Principle {activeItem.index}
                  </span>
                  <p className="font-display text-2xl font-bold leading-snug tracking-tight text-[var(--text-primary)] sm:text-3xl">
                    &ldquo;{activeItem.statement}&rdquo;
                  </p>
                  <p className="max-w-lg text-sm leading-relaxed text-[var(--text-secondary)]">
                    {activeItem.context}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Interactive Typographic Index Rail */}
        <div className="divide-y divide-[var(--border)] border-y border-[var(--border)] lg:col-span-6">
          {statements.map((item) => {
            const isActive = item.id === activeItem?.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveId(item.id)}
                onMouseEnter={() => setActiveId(item.id)}
                className="group relative flex w-full items-center justify-between gap-4 py-4 px-2 text-left transition-colors cursor-pointer"
              >
                {/* Left active bar */}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-2 bottom-2 w-[2px] rounded-full transition-all duration-200 ${
                    isActive
                      ? 'bg-[var(--accent)] opacity-100'
                      : 'bg-transparent opacity-0'
                  }`}
                />

                <div className="flex items-baseline gap-5 pl-3">
                  <span
                    className={`font-mono text-xs transition-colors ${
                      isActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {item.index}
                  </span>
                  <span
                    className={`font-display text-lg font-semibold tracking-tight transition-all duration-200 sm:text-xl ${
                      isActive
                        ? 'translate-x-1 text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.statement}
                  </span>
                </div>

                <span
                  aria-hidden="true"
                  className={`font-mono text-[11px] transition-opacity ${
                    isActive
                      ? 'text-[var(--accent-secondary)] opacity-100'
                      : 'text-[var(--text-muted)] opacity-0 group-hover:opacity-70'
                  }`}
                >
                  ACTIVE
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
