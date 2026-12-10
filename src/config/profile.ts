import type { ProfileConfig } from '@/types/portfolio';

/**
 * Centralized, editable portfolio profile configuration.
 * All components read personal details, roles, availability, and resume data from here.
 */
export const profileConfig: ProfileConfig = {
  name: 'Vipul Adlak',
  firstName: 'Vipul',
  lastName: 'Adlak',
  headline: 'Vipul',
  headlineAccent: 'Adlak',
  summary:
    'B.Tech Computer Science graduate building full-stack web applications, REST APIs, and responsive React.js interfaces with a focus on clean architecture and reliable backend systems.',
  roles: [
    'Software Developer',
    'Full-Stack Developer',
    'Backend & API Engineer',
    'React.js Developer',
    'Problem Solver',
  ],
  location: 'Bangalore, India',
  degree: 'B.Tech in Computer Science Engineering',
  graduationYear: '2026',
  email: 'vipuladlak10@gmail.com',
  phone: '',
  socials: [
    {
      label: 'GitHub',
      href: 'https://github.com/vipuladlak-rgb',
      handle: '@vipuladlak-rgb',
      kind: 'github',
    },
    {
      label: 'LinkedIn',
      href: 'https://linkedin.com/in/vipul-adlak-b82b2a255',
      handle: 'vipul-adlak',
      kind: 'linkedin',
    },
    {
      label: 'Email',
      href: 'mailto:vipuladlak10@gmail.com',
      handle: 'vipuladlak10@gmail.com',
      kind: 'email',
    },
  ],
  availability: {
    status: 'Open to Software & Full-Stack Roles',
    isAvailable: true,
    currentFocus: 'Full-Stack Web Apps & Backend APIs',
    currentProject: 'Interactive Developer Portfolio',
    location: 'Bangalore, India',
  },
  education: [
    {
      institution: 'IPS Academy - Institute of Engineering and Science',
      degree: 'B.Tech in Computer Science Engineering',
      location: 'Indore, India',
      period: '2026',
    },
    {
      institution: 'RDPS',
      degree: 'Class 12 (PCM)',
      location: 'Betul, India',
      period: '2021 – 2022',
    },
  ],
  experience: [
    {
      role: 'Software Development Intern',
      company: 'KodNest Technologies',
      period: 'Jan 2026 – Mar 2026',
      highlights: [
        'Gained practical skills in Java, MySQL, frontend technologies, and manual testing.',
        'Contributed to real-world projects while learning directly from industry professionals.',
      ],
    },
    {
      role: 'Intern',
      company: 'Impetus Technologies',
      period: 'May 2025 – July 2025',
      highlights: [
        'Developed frontend components for a Canteen Management System using React.js.',
        'Integrated the frontend with a MySQL database for efficient data handling.',
        'Improved system usability and reduced manual processing effort.',
        'Participated in code reviews and followed scalable development practices using Git.',
      ],
    },
  ],
  projects: [
    {
      id: 'web-scraper-price-monitor',
      title: 'Automated Web Scraper & Price Monitor',
      stack: ['Python', 'Regular Expressions', 'Exception Handling'],
      highlights: [
        'Developed custom regular expressions to parse dynamic HTML elements and extract required data from frequently changing web sources.',
        'Implemented robust exception handling to overcome anti-scraping measures and ensure reliable data extraction.',
      ],
    },
    {
      id: 'finance-expense-tracker-cli',
      title: 'Automated Personal Finance & Expense Tracker CLI',
      stack: ['Python', 'CLI'],
      highlights: [
        'Built a command-line application to add, update, delete, and view financial transactions, including income and expenses.',
        'Categorised expenses (food, transportation, shopping, entertainment, bills, and others) to help users understand spending patterns and reduce unnecessary costs.',
      ],
    },
    {
      id: 'file-cleaner-cloud-backup',
      title: 'Automated File Cleaner & Cloud Backup Utility',
      stack: ['Python'],
      highlights: [
        'Developed a utility to organise files, clean unnecessary data, and create automated backups.',
        'Scans selected directories and intelligently identifies files by type, extension, size, and modification date.',
      ],
    },
  ],
  certifications: [
    'Introduction to Generative AI – Google Cloud Skill Boost',
    'Decode Java + DSA – PW Skills',
    'NCC Cadet (A Certificate)',
  ],
  skills: {
    languages: ['Python', 'C++', 'JavaScript', 'HTML', 'CSS'],
    aiMl: ['Generative AI fundamentals (Google Cloud Skill Boost)'],
    backend: ['Node.js', 'Express.js', 'REST APIs', 'CRUD Operations', 'Authentication', 'WebSockets'],
    frontend: ['React.js', 'Tailwind CSS', 'Bootstrap'],
    databases: ['MongoDB', 'MySQL'],
    tools: ['Git', 'GitHub', 'Render', 'Vercel', 'Cloudinary', 'VS Code'],
  },
  about: {
    eyebrow: '01 · PROFILE & ENGINEERING APPROACH',
    title: 'Curious by default. Structured in execution.',
    subtitle:
      'A closer look at my engineering background, current areas of exploration, and the kind of software I enjoy building.',
    avatarUrl: null,
    bioParagraphs: [
      'I am Vipul Adlak, a B.Tech Computer Science Engineering graduate from IPS Academy – Institute of Engineering and Science in Indore, India. My foundation spans full-stack web development with React.js, Node.js, and Express.js alongside backend scripting and automation in Python.',
      'Through internships at Impetus Technologies and KodNest Technologies, I have worked on real-world frontend components, MySQL database integration, manual testing workflows, and collaborative Git code reviews. I enjoy turning practical problem statements into dependable, well-structured software.',
    ],
    details: [
      {
        id: 'education',
        label: 'Education',
        value: 'B.Tech in Computer Science Engineering',
        meta: 'Class of 2026',
        detail:
          'IPS Academy – Institute of Engineering and Science, Indore, India. Previously completed Class 12 (PCM) at RDPS, Betul, India (2021 – 2022).',
        icon: 'graduation',
      },
      {
        id: 'location',
        label: 'Base Location',
        value: 'Bangalore, India',
        meta: 'IST (UTC+5:30)',
        detail:
          'Open to on-site, hybrid, and remote software development and full-stack engineering opportunities.',
        icon: 'map-pin',
      },
      {
        id: 'direction',
        label: 'Current Direction',
        value: 'Software & Backend Engineering',
        meta: 'Full-Stack + APIs',
        detail:
          'Focusing on scalable REST APIs, clean React.js component architecture, relational/NoSQL data modeling, and practical Python automation.',
        icon: 'compass',
      },
      {
        id: 'practice',
        label: 'Practical Exposure',
        value: '2 Engineering Internships',
        meta: '2025 – 2026',
        detail:
          'Built React.js + MySQL Canteen Management features at Impetus Technologies (May–Jul 2025) and trained on Java, MySQL, frontend, and testing at KodNest Technologies (Jan–Mar 2026).',
        icon: 'layers',
      },
    ],
    exploring: [
      {
        id: 'fullstack-systems',
        topic: 'Full-Stack Web Systems',
        status: 'experimenting',
        description:
          'Connecting modular React.js interfaces with Node.js and Express.js backends, real-time WebSockets, and structured REST APIs.',
        technologies: ['React.js', 'Node.js', 'Express.js', 'WebSockets'],
        icon: 'code',
      },
      {
        id: 'backend-databases',
        topic: 'Backend & Database Architecture',
        status: 'learning',
        description:
          'Designing clean CRUD endpoints, authentication flows, and reliable schema relationships across relational and document stores.',
        technologies: ['REST APIs', 'Authentication', 'MySQL', 'MongoDB'],
        icon: 'database',
      },
      {
        id: 'genai-apps',
        topic: 'Generative AI Applications',
        status: 'learning',
        description:
          'Building on Generative AI fundamentals from Google Cloud Skill Boost to explore how LLM workflows integrate into practical apps.',
        technologies: ['Generative AI', 'Python', 'APIs'],
        icon: 'sparkles',
      },
      {
        id: 'ui-interaction',
        topic: 'UI/UX & Interaction Design',
        status: 'experimenting',
        description:
          'Crafting responsive layouts, accessible controls, and intentional motion systems using Tailwind CSS and Framer Motion.',
        technologies: ['Tailwind CSS', 'React.js', 'CSS'],
        icon: 'layout',
      },
      {
        id: 'automation-cli',
        topic: 'Python Automation & CLI Tooling',
        status: 'experimenting',
        description:
          'Writing resilient parsing scripts, file organization utilities, and terminal-first tools with clean exception handling.',
        technologies: ['Python', 'Regular Expressions', 'CLI'],
        relatedProject: 'Automated Web Scraper & Price Monitor',
        icon: 'terminal',
      },
      {
        id: 'dsa-engineering',
        topic: 'Data Structures & Algorithms',
        status: 'exploring',
        description:
          'Strengthening core algorithmic thinking and problem-solving discipline using C++, Java, and Python.',
        technologies: ['C++', 'Java', 'Python'],
        icon: 'cpu',
      },
    ],
    philosophy: [
      {
        id: 'understand',
        index: '01',
        statement: 'Build to understand.',
        context:
          'Reading docs is the start; writing the parser, API route, or state flow from scratch is where clarity happens.',
      },
      {
        id: 'maintainable',
        index: '02',
        statement: 'Write code for the next reader.',
        context:
          'Clear naming, predictable folder structure, and honest error handling outlast clever one-liners.',
      },
      {
        id: 'intention',
        index: '03',
        statement: 'Design with intention.',
        context:
          'Every animation, spacing choice, and interaction should serve usability and reduce cognitive friction.',
      },
      {
        id: 'problem',
        index: '04',
        statement: 'Solve the actual bottleneck.',
        context:
          'Whether automating file cleanup or integrating a database, focus on measurable reliability before adding complexity.',
      },
      {
        id: 'iterate',
        index: '05',
        statement: 'Keep iterating.',
        context:
          'Review, test edge cases, refine the architecture, and treat every project as a chance to raise engineering standards.',
      },
    ],
    snapshot: {
      role: 'Computer Science Engineering Graduate',
      education: 'B.Tech in Computer Science Engineering',
      institution: 'IPS Academy - IES',
      graduation: '2026',
      location: 'Bangalore, India',
      interests: [
        'Software Development',
        'Backend Engineering',
        'Full-Stack Web Apps',
        'Python Automation',
      ],
    },
    buildingInterests: [
      {
        id: 'fullstack-products',
        category: 'Full-Stack Web Applications',
        summary: 'End-to-end web products pairing clean UI components with reliable database-backed APIs.',
        whyItInterestsMe:
          'Seeing data flow seamlessly from a MySQL or MongoDB store through an Express API into a responsive React interface makes engineering tangible.',
        problemsToSolve:
          'Replacing manual spreadsheets and fragmented workflows with fast, maintainable web tools.',
        technologies: ['React.js', 'Node.js', 'Express.js', 'MySQL', 'MongoDB'],
        relatedWork: 'Canteen Management System (Impetus Technologies Intern)',
        icon: 'layers',
      },
      {
        id: 'backend-apis',
        category: 'Backend Services & APIs',
        summary: 'Structured REST services, authentication pipelines, and real-time communication layers.',
        whyItInterestsMe:
          'Good backend engineering is invisible when it works—predictable contracts, validation, and resilience under edge cases.',
        problemsToSolve:
          'Ensuring secure user access, consistent data integrity, and responsive real-time updates.',
        technologies: ['Node.js', 'Express.js', 'REST APIs', 'WebSockets', 'Authentication'],
        icon: 'server',
      },
      {
        id: 'automation-utilities',
        category: 'Automation & Data Utilities',
        summary: 'Focused scripts and utilities that eliminate repetitive manual tasks.',
        whyItInterestsMe:
          'A small, well-crafted Python utility can save hours of tedious work when built with solid exception handling.',
        problemsToSolve:
          'Monitoring changing web data, organizing cluttered directories, and automating backup routines.',
        technologies: ['Python', 'Regular Expressions', 'Exception Handling'],
        relatedWork: 'Automated Web Scraper & Price Monitor / File Cleaner Utility',
        icon: 'workflow',
      },
      {
        id: 'developer-cli',
        category: 'Developer & CLI Tools',
        summary: 'Keyboard-friendly command-line software built for clarity and speed.',
        whyItInterestsMe:
          'CLI tools strip away visual noise and force you to design crisp data models, clear feedback, and fast workflows.',
        problemsToSolve:
          'Tracking structured records like personal transactions and categorized expenses without heavy overhead.',
        technologies: ['Python', 'CLI', 'Git'],
        relatedWork: 'Automated Personal Finance & Expense Tracker CLI',
        icon: 'terminal',
      },
      {
        id: 'ai-integrated',
        category: 'AI-Assisted Software',
        summary: 'Applications that combine deterministic software logic with Generative AI capabilities.',
        whyItInterestsMe:
          'Exploring how Generative AI fundamentals can augment developer workflows, summarization, and structured user assistance.',
        problemsToSolve:
          'Helping users extract signal from unstructured data while keeping application behavior predictable.',
        technologies: ['Python', 'REST APIs', 'Generative AI Fundamentals'],
        icon: 'sparkles',
      },
      {
        id: 'interactive-ui',
        category: 'Interactive Interfaces',
        summary: 'Thoughtful frontend experiences with tactile feedback, accessible navigation, and clear hierarchy.',
        whyItInterestsMe:
          'Strong engineering deserves a clear interface—motion and typography can make complex systems approachable.',
        problemsToSolve:
          'Making technical tools feel responsive and intuitive across desktop and mobile devices.',
        technologies: ['React.js', 'TypeScript', 'Tailwind CSS'],
        icon: 'layout',
      },
    ],
  },
};
