import { motion, useMotionValue, useSpring } from 'framer-motion';
import {
  useRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface SharedProps {
  variant?: ButtonVariant;
  children: ReactNode;
  className?: string;
}

type ButtonProps = SharedProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: never;
  };

type LinkButtonProps = SharedProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--accent)] text-[#0a0a0c] font-semibold border border-white/25 shadow-[var(--glow-accent)] hover:bg-[var(--accent-hover)]',
  secondary:
    'bg-[var(--surface-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)] hover:border-[var(--accent)]/70 hover:bg-[var(--surface)]',
  ghost:
    'bg-transparent text-[var(--text-secondary)] border border-[var(--border)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface)]/70',
};

const baseClasses =
  'group relative inline-flex min-h-11 items-center justify-center gap-2.5 overflow-hidden rounded-[var(--radius-md)] px-5 py-2.5 font-sans text-sm font-semibold tracking-tight transition-colors duration-200 cursor-pointer select-none whitespace-nowrap';

export function Button(props: ButtonProps | LinkButtonProps) {
  const { variant = 'primary', children, className = '', ...rest } = props;
  const prefersReducedMotion = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 22, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 320, damping: 22, mass: 0.4 });

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType !== 'mouse' || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    rawX.set(Math.max(-7, Math.min(7, dx)));
    rawY.set(Math.max(-5, Math.min(5, dy)));
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const classes = `${baseClasses} ${variantClasses[variant]} ${className}`;

  const sheen =
    variant === 'primary' ? (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full"
      />
    ) : null;

  return (
    <motion.div
      ref={wrapRef}
      style={prefersReducedMotion ? undefined : { x, y }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="inline-flex"
    >
      {'href' in props && props.href !== undefined ? (
        <a className={classes} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
          {sheen}
          {children}
        </a>
      ) : (
        <button
          type={(rest as ButtonHTMLAttributes<HTMLButtonElement>).type ?? 'button'}
          className={classes}
          {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
        >
          {sheen}
          {children}
        </button>
      )}
    </motion.div>
  );
}
