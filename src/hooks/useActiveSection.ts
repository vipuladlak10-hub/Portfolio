import { useEffect, useState } from 'react';
import type { SectionId } from '@/types/portfolio';

export function useActiveSection(
  sectionIds: SectionId[],
  defaultSection: SectionId = 'home'
): SectionId {
  const [activeSection, setActiveSection] = useState<SectionId>(defaultSection);

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 80) {
          setActiveSection(sectionIds[0] ?? defaultSection);
          return;
        }

        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          const topId = visible[0].target.id as SectionId;
          setActiveSection(topId);
        }
      },
      {
        rootMargin: '-22% 0px -58% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));

    const handleScrollEdge = () => {
      if (window.scrollY < 80) {
        setActiveSection(sectionIds[0] ?? defaultSection);
        return;
      }
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        setActiveSection(sectionIds[sectionIds.length - 1] ?? defaultSection);
      }
    };

    window.addEventListener('scroll', handleScrollEdge, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScrollEdge);
    };
  }, [sectionIds, defaultSection]);

  return activeSection;
}
