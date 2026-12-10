import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, ExternalLink, Github } from 'lucide-react';
import { useRef, useState, type PointerEvent } from 'react';
import { ProjectPreviewVisual } from '@/components/projects/ProjectPreviewVisual';
import { ProjectStatusBadge } from '@/components/projects/ProjectStatusBadge';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { ProjectItem } from '@/types/projects';
import { studioEase } from '@/utilities/motion';

interface ProjectCardProps {
  project: ProjectItem;
  onSelect: (projectId: string) => void;
}

export function ProjectCard({ project, onSelect }: ProjectCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });
  const [conceptsOpen, setConceptsOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
    const relY = (e.clientY - rect.top) / Math.max(1, rect.height);
    const px = relX - 0.5;
    const py = relY - 0.5;
    setTilt({
      rx: Number((-py * 4.5).toFixed(2)),
      ry: Number((px * 4.5).toFixed(2)),
    });
    setSpotlight({ x: relX * 100, y: relY * 100, active: true });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
    setSpotlight((prev) => ({ ...prev, active: false }));
  };

  const isFeatured = project.featured;

  return (
    <motion.article
      ref={cardRef}
      layout={!prefersReducedMotion}
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.3, ease: studioEase }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        prefersReducedMotion
          ? undefined
          : {
              transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
            }
      }
      className={`group relative flex flex-col justify-between overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--surface)]/80 p-5 shadow-[var(--shadow-md)] backdrop-blur-sm transition-colors duration-300 hover:border-[var(--accent)]/55 sm:p-7 ${
        isFeatured ? 'lg:col-span-12' : 'lg:col-span-6'
      }`}
    >
      {/* Pointer-tracking golden specular glass spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spotlight.active ? 1 : 0,
          background: `radial-gradient(420px circle at ${spotlight.x}% ${spotlight.y}%, rgba(247, 218, 124, 0.14), transparent 65%)`,
        }}
      />

      {/* Subtle top-edge studio glow hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--accent)]/60 to-transparent opacity-45 transition-opacity group-hover:opacity-100"
      />

      <div
        className={`grid grid-cols-1 gap-6 ${
          isFeatured ? 'lg:grid-cols-12 lg:items-center lg:gap-8' : ''
        }`}
      >
        {/* Visual Preview */}
        <div className={isFeatured ? 'lg:col-span-5 lg:order-2' : ''}>
          <ProjectPreviewVisual kind={project.previewKind} compact={!isFeatured} />
        </div>

        {/* Project Details */}
        <div className={`flex flex-col gap-4 ${isFeatured ? 'lg:col-span-7 lg:order-1' : ''}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                PROJECT {project.number}
              </span>
              <span className="text-[var(--border-strong)]">/</span>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {project.category}
              </span>
            </div>
            <ProjectStatusBadge status={project.status} />
          </div>

          <div>
            <h3
              className={`font-display font-semibold tracking-tight text-[var(--text-primary)] ${
                isFeatured ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
              }`}
            >
              {project.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {project.shortDescription}
            </p>
          </div>

          {/* Technology Tags */}
          <div className="flex flex-wrap gap-1.5">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
              >
                {tech}
              </span>
            ))}
          </div>

          {/* Expandable Concepts */}
          <div>
            <button
              type="button"
              aria-expanded={conceptsOpen}
              onClick={() => setConceptsOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
            >
              <span>Engineering concepts ({project.engineeringConcepts.length})</span>
              <ChevronDown
                aria-hidden="true"
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  conceptsOpen ? 'rotate-180 text-[var(--accent)]' : ''
                }`}
              />
            </button>

            <AnimatePresence initial={false}>
              {conceptsOpen && (
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: studioEase }}
                  className="overflow-hidden"
                >
                  <div className="mt-2.5 flex flex-wrap gap-1.5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg)]/45 p-3">
                    {project.engineeringConcepts.map((concept) => (
                      <span
                        key={concept}
                        className="rounded-[var(--radius-pill)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--accent)]"
                      >
                        {concept}
                      </span>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-4">
            <button
              type="button"
              onClick={() => onSelect(project.id)}
              className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-md)] bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[#0a0a0c] shadow-[var(--glow-accent)] transition-all hover:bg-[var(--accent-hover)] active:scale-[0.98] cursor-pointer"
            >
              <span>View Case Study</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                <span>GitHub</span>
              </a>
            )}

            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Live Demo</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
