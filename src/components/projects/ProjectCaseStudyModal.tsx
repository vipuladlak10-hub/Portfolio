import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  Github,
  Layers,
  X,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import { AppShowcaseWalkthrough } from '@/components/projects/AppShowcaseWalkthrough';
import { ArchitectureDiagram } from '@/components/projects/ArchitectureDiagram';
import { ProjectPreviewVisual } from '@/components/projects/ProjectPreviewVisual';
import { ProjectStatusBadge } from '@/components/projects/ProjectStatusBadge';
import { WellbeingAnalyticsWalkthrough } from '@/components/projects/WellbeingAnalyticsWalkthrough';
import type { ProjectItem } from '@/types/projects';

interface ProjectCaseStudyModalProps {
  project: ProjectItem | null;
  allProjects: ProjectItem[];
  onClose: () => void;
  onSelectProject: (id: string) => void;
}

export function ProjectCaseStudyModal({
  project,
  allProjects,
  onClose,
  onSelectProject,
}: ProjectCaseStudyModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollBodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project && !dialog.open) {
      dialog.showModal();
    } else if (!project && dialog.open) {
      dialog.close();
    }
  }, [project]);

  useEffect(() => {
    if (project && scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [project?.id]);

  if (!project) {
    return (
      <dialog
        ref={dialogRef}
        onClose={onClose}
        aria-label="Project case study"
        className="hidden"
      />
    );
  }

  const currentIdx = allProjects.findIndex((p) => p.id === project.id);
  const prevProject =
    allProjects[(currentIdx - 1 + allProjects.length) % allProjects.length];
  const nextProject = allProjects[(currentIdx + 1) % allProjects.length];
  const relatedProjects = project.relatedIds
    .map((id) => allProjects.find((p) => p.id === id))
    .filter((p): p is ProjectItem => p !== undefined);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      onWheel={(e) => e.stopPropagation()}
      aria-labelledby="case-study-title"
      className="m-auto w-[min(95vw,66rem)] max-h-[90dvh] overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--surface)] p-0 text-[var(--text-primary)] shadow-[var(--shadow-lg)] backdrop:bg-black/75 backdrop:backdrop-blur-md"
    >
      <div ref={scrollBodyRef} className="max-h-[90dvh] overflow-y-auto overscroll-contain">
        {/* Sticky Case Study Header */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)]/95 px-5 py-4 backdrop-blur-md sm:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs font-semibold text-[var(--accent)]">
              CASE STUDY {project.number}
            </span>
            <span className="text-[var(--border-strong)]">/</span>
            <h1 id="case-study-title" className="font-display text-lg font-bold sm:text-xl">
              {project.title}
            </h1>
            <ProjectStatusBadge status={project.status} />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectProject(prevProject.id)}
              aria-label={`Previous project: ${prevProject.title}`}
              className="inline-flex h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border)] px-2.5 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Prev</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectProject(nextProject.id)}
              aria-label={`Next project: ${nextProject.title}`}
              className="inline-flex h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border)] px-2.5 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <span className="hidden sm:inline">Next</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Body Content */}
        <div className="space-y-10 p-5 sm:p-8">
          {/* 1. Overview & Preview */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent-secondary)]">
                {project.category}
              </p>
              <p className="text-base leading-relaxed text-[var(--text-primary)]">
                {project.fullDescription}
              </p>
              <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-elevated)]/65 px-4 py-3 font-mono text-xs text-[var(--text-secondary)]">
                <span className="text-[var(--text-muted)]">Status Note: </span>
                {project.statusNote}
              </div>
            </div>

            <div className="lg:col-span-5">
              {project.screenshots.map((shot) => (
                <div key={shot.id} className="space-y-2">
                  <ProjectPreviewVisual kind={shot.previewKind} compact />
                  <p className="font-mono text-[11px] text-[var(--text-muted)]">
                    {shot.title} — {shot.caption}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive App Blueprint Walkthrough (Resumetric, MedFind, VIHAARA) */}
          {project.appShowcase && <AppShowcaseWalkthrough data={project.appShowcase} />}

          {/* Interactive Data Exploration Walkthrough (when configured) */}
          {project.analyticsWalkthrough && (
            <WellbeingAnalyticsWalkthrough data={project.analyticsWalkthrough} />
          )}

          {/* 2. Problem, Motivation & Solution */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg)]/45 p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                Problem Statement
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {project.problemStatement}
              </p>
            </div>
            <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg)]/45 p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-secondary)]">
                Project Motivation
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {project.motivation}
              </p>
            </div>
            <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg)]/45 p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--success)]">
                Solution Architecture
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {project.solution}
              </p>
            </div>
          </div>

          {/* 3. Features (Implemented / Core vs Proposed) & Stack */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface-elevated)]/40 p-5 lg:col-span-7">
              <h2 className="flex items-center gap-2 font-display text-base font-semibold">
                <CheckCircle2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <span>Core &amp; Scoped Features</span>
              </h2>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                {project.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              {project.proposedFeatures && project.proposedFeatures.length > 0 && (
                <div className="border-t border-[var(--border)] pt-4">
                  <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--accent-secondary)]">
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Proposed / Future Features (Not Yet Implemented)</span>
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-[var(--text-secondary)]">
                    {project.proposedFeatures.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full border border-[var(--accent-secondary)]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="space-y-5 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface-elevated)]/40 p-5 lg:col-span-5">
              <div>
                <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  Technology Stack
                </h2>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--text-primary)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-[var(--border)] pt-4">
                <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  Engineering Concepts
                </h2>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {project.engineeringConcepts.map((concept) => (
                    <span
                      key={concept}
                      className="rounded-[var(--radius-pill)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--accent)]"
                    >
                      {concept}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 4. Interactive System Architecture */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
                <Layers className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
                <span>Interactive System Architecture</span>
              </h2>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Click any node to inspect connections
              </span>
            </div>
            <ArchitectureDiagram nodes={project.architecture} />
          </div>

          {/* 5. Data Flow Pipeline */}
          <div className="space-y-3">
            <h2 className="font-display text-lg font-semibold">Data Flow Pipeline</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {project.dataFlow.map((step) => (
                <div
                  key={step.step}
                  className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg)]/45 p-4"
                >
                  <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                    STEP {step.step}
                  </span>
                  <h3 className="mt-1 font-display text-sm font-semibold text-[var(--text-primary)]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 6. Engineering Decisions & Technical Challenges */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg)]/45 p-5">
              <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                Important Engineering Decisions
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                {project.engineeringDecisions.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-secondary)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg)]/45 p-5">
              <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                Technical Challenges
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                {project.challenges.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 7. Links & Related Projects */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6">
            <div className="flex flex-wrap items-center gap-3">
              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-md)] bg-[var(--accent)] px-4 py-2 font-mono text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>View Repository</span>
                </a>
              ) : (
                <span className="rounded-[var(--radius-md)] border border-dashed border-[var(--border-strong)] px-3.5 py-2 font-mono text-xs text-[var(--text-muted)]">
                  GitHub repository link not yet configured
                </span>
              )}

              {project.liveDemoUrl && (
                <a
                  href={project.liveDemoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-2 font-mono text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-secondary)]"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span>Open Live Demo</span>
                </a>
              )}
            </div>

            {relatedProjects.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-[var(--text-muted)]">Related:</span>
                {relatedProjects.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectProject(rel.id)}
                    className="rounded-[var(--radius-pill)] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-1 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {rel.number} · {rel.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
