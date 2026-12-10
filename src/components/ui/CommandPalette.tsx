import {
  ArrowRight,
  Check,
  Command,
  Copy,
  FileText,
  FolderGit2,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { navigationItems } from '@/config/navigation';
import { profileConfig } from '@/config/profile';
import { projectsConfig } from '@/config/projects';
import { useTheme } from '@/hooks/useTheme';
import type { SectionId } from '@/types/portfolio';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (id: SectionId) => void;
  onOpenResume: () => void;
}

interface CommandItem {
  id: string;
  group: 'Navigation' | 'Projects' | 'Quick Actions';
  label: string;
  hint: string;
  action: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onOpenResume,
}: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { resolvedTheme, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const items = useMemo<CommandItem[]>(() => {
    const navCmds: CommandItem[] = navigationItems.map((nav) => ({
      id: `nav-${nav.id}`,
      group: 'Navigation',
      label: `Go to ${nav.label}`,
      hint: nav.href,
      action: () => {
        onNavigate(nav.id);
        onClose();
      },
    }));

    const projCmds: CommandItem[] = projectsConfig.map((p) => ({
      id: `proj-${p.id}`,
      group: 'Projects',
      label: `${p.number} · ${p.title}`,
      hint: p.status,
      action: () => {
        onNavigate('projects');
        onClose();
      },
    }));

    const quickCmds: CommandItem[] = [
      {
        id: 'action-resume',
        group: 'Quick Actions',
        label: 'Open Interactive Résumé',
        hint: 'Printable PDF Sheet',
        action: () => {
          onClose();
          onOpenResume();
        },
      },
      {
        id: 'action-theme',
        group: 'Quick Actions',
        label: resolvedTheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        hint: 'Theme',
        action: () => {
          toggleTheme();
          onClose();
        },
      },
      {
        id: 'action-email',
        group: 'Quick Actions',
        label: `Copy Email (${profileConfig.email})`,
        hint: copiedEmail ? 'Copied!' : 'Clipboard',
        action: async () => {
          try {
            await navigator.clipboard.writeText(profileConfig.email);
            setCopiedEmail(true);
            window.setTimeout(() => setCopiedEmail(false), 1800);
          } catch {
            // Ignore
          }
          onClose();
        },
      },
    ];

    return [...navCmds, ...projCmds, ...quickCmds];
  }, [onNavigate, onClose, onOpenResume, resolvedTheme, toggleTheme, copiedEmail]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      setQuery('');
      window.requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((prev) => (prev + 1) % Math.max(1, filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((prev) => (prev - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length));
    } else if (e.key === 'Enter' && filtered[selectedIdx]) {
      e.preventDefault();
      filtered[selectedIdx].action();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-label="Command palette"
      className="m-auto w-[min(92vw,38rem)] overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--surface)] p-0 text-[var(--text-primary)] shadow-[var(--shadow-lg)] backdrop:bg-black/70 backdrop:backdrop-blur-md"
    >
      {/* Search Input Bar */}
      <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3.5">
        <Search className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Jump to section, project, résumé, or action..."
          aria-label="Search commands"
          className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close command palette"
          className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Results List */}
      <div className="max-h-[22rem] overflow-y-auto p-2">
        {filtered.length === 0 ? (
          <p className="py-10 text-center font-mono text-xs text-[var(--text-muted)]">
            No matching commands for &ldquo;{query}&rdquo;
          </p>
        ) : (
          <ul className="space-y-1">
            {filtered.map((item, idx) => {
              const active = idx === selectedIdx;
              const Icon =
                item.id === 'action-resume'
                  ? FileText
                  : item.id === 'action-theme'
                    ? resolvedTheme === 'dark'
                      ? Sun
                      : Moon
                    : item.id === 'action-email'
                      ? copiedEmail
                        ? Check
                        : Copy
                      : item.group === 'Projects'
                        ? FolderGit2
                        : ArrowRight;

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={item.action}
                    onMouseEnter={() => setSelectedIdx(idx)}
                    className={`flex w-full items-center justify-between gap-3 rounded-[var(--radius-md)] px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                      active
                        ? 'border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                        : 'border border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium">{item.label}</span>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-[var(--text-muted)]">
                      {item.hint}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Footer Hints */}
      <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface-elevated)]/40 px-4 py-2 font-mono text-[10px] text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <Command className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
          <span>↑↓ Navigate · Enter Select · Esc Close</span>
        </span>
        <span>STUDIO COMMAND</span>
      </div>
    </dialog>
  );
}
