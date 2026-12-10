import type { ProjectStatus } from '@/types/projects';

const STATUS_STYLES: Record<ProjectStatus, { dot: string; badge: string }> = {
  Completed: {
    dot: 'bg-[var(--success)]',
    badge: 'border-[var(--success)]/35 bg-[var(--success)]/10 text-[var(--success)]',
  },
  'In Progress': {
    dot: 'bg-[var(--accent)]',
    badge: 'border-[var(--accent)]/35 bg-[var(--accent-soft)] text-[var(--accent)]',
  },
  Prototype: {
    dot: 'bg-[var(--accent-secondary)]',
    badge:
      'border-[var(--accent-secondary)]/35 bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]',
  },
  Concept: {
    dot: 'bg-[var(--text-secondary)]',
    badge: 'border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-secondary)]',
  },
  Research: {
    dot: 'bg-[#f7da7c]',
    badge: 'border-[#e5bd53]/35 bg-[#e5bd53]/10 text-[#f7da7c]',
  },
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider ${style.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      <span>{status}</span>
    </span>
  );
}
