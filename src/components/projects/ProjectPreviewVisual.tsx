import type { ProjectPreviewKind } from '@/types/projects';

interface ProjectPreviewVisualProps {
  kind: ProjectPreviewKind;
  compact?: boolean;
}

export function ProjectPreviewVisual({ kind, compact = false }: ProjectPreviewVisualProps) {
  const heightClass = compact ? 'h-52 sm:h-56' : 'h-60 sm:h-68';
  const isMobileApp = kind === 'medfind' || kind === 'vihaara';

  return (
    <div
      aria-hidden="true"
      className={`relative flex w-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface-elevated)]/80 shadow-[var(--shadow-sm)] transition-transform duration-300 group-hover:scale-[1.01] ${heightClass}`}
    >
      {/* Hardware Device Chrome Bezel */}
      <div className="relative z-20 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-glass)] px-3.5 py-2">
        {isMobileApp ? (
          <>
            <span className="font-mono text-[9px] text-[var(--text-muted)]">9:41</span>
            <span className="h-1.5 w-12 rounded-full bg-[var(--border-strong)]" />
            <span className="font-mono text-[9px] text-[var(--accent)]">5G</span>
          </>
        ) : (
          <>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[var(--border-strong)]" />
              <span className="h-2 w-2 rounded-full bg-[var(--border-strong)]" />
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]/80" />
            </div>
            <span className="font-mono text-[9px] uppercase tracking-widest text-[var(--text-muted)]">
              {kind}.app
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
          </>
        )}
      </div>

      {/* Subtle studio grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="relative z-10 flex-1 min-h-0">

      {kind === 'resumetric' && (
        <div className="relative z-10 flex h-full flex-col justify-between p-4 font-mono text-[11px]">
          <div className="flex items-center justify-between text-[var(--text-muted)]">
            <span>DOC.INTELLIGENCE · ATS_MATCH</span>
            <span className="text-[var(--accent-secondary)]">RAG + OCR</span>
          </div>

          <div className="grid grid-cols-12 items-center gap-3 my-auto">
            {/* Document wireframe */}
            <div className="col-span-5 space-y-2 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface)]/90 p-3">
              <div className="h-2 w-3/4 rounded bg-[var(--accent)]/60" />
              <div className="h-1.5 w-full rounded bg-[var(--border-strong)]" />
              <div className="h-1.5 w-5/6 rounded bg-[var(--border-strong)]" />
              <div className="pt-1 flex gap-1.5">
                <span className="h-3 w-10 rounded bg-[var(--accent-soft)] border border-[var(--accent)]/40" />
                <span className="h-3 w-12 rounded bg-[var(--accent-secondary-soft)] border border-[var(--accent-secondary)]/40" />
              </div>
            </div>

            {/* Semantic bridge */}
            <div className="col-span-2 flex flex-col items-center gap-1 text-[var(--accent-secondary)]">
              <span className="h-px w-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-secondary)]" />
              <span className="text-[9px] tracking-widest">NLP</span>
              <span className="h-px w-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-secondary)]" />
            </div>

            {/* Alignment breakdown */}
            <div className="col-span-5 space-y-2 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface)]/90 p-3">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-[var(--text-secondary)]">SEMANTIC FIT</span>
                <span className="text-[var(--success)]">ACTIVE</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-elevated)]">
                <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-secondary)] transition-all duration-500 group-hover:w-[88%]" />
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-elevated)]">
                <div className="h-full w-3/5 rounded-full bg-[var(--accent)]/75 transition-all duration-500 group-hover:w-3/4" />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)]">
            <span>FastAPI · SQLite</span>
            <span>Diff &amp; Skill-Gap Engine</span>
          </div>
        </div>
      )}

      {kind === 'medfind' && (
        <div className="relative z-10 flex h-full flex-col justify-between p-4 font-mono text-[11px]">
          <div className="flex items-center justify-between text-[var(--text-muted)]">
            <span>OSM · OVERPASS_QUERY</span>
            <span className="rounded bg-[var(--surface)] px-2 py-0.5 text-[10px] text-[var(--accent-secondary)] border border-[var(--border)]">
              EN · KN · HI
            </span>
          </div>

          <div className="relative my-auto h-28 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface)]/80">
            {/* Abstract street vectors */}
            <svg viewBox="0 0 280 110" className="h-full w-full">
              <path
                d="M10 85 Q 90 40, 160 65 T 270 25"
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="2"
              />
              <path
                d="M40 15 L 125 98 M 185 10 L 220 100"
                fill="none"
                stroke="var(--border)"
                strokeWidth="1.5"
              />
              <circle
                cx="140"
                cy="55"
                r="34"
                fill="var(--accent-secondary-soft)"
                stroke="var(--accent-secondary)"
                strokeOpacity="0.45"
                strokeDasharray="3 4"
              />
              <circle cx="140" cy="55" r="5" fill="var(--accent-secondary)" />
              <circle cx="105" cy="42" r="4" fill="var(--accent)" />
              <circle cx="172" cy="64" r="4" fill="var(--success)" />
            </svg>
            <div className="absolute bottom-2 left-2.5 rounded bg-[var(--bg)]/85 px-2 py-0.5 text-[10px] text-[var(--text-secondary)] border border-[var(--border)]">
              amenity=pharmacy
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)]">
            <span>React Native + Expo</span>
            <span>AsyncStorage Local</span>
          </div>
        </div>
      )}

      {kind === 'vihaara' && (
        <div className="relative z-10 flex h-full flex-col justify-between p-4 font-mono text-[11px]">
          <div className="flex items-center justify-between text-[var(--text-muted)]">
            <span>TIME_BUDGET · DISCOVERY</span>
            <span className="text-[var(--accent)]">CONCEPT</span>
          </div>

          <div className="my-auto flex items-center justify-center">
            <svg viewBox="0 0 260 115" className="h-28 w-full">
              <circle
                cx="130"
                cy="58"
                r="48"
                fill="none"
                stroke="var(--border-strong)"
                strokeDasharray="4 4"
              />
              <circle
                cx="130"
                cy="58"
                r="30"
                fill="var(--accent-soft)"
                stroke="var(--accent)"
                strokeOpacity="0.55"
              />
              <circle cx="130" cy="58" r="5" fill="var(--accent-secondary)" />
              <line
                x1="130"
                y1="58"
                x2="162"
                y2="34"
                stroke="var(--accent-secondary)"
                strokeWidth="1.5"
              />
              <circle cx="162" cy="34" r="3.5" fill="var(--text-primary)" />
              <line
                x1="130"
                y1="58"
                x2="94"
                y2="76"
                stroke="var(--accent)"
                strokeWidth="1.5"
              />
              <circle cx="94" cy="76" r="3.5" fill="var(--text-primary)" />
            </svg>
          </div>

          <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)]">
            <span>Metro &amp; Bus Radius</span>
            <span>Ola / Uber / Rapido (Proposed)</span>
          </div>
        </div>
      )}

      {kind === 'wellbeing' && (
        <div className="relative z-10 flex h-full flex-col justify-between p-4 font-mono text-[11px]">
          <div className="flex items-center justify-between text-[var(--text-muted)]">
            <span>EDA · 1,100 × 21</span>
            <span className="text-[var(--success)]">KAGGLE DATASET</span>
          </div>

          <div className="my-auto flex items-end justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface)]/85 px-4 pt-6 pb-3 h-28">
            {[42, 68, 54, 86, 62, 74, 48].map((h, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                <div
                  className="w-full rounded-t bg-gradient-to-t from-[var(--accent)]/60 to-[var(--accent-secondary)]/85 transition-all duration-300 group-hover:opacity-100 opacity-85"
                  style={{ height: `${h}%` }}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)]">
            <span>5 Predictor Domains</span>
            <span>Target: stress_level</span>
          </div>
        </div>
      )}

      {kind === 'mealmatrix' && (
        <div className="relative z-10 flex h-full flex-col justify-between p-4 font-mono text-[11px]">
          <div className="flex items-center justify-between text-[var(--text-muted)]">
            <span>PLANNER · MEAL_MATRIX</span>
            <span className="text-[var(--accent-secondary)]">WORKFLOW</span>
          </div>

          <div className="my-auto grid grid-cols-3 gap-2">
            {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day, idx) => (
              <div
                key={day}
                className="rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)]/85 p-2"
              >
                <span className="block text-[9px] text-[var(--text-muted)]">{day}</span>
                <div
                  className={`mt-1.5 h-2 rounded ${
                    idx % 2 === 0
                      ? 'w-4/5 bg-[var(--accent)]/65'
                      : 'w-3/5 bg-[var(--accent-secondary)]/65'
                  }`}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)]">
            <span>Recipe Discovery</span>
            <span>Structured Prep</span>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
