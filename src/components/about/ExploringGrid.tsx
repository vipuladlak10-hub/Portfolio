import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { AboutIcon } from '@/components/about/aboutIcons';
import { profileConfig } from '@/config/profile';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { ExplorationStatus } from '@/types/portfolio';
import { studioEase } from '@/utilities/motion';

const STATUS_META: Record<
  ExplorationStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  learning: {
    label: 'Currently learning',
    dotClass: 'bg-[var(--accent)]',
    badgeClass: 'border-[var(--accent)]/35 bg-[var(--accent-soft)] text-[var(--accent)]',
  },
  experimenting: {
    label: 'Experimenting',
    dotClass: 'bg-[var(--accent-secondary)]',
    badgeClass:
      'border-[var(--accent-secondary)]/35 bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]',
  },
  exploring: {
    label: 'Interested in exploring',
    dotClass: 'bg-[var(--success)]',
    badgeClass: 'border-[var(--success)]/35 bg-[var(--success)]/10 text-[var(--success)]',
  },
};

type FilterValue = 'all' | ExplorationStatus;

export function ExploringGrid() {
  const items = profileConfig.about.exploring;
  const [filter, setFilter] = useState<FilterValue>('all');
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? '');
  const prefersReducedMotion = useReducedMotion();

  const filteredItems =
    filter === 'all' ? items : items.filter((item) => item.status === filter);

  const selectedItem =
    filteredItems.find((item) => item.id === activeId) ?? filteredItems[0] ?? items[0];

  const handleFilterChange = (nextFilter: FilterValue) => {
    setFilter(nextFilter);
    const nextList =
      nextFilter === 'all' ? items : items.filter((item) => item.status === nextFilter);
    if (nextList.length > 0 && !nextList.some((item) => item.id === activeId)) {
      setActiveId(nextList[0].id);
    }
  };

  const selectedMeta = selectedItem ? STATUS_META[selectedItem.status] : STATUS_META.learning;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-secondary)]">
            Living Ecosystem
          </p>
          <h3 className="mt-1.5 font-display text-[length:var(--text-xl)] font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            Currently Exploring
          </h3>
        </div>

        {/* Status Filter Pills */}
        <div
          role="group"
          aria-label="Filter exploration topics by status"
          className="flex flex-wrap gap-1.5"
        >
          {(
            [
              { value: 'all', label: 'All' },
              { value: 'learning', label: 'Currently learning' },
              { value: 'experimenting', label: 'Experimenting' },
              { value: 'exploring', label: 'Interested in exploring' },
            ] as const
          ).map((option) => {
            const active = filter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => handleFilterChange(option.value)}
                className={`min-h-8 rounded-[var(--radius-pill)] border px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border)] bg-[var(--surface)]/60 text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ecosystem Split: Interactive Topic Index + Connected Stage */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Interactive Topic Rail */}
        <div
          role="listbox"
          aria-label="Exploration topics"
          className="divide-y divide-[var(--border)] border-y border-[var(--border)] lg:col-span-5"
        >
          {filteredItems.map((item, idx) => {
            const meta = STATUS_META[item.status];
            const isSelected = item.id === selectedItem?.id;

            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => setActiveId(item.id)}
                onMouseEnter={() => setActiveId(item.id)}
                className={`group relative flex w-full items-center justify-between gap-3 px-3 py-3.5 text-left transition-colors cursor-pointer ${
                  isSelected ? 'bg-[var(--surface)]/80' : 'hover:bg-[var(--surface)]/40'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-2 bottom-2 w-[2px] rounded-full transition-opacity ${
                    isSelected ? 'bg-[var(--accent)] opacity-100' : 'opacity-0'
                  }`}
                />

                <div className="flex min-w-0 items-center gap-3 pl-2">
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    0{idx + 1}
                  </span>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border transition-colors ${
                      isSelected
                        ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <AboutIcon name={item.icon} className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`truncate font-display text-sm font-semibold transition-colors ${
                        isSelected
                          ? 'text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {item.topic}
                    </p>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[var(--text-muted)]">
                      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                      <span>{meta.label}</span>
                    </span>
                  </div>
                </div>

                <ArrowUpRight
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 transition-transform ${
                    isSelected
                      ? 'translate-x-0.5 -translate-y-0.5 text-[var(--accent-secondary)]'
                      : 'text-[var(--text-muted)] opacity-0 group-hover:opacity-70'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Right: Active Ecosystem Spotlight */}
        {selectedItem && (
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--surface)]/80 p-6 shadow-[var(--shadow-md)] backdrop-blur-sm sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full blur-3xl"
                style={{
                  background:
                    'radial-gradient(circle, var(--ambient-violet) 0%, transparent 70%)',
                }}
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedItem.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.24, ease: studioEase }}
                  className="relative z-10 space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]">
                        <AboutIcon name={selectedItem.icon} className="h-5 w-5" />
                      </span>
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                          Active Exploration Node
                        </span>
                        <h4 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
                          {selectedItem.topic}
                        </h4>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border px-3 py-1 font-mono text-[11px] font-medium ${selectedMeta.badgeClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${selectedMeta.dotClass}`} />
                      <span>{selectedMeta.label}</span>
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                    {selectedItem.description}
                  </p>

                  {/* Connected Technologies */}
                  <div className="space-y-2.5">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Connected Technologies
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {selectedItem.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="inline-flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-secondary)]" />
                          <span>{tech}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {selectedItem.relatedProject && (
                    <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg)]/50 px-4 py-3">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent-secondary)]">
                        Related Practical Project
                      </span>
                      <p className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                        {selectedItem.relatedProject}
                      </p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
