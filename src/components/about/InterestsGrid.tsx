import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { AboutIcon } from '@/components/about/aboutIcons';
import { profileConfig } from '@/config/profile';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { studioEase } from '@/utilities/motion';

export function InterestsGrid() {
  const interests = profileConfig.about.buildingInterests;
  const [selectedId, setSelectedId] = useState<string>(interests[0]?.id ?? '');
  const prefersReducedMotion = useReducedMotion();

  const selected = interests.find((item) => item.id === selectedId) ?? interests[0];

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-secondary)]">
          Product Direction
        </p>
        <h3 className="mt-1.5 font-display text-[length:var(--text-xl)] font-semibold tracking-tight text-[var(--text-primary)]">
          What I&apos;m Interested In Building
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive Category Cards */}
        <div
          role="listbox"
          aria-label="Product areas of interest"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7"
        >
          {interests.map((item) => {
            const isSelected = item.id === selected?.id;
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => setSelectedId(item.id)}
                className={`group flex flex-col justify-between rounded-[var(--radius-lg)] border p-4 text-left transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--surface)] shadow-[var(--shadow-md)]'
                    : 'border-[var(--border)] bg-[var(--surface)]/50 hover:border-[var(--border-strong)] hover:bg-[var(--surface)]/80'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border transition-colors ${
                      isSelected
                        ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <AboutIcon name={item.icon} className="h-4 w-4" />
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className={`h-4 w-4 transition-transform duration-200 ${
                      isSelected
                        ? 'translate-x-0.5 -translate-y-0.5 text-[var(--accent)]'
                        : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                    }`}
                  />
                </div>

                <div className="mt-4">
                  <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                    {item.category}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Detail Inspector Panel */}
        {selected && (
          <div className="lg:col-span-5">
            <div className="h-full rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--surface)]/85 p-5 shadow-[var(--shadow-md)] backdrop-blur-sm sm:p-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selected.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: studioEase }}
                  className="flex h-full flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 border-b border-[var(--border)] pb-4">
                      <span className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--accent)]/35 bg-[var(--accent-soft)] text-[var(--accent)]">
                        <AboutIcon name={selected.icon} className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent-secondary)]">
                          Focus Blueprint
                        </p>
                        <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
                          {selected.category}
                        </h4>
                      </div>
                    </div>

                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        Why it interests me
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {selected.whyItInterestsMe}
                      </p>
                    </div>

                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        Problems to solve
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {selected.problemsToSolve}
                      </p>
                    </div>

                    {selected.relatedWork && (
                      <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg)]/50 px-3.5 py-2.5">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                          Related Practical Work
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-[var(--text-primary)]">
                          {selected.relatedWork}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-[var(--border)] pt-4">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      Related Stack
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {selected.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
