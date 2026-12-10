import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { AboutIcon } from '@/components/about/aboutIcons';
import { profileConfig } from '@/config/profile';
import { siteConfig } from '@/config/site';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { studioEase } from '@/utilities/motion';

export function ProfileCard() {
  const { name, degree, graduationYear, location, about } = profileConfig;
  const [openDetailId, setOpenDetailId] = useState<string | null>(about.details[0]?.id ?? null);
  const prefersReducedMotion = useReducedMotion();

  const toggleDetail = (id: string) => {
    setOpenDetailId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Open Editorial Bio + Architectural Identity Frame */}
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-12 sm:items-center">
        {/* Identity Plate / Replaceable Portrait */}
        <div className="sm:col-span-5">
          <div className="group relative flex aspect-[4/4.6] w-full flex-col justify-between overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-5 shadow-[var(--shadow-md)]">
            {about.avatarUrl ? (
              <>
                <img
                  src={about.avatarUrl}
                  alt={`${name} portrait`}
                  className="absolute inset-0 h-full w-full object-cover object-top contrast-[1.03] saturate-[0.88] transition-transform duration-500 group-hover:scale-[1.02]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--bg)]/85 via-[var(--bg)]/20 to-transparent"
                />
                <div className="relative z-10 mt-auto pt-4 font-mono text-[11px] text-white/90">
                  <p className="font-semibold tracking-tight">{name}</p>
                  <p className="text-white/70">
                    {location} · {graduationYear}
                  </p>
                </div>
              </>
            ) : (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-70"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 82% 18%, var(--ambient-violet), transparent 58%), radial-gradient(circle at 18% 86%, var(--ambient-cyan), transparent 58%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -bottom-12 h-44 w-44 rounded-full border border-dashed border-[var(--border-strong)]"
                />

                <div className="relative z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                  <span>ID · {siteConfig.brandMark}-2026</span>
                  <span className="inline-flex items-center gap-1.5 text-[var(--accent-secondary)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-secondary)]" />
                    CSE
                  </span>
                </div>

                <div className="relative z-10 my-auto py-4">
                  <div className="font-display text-5xl font-bold tracking-tighter text-[var(--text-primary)] sm:text-6xl">
                    {siteConfig.brandMark}
                    <span className="text-[var(--accent)]">.</span>
                  </div>
                  <p className="mt-2 font-mono text-xs text-[var(--text-secondary)]">{name}</p>
                </div>

                <div className="relative z-10 space-y-1 border-t border-[var(--border)] pt-3 font-mono text-[11px] text-[var(--text-muted)]">
                  <p className="truncate text-[var(--text-secondary)]">{degree}</p>
                  <p>
                    {location} · {graduationYear}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Open Editorial Narrative (unboxed for cleaner visual rhythm) */}
        <div className="flex flex-col justify-between gap-5 sm:col-span-7">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent-secondary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              <span>Profile Overview</span>
            </span>

            <div className="space-y-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[length:var(--text-base)]">
              {about.bioParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4 font-mono text-[11px] text-[var(--text-secondary)]">
            <span className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1">
              React.js
            </span>
            <span className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1">
              Node.js &amp; Express
            </span>
            <span className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1">
              Python
            </span>
            <span className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1">
              MySQL &amp; MongoDB
            </span>
          </div>
        </div>
      </div>

      {/* Hairline Disclosure Rows */}
      <div
        className="divide-y divide-[var(--border)] border-y border-[var(--border)]"
        aria-label="Profile details"
      >
        {about.details.map((item) => {
          const isOpen = openDetailId === item.id;
          const panelId = `profile-detail-${item.id}`;

          return (
            <div key={item.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleDetail(item.id)}
                className="flex w-full items-center justify-between gap-4 py-4 px-1 text-left transition-colors hover:bg-[var(--surface)]/35 cursor-pointer"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] border transition-colors ${
                      isOpen
                        ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <AboutIcon name={item.icon} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        {item.label}
                      </span>
                      <span className="font-mono text-[10px] text-[var(--accent-secondary)]">
                        {item.meta}
                      </span>
                    </div>
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {item.value}
                    </p>
                  </div>
                </div>

                <ChevronDown
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[var(--accent)]' : ''
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.24, ease: studioEase }}
                    className="overflow-hidden"
                  >
                    <div className="pb-4 pl-[3.25rem] pr-2">
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        {item.detail}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
