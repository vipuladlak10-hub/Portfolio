import { profileConfig } from '@/config/profile';

export const GALLERY_PRINT_URLS: string[] = [
  '/assets/gallery/print-01-kodnest.jpg',
  '/assets/gallery/print-02-impetus.jpg',
  '/assets/gallery/print-03-btech.jpg',
  '/assets/gallery/print-04-genai.jpg',
  '/assets/gallery/print-05-javadsa.jpg',
  '/assets/gallery/print-06-ncc.jpg',
  '/assets/gallery/print-07-fullstack.jpg',
  '/assets/gallery/print-08-python.jpg',
  '/assets/gallery/print-09-class12.jpg',
];

export function getGalleryPrintUrl(index: number): string {
  return GALLERY_PRINT_URLS[((index % GALLERY_PRINT_URLS.length) + GALLERY_PRINT_URLS.length) % GALLERY_PRINT_URLS.length];
}

/**
 * Returns clean cover background styling for the milestone's bespoke CS/study gouache print.
 */
export function getDomCropStyle(index: number, _W?: number, _H?: number): React.CSSProperties {
  return {
    backgroundImage: `url(${getGalleryPrintUrl(index)})`,
    backgroundRepeat: 'no-repeat',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };
}

export interface JourneyMilestone {
  index: number;
  id: string;
  title: string;
  organization: string;
  year: string;
  kindLabel: string;
  period: string;
  location: string;
  description: string;
  highlights: string[];
  skills: string[];
  verificationNote: string;
  focusAreas: string[];
}

export function buildJourneyMilestones(): JourneyMilestone[] {
  const { experience, education, certifications, skills } = profileConfig;
  const kodnest = experience[0];
  const impetus = experience[1];
  const btech = education[0];
  const class12 = education[1];

  return [
    {
      index: 0,
      id: 'kodnest-internship',
      title: 'KodNest Technologies',
      organization: kodnest?.role ?? 'Software Development Intern',
      year: '2026',
      kindLabel: 'INTERNSHIP',
      period: kodnest?.period ?? 'Jan 2026 – Mar 2026',
      location: 'Engineering Training & Delivery',
      description:
        'Hands-on software development internship focused on Java, MySQL database workflows, frontend implementation, and structured manual testing alongside industry engineers.',
      highlights: kodnest?.highlights ?? [
        'Gained practical skills in Java, MySQL, frontend technologies, and manual testing.',
        'Contributed to real-world projects while learning directly from industry professionals.',
      ],
      skills: ['Java', 'MySQL', 'Frontend', 'Manual Testing', 'Git'],
      verificationNote:
        'Completed Jan 2026 – Mar 2026 as a Software Development Intern at KodNest Technologies.',
      focusAreas: ['Backend & SQL', 'Frontend Modules', 'QA Testing'],
    },
    {
      index: 1,
      id: 'impetus-internship',
      title: 'Impetus Technologies',
      organization: impetus?.role ?? 'Software Engineering Intern',
      year: '2025',
      kindLabel: 'INTERNSHIP',
      period: impetus?.period ?? 'May 2025 – July 2025',
      location: 'Indore, India',
      description:
        'Developed modular React.js frontend components for a Canteen Management System integrated with MySQL, reducing manual effort and shipping clean code via Git reviews.',
      highlights: impetus?.highlights ?? [
        'Developed frontend components for a Canteen Management System using React.js.',
        'Integrated the frontend with a MySQL database for efficient data handling.',
        'Improved system usability and reduced manual processing effort.',
        'Participated in code reviews and followed scalable development practices using Git.',
      ],
      skills: ['React.js', 'MySQL', 'JavaScript', 'Git Code Reviews', 'UI Usability'],
      verificationNote:
        'Completed May 2025 – July 2025 at Impetus Technologies.',
      focusAreas: ['React.js UI', 'MySQL Integration', 'Code Reviews'],
    },
    {
      index: 2,
      id: 'btech-cse',
      title: 'B.Tech Computer Science',
      organization: 'IPS Academy – IES',
      year: '2026',
      kindLabel: 'DEGREE',
      period: btech?.period ?? '2026',
      location: btech?.location ?? 'Indore, India',
      description:
        'Undergraduate degree in Computer Science Engineering covering algorithms, relational databases, web architecture, operating systems, and practical software engineering.',
      highlights: [
        'B.Tech in Computer Science Engineering at IPS Academy – Institute of Engineering and Science, Indore.',
        'Built full-stack web apps, REST APIs, Python automation scripts, and data-driven software projects.',
        'Transitioned to Bangalore, India to pursue full-stack and software engineering opportunities.',
      ],
      skills: ['Computer Science', 'DSA', 'DBMS', 'Full-Stack Web', 'Software Engineering'],
      verificationNote:
        'IPS Academy – Institute of Engineering and Science, Indore, India (Class of 2026).',
      focusAreas: ['Core CS', 'Systems & DB', 'Applied Projects'],
    },
    {
      index: 3,
      id: 'cert-genai',
      title: 'Intro to Generative AI',
      organization: 'Google Cloud Skill Boost',
      year: '2025',
      kindLabel: 'CERTIFICATE',
      period: 'Verified Credential',
      location: 'Google Cloud',
      description:
        'Foundational credential exploring Generative AI architectures, large language model concepts, responsible AI principles, and real-world application workflows.',
      highlights: [
        certifications[0] ?? 'Introduction to Generative AI – Google Cloud Skill Boost',
        'Explored prompt design, model capabilities, and integrating AI pipelines cleanly into full-stack apps.',
      ],
      skills: ['Generative AI', 'LLM Fundamentals', 'AI Application Integration'],
      verificationNote:
        'Credential listed on verified résumé: Introduction to Generative AI – Google Cloud Skill Boost.',
      focusAreas: ['GenAI Basics', 'LLM Workflows', 'Applied AI'],
    },
    {
      index: 4,
      id: 'cert-java-dsa',
      title: 'Decode Java + DSA',
      organization: 'PW Skills',
      year: '2025',
      kindLabel: 'CERTIFICATE',
      period: 'Verified Credential',
      location: 'PW Skills',
      description:
        'Structured training in Java programming, object-oriented principles, and algorithmic problem solving across arrays, trees, graphs, recursion, and dynamic programming.',
      highlights: [
        certifications[1] ?? 'Decode Java + DSA – PW Skills',
        'Strengthened clean coding habits, complexity analysis, and systematic debugging discipline.',
      ],
      skills: ['Java', 'Data Structures', 'Algorithms', 'OOP', 'Problem Solving'],
      verificationNote:
        'Credential listed on verified résumé: Decode Java + DSA – PW Skills.',
      focusAreas: ['Java Core', 'Data Structures', 'Algorithmic Thinking'],
    },
    {
      index: 5,
      id: 'cert-ncc',
      title: 'NCC Cadet (A Cert)',
      organization: 'National Cadet Corps',
      year: '2022',
      kindLabel: 'HONOR',
      period: 'Verified Credential',
      location: 'India',
      description:
        'Awarded the NCC Cadet A Certificate, recognizing discipline, collaborative leadership, and structured teamwork beyond classroom academics.',
      highlights: [
        certifications[2] ?? 'NCC Cadet (A Certificate)',
        'Developed calm execution under pressure, accountability, and team coordination.',
      ],
      skills: ['Leadership', 'Team Coordination', 'Discipline'],
      verificationNote: 'Credential listed on verified résumé: NCC Cadet (A Certificate).',
      focusAreas: ['Leadership', 'Teamwork', 'Discipline'],
    },
    {
      index: 6,
      id: 'fullstack-stack',
      title: 'Full-Stack & REST APIs',
      organization: 'React · Node · Express',
      year: '2026',
      kindLabel: 'STACK',
      period: 'Core Engineering Stack',
      location: 'Bangalore, India',
      description:
        'End-to-end web engineering pairing responsive React.js and Tailwind CSS interfaces with Node.js, Express.js REST APIs, authentication, WebSockets, MySQL, and MongoDB.',
      highlights: [
        `Frontend: ${skills.frontend.join(', ')}.`,
        `Backend & APIs: ${skills.backend.join(', ')}.`,
        `Databases: ${skills.databases.join(', ')}.`,
      ],
      skills: [...skills.frontend, ...skills.backend.slice(0, 4), ...skills.databases],
      verificationNote: 'Compiled directly from verified technical skills in portfolio configuration.',
      focusAreas: ['React & Tailwind', 'Node & Express', 'MySQL & MongoDB'],
    },
    {
      index: 7,
      id: 'python-automation',
      title: 'Python & CLI Tooling',
      organization: 'Automation & Scripting',
      year: '2025',
      kindLabel: 'TOOLING',
      period: 'Applied Engineering',
      location: 'Python · Cloud Tools',
      description:
        'Practical Python engineering across dynamic HTML scraping, personal finance CLI tooling, and automated directory organization with resilient exception handling.',
      highlights: [
        'Automated Web Scraper & Price Monitor using custom regular expressions and anti-scraping exception handling.',
        'Automated Personal Finance & Expense Tracker CLI for categorized spending summaries.',
        'Automated File Cleaner & Cloud Backup Utility organizing files by extension, size, and date.',
      ],
      skills: ['Python', 'C++', 'Regular Expressions', 'CLI Tools', ...skills.tools.slice(0, 4)],
      verificationNote: 'Verified Python utility builds from Vipul Adlak’s engineering profile.',
      focusAreas: ['Python Scripting', 'Regex Parsing', 'CLI Utilities'],
    },
    {
      index: 8,
      id: 'class-12-pcm',
      title: 'Class 12 · PCM',
      organization: 'RDPS, Betul',
      year: '2022',
      kindLabel: 'FOUNDATION',
      period: class12?.period ?? '2021 – 2022',
      location: class12?.location ?? 'Betul, India',
      description:
        'Higher secondary education in Physics, Chemistry, and Mathematics at RDPS, Betul — establishing the analytical and quantitative base for Computer Science Engineering.',
      highlights: [
        `Completed ${class12?.degree ?? 'Class 12 (PCM)'} at ${class12?.institution ?? 'RDPS'}, ${class12?.location ?? 'Betul, India'}.`,
        'Built strong mathematical reasoning and structured problem-solving foundations.',
      ],
      skills: ['Mathematics', 'Physics', 'Analytical Reasoning'],
      verificationNote: 'RDPS, Betul, India (2021 – 2022).',
      focusAreas: ['Mathematics', 'Physics', 'Quantitative Base'],
    },
  ];
}
