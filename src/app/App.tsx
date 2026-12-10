import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SkylineHeroSection } from '@/components/hero/SkylineHeroSection';
import { FloatingNav } from '@/components/navigation/FloatingNav';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { CustomCursor } from '@/components/ui/CustomCursor';
import { ResumeModal } from '@/components/ui/ResumeModal';
import { navigationItems } from '@/config/navigation';
import { ThemeProvider } from '@/hooks/useTheme';
import { AboutSection } from '@/sections/AboutSection';
import { ContactSection } from '@/sections/ContactSection';
import { JourneySection } from '@/sections/JourneySection';
import { ProjectsSection } from '@/sections/ProjectsSection';
import type { SectionId } from '@/types/portfolio';
import { studioEase } from '@/utilities/motion';

const VALID_SECTIONS = new Set<SectionId>(navigationItems.map((item) => item.id));

function getSectionFromHash(): SectionId {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#/, '').toLowerCase() as SectionId;
  return VALID_SECTIONS.has(raw) ? raw : 'home';
}

export function App() {
  const [activeSection, setActiveSection] = useState<SectionId>(getSectionFromHash);
  const [commandOpen, setCommandOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const mainViewportRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigateToSection = useCallback((next: SectionId) => {
    setActiveSection((prev) => {
      if (prev === next) return prev;
      if (window.location.hash !== `#${next}`) {
        window.history.pushState(null, '', `#${next}`);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const syncFromUrl = () => {
      setActiveSection(getSectionFromHash());
    };
    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, []);

  useEffect(() => {
    if (mainViewportRef.current) {
      mainViewportRef.current.scrollTop = 0;
    }
  }, [activeSection]);

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'home':
        return <SkylineHeroSection onNavigate={navigateToSection} />;
      case 'about':
        return <AboutSection />;
      case 'projects':
        return <ProjectsSection />;
      case 'journey':
        return <JourneySection />;
      case 'contact':
        return <ContactSection />;
    }
  };

  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <div className="relative flex h-[100dvh] flex-col overflow-hidden text-[var(--text-primary)]">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-[var(--radius-md)] focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0a0a0c]"
          >
            Skip to main content
          </a>

          <CustomCursor />
          <FloatingNav
            activeSection={activeSection}
            onSelectSection={navigateToSection}
            onOpenCommandPalette={() => setCommandOpen(true)}
          />
          <CommandPalette
            open={commandOpen}
            onClose={() => setCommandOpen(false)}
            onNavigate={navigateToSection}
            onOpenResume={() => setResumeOpen(true)}
          />
          <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />

          <main
            id="main-content"
            ref={mainViewportRef}
            className="relative flex-1 overflow-y-auto overflow-x-clip"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeSection}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.32, ease: studioEase }}
              >
                {renderActiveSection()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </MotionConfig>
    </ThemeProvider>
  );
}

export default App;
