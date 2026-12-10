export type ProjectStatus = 'Completed' | 'In Progress' | 'Prototype' | 'Concept' | 'Research';

export type ProjectFilterCategory =
  | 'All Projects'
  | 'AI & Machine Learning'
  | 'Full-Stack Development'
  | 'Mobile Applications'
  | 'Data Analytics'
  | 'Product Concepts';

export type ProjectPreviewKind =
  | 'resumetric'
  | 'medfind'
  | 'vihaara'
  | 'wellbeing'
  | 'mealmatrix';

export interface ArchitectureNode {
  id: string;
  label: string;
  layer: 'Client' | 'API / Logic' | 'Intelligence' | 'Data / External';
  role: string;
  technologies: string[];
  connections: string[];
}

export interface DataFlowStep {
  step: string;
  title: string;
  detail: string;
}

export interface ProjectScreenshotSpec {
  id: string;
  title: string;
  caption: string;
  previewKind: ProjectPreviewKind;
}

export interface AnalyticsWalkthrough {
  dataset: {
    name: string;
    source: string;
    scope: string;
    format: string;
    contextNote: string;
  };
  researchQuestions: { index: string; question: string }[];
  domains: { name: string; predictors: string[] }[];
  stressDistribution: { label: string; count: number; percent: number }[];
  baselineAccuracy: string;
  bivariate: {
    highStressAnxiety: { label: string; value: number; display: string };
    lowStressAnxiety: { label: string; value: number; display: string };
    correlationNote: string;
    means: { label: string; value: number; max: number; scale: string }[];
  };
  academicSocial: {
    findings: string[];
    bloodPressureNote: string;
    whyItMatters: string;
  };
  modelCheck: {
    method: string;
    rows: { input: string; accuracy: number; display: string }[];
    difference: string;
    interpretation: string;
  };
  pythonWorkflow: { id: string; title: string; description: string; code: string }[];
  limitations: string[];
  takeaway: string;
  nextStep: string;
}

export interface AppShowcaseWalkthrough {
  tagline: string;
  platformBadge: string;
  metrics: { value: string; label: string; sublabel?: string }[];
  pillars: { title: string; points: string[] }[];
  specialSection: {
    tabLabel: string;
    title: string;
    subtitle: string;
    items: { label: string; badge?: string; detail: string }[];
    codeSnippet?: { title: string; code: string };
  };
  screens: { countLabel: string; list: string[] };
  note?: string;
}

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  category: string;
  filterCategories: Exclude<ProjectFilterCategory, 'All Projects'>[];
  shortDescription: string;
  fullDescription: string;
  features: string[];
  proposedFeatures?: string[];
  technologies: string[];
  engineeringConcepts: string[];
  status: ProjectStatus;
  statusNote: string;
  problemStatement: string;
  motivation: string;
  solution: string;
  architecture: ArchitectureNode[];
  dataFlow: DataFlowStep[];
  engineeringDecisions: string[];
  challenges: string[];
  screenshots: ProjectScreenshotSpec[];
  analyticsWalkthrough?: AnalyticsWalkthrough;
  appShowcase?: AppShowcaseWalkthrough;
  githubUrl: string | null;
  liveDemoUrl: string | null;
  featured: boolean;
  previewKind: ProjectPreviewKind;
  relatedIds: string[];
}
