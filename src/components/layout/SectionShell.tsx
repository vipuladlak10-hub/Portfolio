import type { ReactNode } from 'react';
import type { SectionId } from '@/types/portfolio';

interface SectionShellProps {
  id: SectionId;
  ariaLabel: string;
  children: ReactNode;
  className?: string;
  tone?: 'base' | 'elevated';
}

export function SectionShell({
  id,
  ariaLabel,
  children,
  className = '',
  tone = 'base',
}: SectionShellProps) {
  return (
    <section
      id={id}
      tabIndex={-1}
      aria-label={ariaLabel}
      className={`relative min-h-[100dvh] pt-28 pb-16 sm:pt-32 sm:pb-20 ${
        tone === 'elevated' ? 'bg-[var(--surface)]/20' : ''
      } ${className}`}
    >
      {children}
    </section>
  );
}
