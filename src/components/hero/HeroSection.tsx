import { motion } from 'framer-motion';
import { ArrowRight, FileText, Github, Linkedin, Mail, Terminal } from 'lucide-react';
import { useState } from 'react';
import { AvailabilityWidget } from '@/components/hero/AvailabilityWidget';
import { HeroCenterpiece } from '@/components/hero/HeroCenterpiece';
import { RoleSwitcher } from '@/components/hero/RoleSwitcher';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { ResumeModal } from '@/components/ui/ResumeModal';
import { profileConfig } from '@/config/profile';
import { siteConfig } from '@/config/site';
import type { SectionId } from '@/types/portfolio';
import { heroItemVariants, heroStaggerContainer } from '@/utilities/motion';

interface HeroSectionProps {
  onNavigate: (id: SectionId) => void;
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  const [resumeModalOpen, setResumeModalOpen] = useState(false);

  const handleResumeClick = () => {
    if (siteConfig.resume.url) {
      window.open(siteConfig.resume.url, '_blank', 'noopener,noreferrer');
      return;
    }
    setResumeModalOpen(true);
  };

  return (
    <section
      id="home"
      tabIndex={-1}
      aria-label="Hero introduction"
      className="relative flex min-h-[100dvh] flex-col justify-between pt-24 pb-8 sm:pt-28 sm:pb-10"
    >
      {/* Top Studio Metadata Rail */}
      <Container className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--border-strong)] bg-[var(--surface)]/80 px-3.5 py-1.5 font-mono text-xs text-[var(--text-primary)] backdrop-blur-sm">
            <Terminal className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>
              {profileConfig.degree} · {profileConfig.graduationYear}
            </span>
          </span>
        </div>

        <span className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)] sm:inline">
          {profileConfig.location} · PORTFOLIO STUDIO
        </span>
      </Container>

      {/* Art-Directed Spatial Hero Composition */}
      <Container className="my-auto py-6 sm:py-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-4">
          {/* Foreground Oversized Editorial Typography */}
          <motion.div
            variants={heroStaggerContainer}
            initial="hidden"
            animate="visible"
            className="relative z-10 flex flex-col items-start gap-6 lg:col-span-7"
          >
            <motion.h1
              variants={heroItemVariants}
              className="shimmer-blue-text font-[family-name:var(--font-cursive)] text-[length:var(--text-hero)] font-normal leading-[1.1] tracking-normal py-1 pr-3"
            >
              {profileConfig.headline} {profileConfig.headlineAccent}
            </motion.h1>

            <motion.div variants={heroItemVariants} className="flex flex-wrap items-center gap-4">
              <RoleSwitcher roles={profileConfig.roles} />
            </motion.div>

            <motion.p
              variants={heroItemVariants}
              className="max-w-xl text-[length:var(--text-base)] leading-relaxed text-[var(--text-secondary)] sm:text-[length:var(--text-lg)]"
            >
              {profileConfig.summary}
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              variants={heroItemVariants}
              className="flex w-full flex-wrap items-center gap-3 pt-1"
            >
              <Button variant="primary" onClick={() => onNavigate('projects')}>
                <span>Explore My Projects</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Button>

              <Button variant="secondary" onClick={() => onNavigate('contact')}>
                <span>Let&apos;s Connect</span>
              </Button>

              <Button
                variant="ghost"
                onClick={handleResumeClick}
                aria-haspopup={!siteConfig.resume.url ? 'dialog' : undefined}
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>View Résumé</span>
              </Button>
            </motion.div>

            {/* Social Links */}
            <motion.div
              variants={heroItemVariants}
              className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-[var(--text-muted)]"
            >
              {profileConfig.socials.map((social) => {
                const Icon =
                  social.kind === 'github'
                    ? Github
                    : social.kind === 'linkedin'
                      ? Linkedin
                      : Mail;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target={social.kind === 'email' ? undefined : '_blank'}
                    rel={social.kind === 'email' ? undefined : 'noreferrer'}
                    className="inline-flex items-center gap-1.5 font-mono transition-colors hover:text-[var(--text-primary)]"
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{social.handle}</span>
                  </a>
                );
              })}
            </motion.div>
          </motion.div>

          {/* Depth Plane: 3D Side-Profile Developer Workspace + Live Telemetry */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-4 lg:col-span-5 lg:-ml-8 lg:items-end"
          >
            <HeroCenterpiece />
            <div className="w-full max-w-[30rem]">
              <AvailabilityWidget />
            </div>
          </motion.div>
        </div>
      </Container>

      {/* Bottom Studio Status Rail (No scroll prompt) */}
      <Container className="flex items-center justify-between pt-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
          USE TOP MENU TO NAVIGATE
        </span>

        <span className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)] sm:inline">
          00 · STUDIO INITIALIZED
        </span>
      </Container>

      <ResumeModal open={resumeModalOpen} onClose={() => setResumeModalOpen(false)} />
    </section>
  );
}
