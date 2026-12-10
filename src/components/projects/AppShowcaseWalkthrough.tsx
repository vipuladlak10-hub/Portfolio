import { Check, Code2, Copy, Smartphone } from 'lucide-react';
import { useState } from 'react';
import type { AppShowcaseWalkthrough as AppShowcaseData } from '@/types/projects';

type TabId = 'overview' | 'pillars' | 'special' | 'screens';

export function AppShowcaseWalkthrough({ data }: { data: AppShowcaseData }) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [copied, setCopied] = useState(false);

  const tabs: { id: TabId; label: string }[] = [
    { id: 'overview', label: '01 · App Snapshot' },
    { id: 'pillars', label: '02 · Core Capabilities' },
    { id: 'special', label: `03 · ${data.specialSection.tabLabel}` },
    { id: 'screens', label: `04 · Screens (${data.screens.countLabel})` },
  ];

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard denial
    }
  };

  return (
    <div className="space-y-5 rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--bg)]/55 p-5 sm:p-6">
      {/* Header & Tabs */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
              Interactive App Case Study · {data.platformBadge}
            </p>
            <h2 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
              {data.tagline}
            </h2>
          </div>
        </div>

        <div role="tablist" aria-label="App showcase sections" className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-8 rounded-[var(--radius-pill)] border px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] font-semibold text-[#0a0a0c]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: Snapshot Metrics */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {data.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/80 p-4"
              >
                <p className="font-display text-2xl font-bold text-[var(--accent)]">
                  {metric.value}
                </p>
                <p className="mt-1 font-mono text-xs font-medium text-[var(--text-primary)]">
                  {metric.label}
                </p>
                {metric.sublabel && (
                  <p className="mt-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                    {metric.sublabel}
                  </p>
                )}
              </div>
            ))}
          </div>

          {data.note && (
            <p className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-elevated)]/60 px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              {data.note}
            </p>
          )}
        </div>
      )}

      {/* TAB 2: Core Capabilities */}
      {activeTab === 'pillars' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/75 p-4 sm:p-5"
            >
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                {pillar.title}
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                {pillar.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Special Engineering Deep-Dive */}
      {activeTab === 'special' && (
        <div className="space-y-4">
          <div>
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
              {data.specialSection.title}
            </h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {data.specialSection.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {data.specialSection.items.map((item) => (
              <div
                key={item.label}
                className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/75 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                    {item.label}
                  </span>
                  {item.badge && (
                    <span className="rounded-[var(--radius-pill)] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                      {item.badge}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          {data.specialSection.codeSnippet && (
            <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/85">
              <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-elevated)]/60 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Code2 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span className="font-mono text-xs font-medium text-[var(--text-primary)]">
                    {data.specialSection.codeSnippet.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(data.specialSection.codeSnippet!.code)}
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-[var(--success)]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto p-4 font-[family-name:var(--font-code)] text-xs leading-relaxed text-[var(--text-primary)]">
                <code>{data.specialSection.codeSnippet.code}</code>
              </pre>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Screen Inventory */}
      {activeTab === 'screens' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--accent-secondary)]">
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Application Screen Inventory ({data.screens.countLabel})</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {data.screens.list.map((screen, idx) => (
              <div
                key={screen}
                className="flex items-center gap-2.5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]/75 px-3 py-2.5 font-mono text-xs text-[var(--text-secondary)]"
              >
                <span className="text-[10px] font-semibold text-[var(--accent)]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="truncate text-[var(--text-primary)]">{screen}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
