import { AnimatePresence, motion } from 'framer-motion';
import { Command, Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useState, type MouseEvent } from 'react';
import { navigationItems } from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { useTheme } from '@/hooks/useTheme';
import type { SectionId } from '@/types/portfolio';
import { studioEase } from '@/utilities/motion';

interface FloatingNavProps {
  activeSection: SectionId;
  onSelectSection: (id: SectionId) => void;
  onOpenCommandPalette: () => void;
}

export function FloatingNav({
  activeSection,
  onSelectSection,
  onOpenCommandPalette,
}: FloatingNavProps) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleSelect = (event: MouseEvent<HTMLAnchorElement>, id: SectionId) => {
    event.preventDefault();
    onSelectSection(id);
    setMobileOpen(false);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6">
      <div className="pointer-events-auto mx-auto max-w-[var(--container-max)]">
        <div className="relative overflow-hidden rounded-[var(--radius-pill)] border border-[var(--border-strong)] bg-[var(--surface-glass)] px-3 py-2 shadow-[var(--shadow-md)] backdrop-blur-xl sm:px-4">
          <div className="flex items-center justify-between gap-3">
            {/* Brand */}
            <a
              href="#home"
              onClick={(e) => handleSelect(e, 'home')}
              className="group flex items-center gap-2.5 rounded-[var(--radius-pill)] px-2 py-1 text-sm font-semibold tracking-tight text-[var(--text-primary)]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)] font-mono text-xs font-bold text-[#0a0a0c] shadow-[var(--glow-accent)] transition-transform duration-200 group-hover:scale-105">
                {siteConfig.brandMark}
              </span>
              <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[var(--text-primary)]">
                {siteConfig.studioLabel}
              </span>
            </a>

            {/* Desktop Menu-Only Navigation */}
            <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
              {navigationItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleSelect(e, item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative rounded-[var(--radius-pill)] px-3.5 py-1.5 text-sm font-medium transition-colors duration-200 ${
                      isActive
                        ? 'text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ duration: 0.35, ease: studioEase }}
                        className="absolute inset-0 -z-10 rounded-[var(--radius-pill)] border border-[var(--border-strong)] bg-[var(--surface-elevated)]"
                      />
                    )}
                    {item.label}
                  </a>
                );
              })}
            </nav>

            {/* Actions: Command Palette (⌘K) + Theme Toggle + Mobile Menu */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="Open command palette (Command+K)"
                title="Command Palette (⌘K)"
                className="hidden h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 font-mono text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] sm:inline-flex cursor-pointer"
              >
                <Command className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>K</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
                }
                title={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {resolvedTheme === 'dark' ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-controls="mobile-navigation-panel"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] md:hidden cursor-pointer"
              >
                {mobileOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Menu className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              id="mobile-navigation-panel"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: studioEase }}
              className="mt-2.5 rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--surface-glass)] p-3 shadow-[var(--shadow-lg)] backdrop-blur-xl md:hidden"
            >
              <ul className="flex flex-col gap-1">
                {navigationItems.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        onClick={(e) => handleSelect(e, item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex min-h-11 items-center justify-between rounded-[var(--radius-md)] px-4 py-2.5 text-sm font-medium transition-colors ${
                          isActive
                            ? 'border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span>{item.label}</span>
                        {isActive && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                        )}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
