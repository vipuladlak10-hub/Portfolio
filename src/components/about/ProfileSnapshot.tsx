import { Check, Copy, Terminal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { profileConfig } from '@/config/profile';

type CopyState = 'idle' | 'copied' | 'failed';

function fallbackCopy(text: string): boolean {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.cssText = 'position:fixed;inset-block-start:0;opacity:0;';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand('copy');
  } finally {
    textarea.remove();
  }
}

export function ProfileSnapshot() {
  const { snapshot } = profileConfig.about;
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const timerRef = useRef<number | null>(null);
  const lastMsgRef = useRef('');

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const serializedSnapshot = JSON.stringify(snapshot, null, 2);

  const handleCopy = async () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    let ok = false;
    try {
      await navigator.clipboard.writeText(serializedSnapshot);
      ok = true;
    } catch {
      ok = fallbackCopy(serializedSnapshot);
    }

    let nextMsg = ok ? 'Copied' : 'Copy failed';
    if (nextMsg === lastMsgRef.current) {
      nextMsg += '\u00A0';
    }
    lastMsgRef.current = nextMsg;

    setCopyState(ok ? 'copied' : 'failed');
    setStatusMessage(nextMsg);

    timerRef.current = window.setTimeout(() => {
      setCopyState('idle');
      setStatusMessage('');
    }, 2200);
  };

  const rows: { line: string; key?: string; value?: string; accent?: boolean; isArrayStart?: boolean; isArrayEnd?: boolean; isOpenBrace?: boolean; isCloseBrace?: boolean }[] = [
    { line: '01', isOpenBrace: true },
    { line: '02', key: 'role', value: snapshot.role },
    { line: '03', key: 'education', value: snapshot.education },
    { line: '04', key: 'institution', value: snapshot.institution },
    { line: '05', key: 'graduation', value: snapshot.graduation, accent: true },
    { line: '06', key: 'location', value: snapshot.location },
    { line: '07', key: 'interests', isArrayStart: true },
  ];

  return (
    <aside
      aria-label="Structured profile snapshot"
      className="flex h-full flex-col justify-between overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--surface)]/90 shadow-[var(--shadow-md)] backdrop-blur-sm"
    >
      {/* IDE Window Chrome */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface-elevated)]/60 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]/70" />
          </div>
          <Terminal className="ml-1 h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
          <span className="font-mono text-xs font-medium text-[var(--text-secondary)]">
            profile.snapshot.json
          </span>
        </div>

        <div className="relative flex items-center gap-2">
          <span
            role="status"
            aria-live="polite"
            className={`font-mono text-[11px] transition-opacity duration-200 ${
              copyState === 'copied'
                ? 'text-[var(--success)] opacity-100'
                : copyState === 'failed'
                  ? 'text-[var(--error)] opacity-100'
                  : 'opacity-0'
            }`}
          >
            {statusMessage}
          </span>

          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy profile snapshot JSON"
            className="inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)] transition-all hover:border-[var(--accent)]/60 hover:text-[var(--text-primary)] active:scale-[0.97] cursor-pointer"
          >
            {copyState === 'copied' ? (
              <Check className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copyState === 'copied' ? 'Copied' : 'Copy JSON'}</span>
          </button>
        </div>
      </div>

      {/* Syntax-Highlighted JSON Lines */}
      <div className="p-4 font-mono text-xs leading-relaxed sm:p-5">
        <div className="space-y-1.5">
          {rows.map((row) => (
            <div key={row.line} className="flex items-baseline gap-3">
              <span
                aria-hidden="true"
                className="w-5 shrink-0 select-none text-right text-[11px] text-[var(--text-muted)]/60"
              >
                {row.line}
              </span>
              {row.isOpenBrace ? (
                <span className="text-[var(--text-muted)]">{'{'}</span>
              ) : row.isArrayStart ? (
                <div className="pl-3">
                  <span className="text-[var(--accent-secondary)]">&quot;{row.key}&quot;</span>
                  <span className="text-[var(--text-muted)]">: [</span>
                </div>
              ) : (
                <div className="min-w-0 break-words pl-3">
                  <span className="text-[var(--accent-secondary)]">&quot;{row.key}&quot;</span>
                  <span className="text-[var(--text-muted)]">: </span>
                  <span
                    className={
                      row.accent
                        ? 'font-semibold text-[var(--accent)]'
                        : 'text-[var(--text-primary)]'
                    }
                  >
                    &quot;{row.value}&quot;
                  </span>
                  <span className="text-[var(--text-muted)]">,</span>
                </div>
              )}
            </div>
          ))}

          {snapshot.interests.map((interest, idx) => {
            const lineNum = String(8 + idx).padStart(2, '0');
            const isLast = idx === snapshot.interests.length - 1;
            return (
              <div key={interest} className="flex items-baseline gap-3">
                <span
                  aria-hidden="true"
                  className="w-5 shrink-0 select-none text-right text-[11px] text-[var(--text-muted)]/60"
                >
                  {lineNum}
                </span>
                <div className="min-w-0 break-words pl-7">
                  <span className="text-[var(--success)]">&quot;{interest}&quot;</span>
                  {!isLast && <span className="text-[var(--text-muted)]">,</span>}
                </div>
              </div>
            );
          })}

          <div className="flex items-baseline gap-3">
            <span
              aria-hidden="true"
              className="w-5 shrink-0 select-none text-right text-[11px] text-[var(--text-muted)]/60"
            >
              {String(8 + snapshot.interests.length).padStart(2, '0')}
            </span>
            <span className="pl-3 text-[var(--text-muted)]">]</span>
          </div>

          <div className="flex items-baseline gap-3">
            <span
              aria-hidden="true"
              className="w-5 shrink-0 select-none text-right text-[11px] text-[var(--text-muted)]/60"
            >
              {String(9 + snapshot.interests.length).padStart(2, '0')}
            </span>
            <span className="text-[var(--text-muted)]">{'}'}</span>
          </div>
        </div>
      </div>

      {/* Footer Telemetry */}
      <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface-elevated)]/40 px-4 py-2.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)] sm:px-5">
        <span>READONLY · CONFIG_SYNCED</span>
        <span>UTF-8 · JSON</span>
      </div>
    </aside>
  );
}
