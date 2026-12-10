import { Check, Code2, Copy } from 'lucide-react';
import { useState } from 'react';
import type { AnalyticsWalkthrough } from '@/types/projects';

type TabId = 'overview' | 'charts' | 'model' | 'python' | 'limitations';

const TABS: { id: TabId; label: string }[] = [
  { id: 'overview', label: '01 · Questions & Domains' },
  { id: 'charts', label: '02 · Visual Findings' },
  { id: 'model', label: '03 · 5-Fold Model Check' },
  { id: 'python', label: '04 · Python Workflow' },
  { id: 'limitations', label: '05 · Limits & Takeaway' },
];

export function WellbeingAnalyticsWalkthrough({ data }: { data: AnalyticsWalkthrough }) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyCode = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Ignore clipboard denial
    }
  };

  return (
    <div className="space-y-5 rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--bg)]/55 p-5 sm:p-6">
      {/* Header & Tabs */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
            Interactive Data Exploration · Visual Story
          </p>
          <h2 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
            Survey Analytics Report &amp; Reproducible Workflow
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Analytics walkthrough sections"
          className="flex flex-wrap gap-1.5"
        >
          {TABS.map((tab) => {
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

      {/* TAB 1: Questions & 5 Domains */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Dataset Metrics Strip */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/80 p-4">
              <p className="font-display text-2xl font-bold text-[var(--accent)]">1,100</p>
              <p className="mt-0.5 font-mono text-xs text-[var(--text-secondary)]">
                Student survey records
              </p>
            </div>
            <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/80 p-4">
              <p className="font-display text-2xl font-bold text-[var(--accent)]">21</p>
              <p className="mt-0.5 font-mono text-xs text-[var(--text-secondary)]">
                Columns (20 predictors + stress_level)
              </p>
            </div>
            <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/80 p-4">
              <p className="font-display text-2xl font-bold text-[var(--accent)]">5</p>
              <p className="mt-0.5 font-mono text-xs text-[var(--text-secondary)]">
                Conceptual feature domains
              </p>
            </div>
          </div>

          {/* 3 Practical Questions */}
          <div className="space-y-2.5">
            <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--accent-secondary)]">
              Three Practical Questions Explored
            </h3>
            <div className="divide-y divide-[var(--border)] rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/65">
              {data.researchQuestions.map((q) => (
                <div key={q.index} className="flex items-baseline gap-4 px-4 py-3 text-sm">
                  <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                    {q.index}
                  </span>
                  <span className="text-[var(--text-primary)]">{q.question}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 5 Lenses on Student Well-Being */}
          <div className="space-y-2.5">
            <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--accent-secondary)]">
              Five Lenses on Student Well-Being (20 Predictors)
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {data.domains.map((domain) => (
                <div
                  key={domain.name}
                  className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/75 p-4"
                >
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                    {domain.name}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {domain.predictors.map((p) => (
                      <span
                        key={p}
                        className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-elevated)]/60 px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">Dataset Context:</strong>{' '}
            {data.dataset.name} ({data.dataset.source}). {data.dataset.contextNote}
          </p>
        </div>
      )}

      {/* TAB 2: Univariate & Bivariate Visual Charts */}
      {activeTab === 'charts' && (
        <div className="space-y-6">
          {/* Univariate: Stress Group Distribution */}
          <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/75 p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                Univariate Analysis · Stress Groups Were Almost Evenly Represented
              </h3>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                Majority-class baseline: {data.baselineAccuracy}
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              The 1,100 records are distributed closely across the three stress_level categories
              (0 = Low, 1 = Moderate, 2 = High), differing by only 15 records between largest and smallest.
            </p>

            <div className="mt-5 grid grid-cols-3 gap-4 items-end h-44 pt-4">
              {data.stressDistribution.map((group) => (
                <div key={group.label} className="flex h-full flex-col justify-end items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                    {group.count}{' '}
                    <span className="text-[var(--accent)]">({group.percent}%)</span>
                  </span>
                  <div className="w-full max-w-[7rem] flex-1 flex items-end rounded-t bg-[var(--surface-elevated)]/60 p-1">
                    <div
                      className="w-full rounded-t bg-gradient-to-t from-[var(--accent-secondary)] to-[var(--accent)]"
                      style={{ height: `${Math.round((group.count / 400) * 100)}%` }}
                    />
                  </div>
                  <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                    {group.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Bivariate: Anxiety Across Stress Groups + Scale-Normalized Means */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/75 p-5 space-y-4">
              <div>
                <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  Bivariate · Anxiety by Stress Group (0–21 Scale)
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {data.bivariate.correlationNote}
                </p>
              </div>

              <div className="space-y-3">
                {[data.bivariate.highStressAnxiety, data.bivariate.lowStressAnxiety].map((row) => (
                  <div key={row.label} className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="text-[var(--text-secondary)]">{row.label}</span>
                      <span className="font-semibold text-[var(--accent)]">{row.display}</span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--surface-elevated)]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[var(--accent-secondary)] to-[var(--accent)]"
                        style={{ width: `${Math.min(100, (row.value / 21) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/75 p-5 space-y-4">
              <div>
                <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  Reported Average Scores (Own Scales)
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Each measure is compared against its own scale range rather than across raw means.
                </p>
              </div>

              <div className="space-y-3">
                {data.bivariate.means.map((m) => (
                  <div key={m.label} className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="text-[var(--text-secondary)]">
                        {m.label} <span className="text-[var(--text-muted)]">({m.scale})</span>
                      </span>
                      <span className="font-semibold text-[var(--text-primary)]">{m.value}</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-elevated)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent)]"
                        style={{ width: `${Math.round((m.value / m.max) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Academic + Social Context */}
          <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/75 p-5 space-y-3">
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
              Academic &amp; Social Context
            </h3>
            <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
              {data.academicSocial.findings.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <p className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg)]/50 p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-[var(--accent-secondary)]">Blood-Pressure Field Scrutiny:</strong>{' '}
              {data.academicSocial.bloodPressureNote} {data.academicSocial.whyItMatters}
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: 5-Fold Model Check */}
      {activeTab === 'model' && (
        <div className="space-y-5">
          <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/75 p-5 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                Five-Fold Cross-Validation Accuracy (Random Forest)
              </h3>
              <span className="rounded-[var(--radius-pill)] border border-[var(--success)]/35 bg-[var(--success)]/10 px-2.5 py-0.5 font-mono text-xs text-[var(--success)]">
                Delta: {data.modelCheck.difference}
              </span>
            </div>

            <p className="text-xs text-[var(--text-secondary)]">{data.modelCheck.method}</p>

            <div className="space-y-4 pt-2">
              {data.modelCheck.rows.map((row) => (
                <div key={row.input} className="space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-[var(--text-primary)]">{row.input}</span>
                    <span className="font-semibold text-[var(--accent)]">{row.display}</span>
                  </div>
                  <div className="h-3.5 w-full overflow-hidden rounded-full bg-[var(--surface-elevated)]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[var(--accent-secondary)] to-[var(--accent)]"
                      style={{ width: `${row.accuracy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <p className="border-t border-[var(--border)] pt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Interpretation:</strong>{' '}
              {data.modelCheck.interpretation}
            </p>
          </div>
        </div>
      )}

      {/* TAB 4: Reproducible Python Workflow */}
      {activeTab === 'python' && (
        <div className="space-y-4">
          {data.pythonWorkflow.map((block) => (
            <div
              key={block.id}
              className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/85"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-elevated)]/60 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Code2 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span className="font-mono text-xs font-medium text-[var(--text-primary)]">
                    {block.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyCode(block.id, block.code)}
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {copiedId === block.id ? (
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
              <p className="px-4 pt-3 text-xs text-[var(--text-secondary)]">{block.description}</p>
              <pre className="overflow-x-auto p-4 font-[family-name:var(--font-code)] text-xs leading-relaxed text-[var(--text-primary)]">
                <code>{block.code}</code>
              </pre>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: Limitations & Takeaway */}
      {activeTab === 'limitations' && (
        <div className="space-y-4">
          <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/75 p-5">
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
              Methodological Limitations to Keep Visible
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
              {data.limitations.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-secondary)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/75 p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                Key Takeaway
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {data.takeaway}
              </p>
            </div>
            <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/75 p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-secondary)]">
                Sensible Next Step
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {data.nextStep}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
