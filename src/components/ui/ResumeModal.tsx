import {
  Award,
  Briefcase,
  Code2,
  Download,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Mail,
  Printer,
  X,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import { profileConfig } from '@/config/profile';
import { projectsConfig } from '@/config/projects';
import { siteConfig } from '@/config/site';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handlePrint = () => {
    window.print();
  };

  const skillEntries = [
    { label: 'Languages', items: profileConfig.skills.languages },
    { label: 'Frontend', items: profileConfig.skills.frontend },
    { label: 'Backend & APIs', items: profileConfig.skills.backend },
    { label: 'Databases', items: profileConfig.skills.databases },
    { label: 'AI / ML', items: profileConfig.skills.aiMl },
    { label: 'Cloud & Tools', items: profileConfig.skills.tools },
  ];

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="resume-modal-title"
      className="m-auto w-[min(94vw,52rem)] max-h-[88dvh] overflow-y-auto rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--surface)] p-0 text-[var(--text-primary)] shadow-[var(--shadow-lg)] backdrop:bg-black/70 backdrop:backdrop-blur-md"
    >
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface-glass)] px-6 py-4 backdrop-blur-xl">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            Interactive Résumé
          </p>
          <h1 id="resume-modal-title" className="font-display text-xl font-bold">
            {profileConfig.name} — {profileConfig.degree}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {siteConfig.resume.url && (
            <a
              href={siteConfig.resume.url}
              download={siteConfig.resume.fileName}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent)] px-3.5 font-mono text-xs font-semibold text-[#0a0a0c] transition-opacity hover:opacity-90 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download PDF</span>
            </a>
          )}
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>Print</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close résumé dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Structured Resume Content */}
      <div className="space-y-7 p-6 text-sm leading-relaxed">
        {/* Summary */}
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          {profileConfig.summary}
        </p>

        {/* Experience */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
            <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Experience</span>
          </div>
          <div className="space-y-2.5">
            {profileConfig.experience.map((exp) => (
              <div
                key={`${exp.company}-${exp.period}`}
                className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg)]/45 px-4 py-3.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold text-[var(--text-primary)]">
                    {exp.role} — {exp.company}
                  </p>
                  <span className="font-mono text-xs text-[var(--text-muted)]">{exp.period}</span>
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
                  {exp.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Education */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Education</span>
          </div>
          {profileConfig.education.map((edu) => (
            <div
              key={`${edu.institution}-${edu.period}`}
              className="flex flex-wrap items-baseline justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg)]/45 px-4 py-3"
            >
              <div>
                <p className="font-semibold text-[var(--text-primary)]">{edu.institution}</p>
                <p className="text-xs text-[var(--text-secondary)]">{edu.degree}</p>
              </div>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                {edu.location} · {edu.period}
              </span>
            </div>
          ))}
        </div>

        {/* Selected Projects */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
            <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Featured Projects</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {projectsConfig.map((proj) => (
              <div
                key={proj.id}
                className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg)]/45 px-4 py-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-semibold text-[var(--text-primary)]">{proj.title}</p>
                  <span className="font-mono text-[10px] text-[var(--accent)]">{proj.status}</span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-2">
                  {proj.shortDescription}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Technical Skills */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Technical Skills</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {skillEntries.map((group) => (
              <div
                key={group.label}
                className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg)]/45 px-3.5 py-2.5 text-xs"
              >
                <span className="font-mono font-medium text-[var(--accent)]">{group.label}: </span>
                <span className="text-[var(--text-secondary)]">{group.items.join(', ')}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Certifications */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Certifications</span>
          </div>
          <ul className="list-disc space-y-1 pl-5 text-xs text-[var(--text-secondary)]">
            {profileConfig.certifications.map((cert) => (
              <li key={cert}>{cert}</li>
            ))}
          </ul>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
          <a
            href={`mailto:${profileConfig.email}?subject=Resume%20Inquiry`}
            className="inline-flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[#0a0a0c] transition-colors hover:bg-[var(--accent-hover)]"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Email {profileConfig.email}</span>
          </a>
          <a
            href={profileConfig.socials.find((s) => s.kind === 'linkedin')?.href ?? '#contact'}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <span>View LinkedIn Profile</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </dialog>
  );
}
