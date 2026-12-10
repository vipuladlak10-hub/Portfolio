import { Container } from '@/components/layout/Container';
import { SectionShell } from '@/components/layout/SectionShell';
import type { SectionId } from '@/types/portfolio';

interface FutureSectionSlotProps {
  id: Exclude<SectionId, 'home'>;
  index: string;
  title: string;
  stage: string;
  description: string;
}

/**
 * Architectural section scaffold for upcoming portfolio stages.
 * Preserves stable section anchors, scrollspy targets, and keyboard focusability.
 */
export function FutureSectionSlot({
  id,
  index,
  title,
  stage,
  description,
}: FutureSectionSlotProps) {
  return (
    <SectionShell id={id} ariaLabel={`${title} section`}>
      <Container>
        <div className="flex flex-col gap-4 rounded-[var(--radius-xl)] border border-dashed border-[var(--border-strong)] bg-[var(--surface)]/40 p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
              {index} · {title}
            </span>
            <span className="rounded-[var(--radius-pill)] border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1 font-mono text-[11px] text-[var(--text-muted)]">
              Scheduled: {stage}
            </span>
          </div>
          <h2 className="font-display text-[length:var(--text-2xl)] font-semibold tracking-tight text-[var(--text-primary)]">
            {title}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
            {description}
          </p>
        </div>
      </Container>
    </SectionShell>
  );
}
