export type ThemePreference = 'dark' | 'light' | 'system';
export type ResolvedTheme = 'dark' | 'light';

export type SectionId =
  | 'home'
  | 'about'
  | 'projects'
  | 'journey'
  | 'contact';

export interface NavItem {
  id: SectionId;
  label: string;
  href: `#${SectionId}`;
  shortLabel?: string;
}

export interface SocialLink {
  label: string;
  href: string;
  handle: string;
  kind: 'github' | 'linkedin' | 'email';
}

export interface AvailabilityConfig {
  status: string;
  isAvailable: boolean;
  currentFocus: string;
  currentProject: string;
  location: string;
}

export interface EducationItem {
  institution: string;
  degree: string;
  location: string;
  period: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  highlights: string[];
}

export interface ProjectSeed {
  id: string;
  title: string;
  stack: string[];
  highlights: string[];
}

export type ExplorationStatus = 'learning' | 'experimenting' | 'exploring';

export type AboutIconKey =
  | 'graduation'
  | 'map-pin'
  | 'compass'
  | 'code'
  | 'server'
  | 'sparkles'
  | 'layout'
  | 'terminal'
  | 'cpu'
  | 'layers'
  | 'workflow'
  | 'database';

export interface AboutProfileDetail {
  id: string;
  label: string;
  value: string;
  meta: string;
  detail: string;
  icon: AboutIconKey;
}

export interface ExploringItem {
  id: string;
  topic: string;
  status: ExplorationStatus;
  description: string;
  technologies: string[];
  relatedProject?: string;
  icon: AboutIconKey;
}

export interface PhilosophyStatement {
  id: string;
  index: string;
  statement: string;
  context: string;
}

export interface ProfileSnapshotData {
  role: string;
  education: string;
  institution: string;
  graduation: string;
  location: string;
  interests: string[];
}

export interface ProductInterestItem {
  id: string;
  category: string;
  summary: string;
  whyItInterestsMe: string;
  problemsToSolve: string;
  technologies: string[];
  relatedWork?: string;
  icon: AboutIconKey;
}

export interface AboutConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  avatarUrl: string | null;
  bioParagraphs: string[];
  details: AboutProfileDetail[];
  exploring: ExploringItem[];
  philosophy: PhilosophyStatement[];
  snapshot: ProfileSnapshotData;
  buildingInterests: ProductInterestItem[];
}

export interface ProfileConfig {
  name: string;
  firstName: string;
  lastName: string;
  headline: string;
  headlineAccent: string;
  summary: string;
  roles: string[];
  location: string;
  degree: string;
  graduationYear: string;
  email: string;
  phone: string;
  socials: SocialLink[];
  availability: AvailabilityConfig;
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectSeed[];
  certifications: string[];
  skills: {
    languages: string[];
    aiMl: string[];
    backend: string[];
    frontend: string[];
    databases: string[];
    tools: string[];
  };
  about: AboutConfig;
}

export interface SiteConfig {
  title: string;
  description: string;
  brandMark: string;
  studioLabel: string;
  resume: {
    available: boolean;
    url: string | null;
    fileName: string;
    fallbackNote: string;
  };
}
