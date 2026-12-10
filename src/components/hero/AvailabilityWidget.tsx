import { motion } from 'framer-motion';
import { Cpu, FolderGit2, MapPin } from 'lucide-react';
import { profileConfig } from '@/config/profile';
import { studioEase } from '@/utilities/motion';

export function AvailabilityWidget() {
  const { availability } = profileConfig;

  return (
    <motion.aside
      aria-label="Developer availability and current focus"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.35, ease: studioEase }}
      className="w-full rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface-glass)] p-4 shadow-[var(--shadow-md)] backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            {availability.isAvailable && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--success)] opacity-75" />
            )}
            <span
              className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                availability.isAvailable ? 'bg-[var(--success)]' : 'bg-[var(--text-muted)]'
              }`}
            />
          </span>
          <span className="font-mono text-xs font-medium text-[var(--text-primary)]">
            {availability.status}
          </span>
        </div>
        <span className="rounded-[var(--radius-pill)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--accent)]">
          Live
        </span>
      </div>

      <dl className="mt-3 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
        <div className="flex items-start gap-2">
          <Cpu className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <div className="min-w-0">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              Focus
            </dt>
            <dd className="truncate font-medium text-[var(--text-secondary)]">
              {availability.currentFocus}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <FolderGit2
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-secondary)]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              Active Build
            </dt>
            <dd className="truncate font-medium text-[var(--text-secondary)]">
              {availability.currentProject}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <MapPin
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              Location
            </dt>
            <dd className="truncate font-medium text-[var(--text-secondary)]">
              {availability.location}
            </dd>
          </div>
        </div>
      </dl>
    </motion.aside>
  );
}
