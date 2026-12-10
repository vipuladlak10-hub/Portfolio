import { useEffect, useMemo, useState } from 'react';
import { ProjectCaseStudyModal } from '@/components/projects/ProjectCaseStudyModal';
import { ProjectsVortex } from '@/components/projects/ProjectsVortex';
import { projectsConfig } from '@/config/projects';

interface ProjectsSectionProps {
  initialProjectId?: string | null;
  onClearInitialProject?: () => void;
}

export function ProjectsSection({
  initialProjectId = null,
  onClearInitialProject,
}: ProjectsSectionProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(initialProjectId);

  useEffect(() => {
    if (initialProjectId) {
      setSelectedProjectId(initialProjectId);
    }
  }, [initialProjectId]);

  const openCaseStudy = (id: string) => {
    setSelectedProjectId(id);
  };

  const closeCaseStudy = () => {
    setSelectedProjectId(null);
    onClearInitialProject?.();
  };

  const selectedProject = useMemo(
    () => projectsConfig.find((p) => p.id === selectedProjectId) ?? null,
    [selectedProjectId]
  );

  return (
    <>
      <ProjectsVortex
        projects={projectsConfig}
        onOpenFullCaseStudy={openCaseStudy}
        fullModalOpen={selectedProject !== null}
      />

      <ProjectCaseStudyModal
        project={selectedProject}
        allProjects={projectsConfig}
        onClose={closeCaseStudy}
        onSelectProject={openCaseStudy}
      />
    </>
  );
}
