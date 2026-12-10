import type { ProjectFilterCategory, ProjectItem } from '@/types/projects';

export const PROJECT_FILTER_CATEGORIES: ProjectFilterCategory[] = [
  'All Projects',
  'AI & Machine Learning',
  'Full-Stack Development',
  'Mobile Applications',
  'Data Analytics',
  'Product Concepts',
];

/**
 * Centralized, editable project showcase & case-study configuration.
 * All repository/demo URLs remain null until verified links are provided.
 */
export const projectsConfig: ProjectItem[] = [
  {
    id: 'resumetric',
    number: '01',
    title: 'Resumetric',
    category: 'AI / Full-Stack Development / Career Technology',
    filterCategories: ['AI & Machine Learning', 'Full-Stack Development'],
    shortDescription:
      'An AI-powered resume analysis and career optimization platform combining document intelligence, semantic job-description matching, and personalized feedback.',
    fullDescription:
      'Resumetric is designed to help candidates understand how effectively their resumes align with target job requirements. It brings together structured resume parsing, OCR support for scanned documents, semantic skill-gap evaluation, and interactive feedback loops.',
    features: [
      'AI-powered ATS compatibility analysis',
      'Resume parsing and OCR for scanned documents',
      'Job description and keyword matching',
      'Skill-gap identification and personalized improvement suggestions',
      'Before-and-after resume comparison',
      'Resume analytics and improvement history',
    ],
    proposedFeatures: [
      'Industry benchmarking across role families',
      'AI-powered mock interview functionality',
    ],
    technologies: [
      'FastAPI',
      'React Native & Expo Web',
      'TypeScript',
      'Groq Llama 3.3',
      'PostgreSQL',
      'Docker',
    ],
    engineeringConcepts: [
      'Natural Language Processing',
      'Document Intelligence & OCR',
      'Schema-Validated LLM Outputs',
      'Cross-Platform UI (Web/iOS/Android)',
      'Unified Multi-Stage Docker Deploy',
    ],
    status: 'Completed',
    statusNote:
      'Production-ready cross-platform full-stack application (22+ screens, 45+ FastAPI endpoints, 14 relational DB tables, unified Docker deployment).',
    problemStatement:
      'Candidates frequently receive generic or opaque rejections from Applicant Tracking Systems without understanding which skills, phrasing, or structural gaps caused a mismatch with a role.',
    motivation:
      'Build a transparent evaluation workspace that explains alignment gaps clearly and helps applicants iterate intentionally rather than guessing keyword density.',
    solution:
      'Pair a React client interface with a FastAPI Python backend that extracts text via native parsers or OCR, retrieves relevant role context with RAG, and produces structured, actionable feedback stored in SQLite.',
    architecture: [
      {
        id: 'react-ui',
        label: 'React Client',
        layer: 'Client',
        role: 'Handles resume upload, job-description input, side-by-side comparison, and analytics history views.',
        technologies: ['React', 'TypeScript'],
        connections: ['fastapi-gateway'],
      },
      {
        id: 'fastapi-gateway',
        label: 'FastAPI Service',
        layer: 'API / Logic',
        role: 'Orchestrates document ingestion, validation, async analysis pipelines, and REST endpoints.',
        technologies: ['FastAPI', 'Python'],
        connections: ['doc-ocr', 'rag-engine', 'sqlite-store'],
      },
      {
        id: 'doc-ocr',
        label: 'Parser & OCR',
        layer: 'Intelligence',
        role: 'Normalizes PDF/DOCX text and falls back to OCR extraction for scanned resumes.',
        technologies: ['Python', 'OCR'],
        connections: ['rag-engine'],
      },
      {
        id: 'rag-engine',
        label: 'LLM & RAG Matcher',
        layer: 'Intelligence',
        role: 'Performs semantic alignment between extracted resume sections and job requirements.',
        technologies: ['LLMs', 'RAG'],
        connections: ['sqlite-store'],
      },
      {
        id: 'sqlite-store',
        label: 'SQLite Persistence',
        layer: 'Data / External',
        role: 'Stores parsed resume revisions, evaluation snapshots, and before/after improvement history.',
        technologies: ['SQLite'],
        connections: [],
      },
    ],
    dataFlow: [
      {
        step: '01',
        title: 'Document Ingestion',
        detail: 'User uploads a PDF/image resume and target job description via the React client.',
      },
      {
        step: '02',
        title: 'Text & OCR Extraction',
        detail: 'FastAPI normalizes structured text or invokes OCR for scanned document layouts.',
      },
      {
        step: '03',
        title: 'Semantic Alignment',
        detail: 'RAG + LLM pipeline compares resume competencies against job criteria to surface skill gaps.',
      },
      {
        step: '04',
        title: 'Revision Tracking',
        detail: 'Structured feedback and version deltas are persisted in SQLite for before/after comparison.',
      },
    ],
    engineeringDecisions: [
      'Separate document extraction (parser/OCR) from semantic scoring so different LLM providers or local models can be swapped cleanly.',
      'Use SQLite for lightweight local-first persistence of resume versions and evaluation history.',
      'Keep scoring criteria explainable by returning section-level evidence alongside improvement suggestions.',
    ],
    challenges: [
      'Handling multi-column resume layouts and scanned PDFs without losing section hierarchy.',
      'Preventing hallucinated skill claims when generating improvement recommendations.',
      'Balancing semantic similarity with explicit ATS keyword matching.',
    ],
    screenshots: [
      {
        id: 'resumetric-overview',
        title: 'ATS Alignment & Skill-Gap Schematic',
        caption: 'Cross-platform AI workspace with live ATS scoring, ghost-text editor, and interview prep.',
        previewKind: 'resumetric',
      },
    ],
    appShowcase: {
      tagline: 'AI-Powered Resume Intelligence, Interview Prep & Career Community Platform',
      platformBadge: 'Web · iOS · Android (Expo 54 / FastAPI)',
      metrics: [
        { value: '22+', label: 'Cross-Platform Screens', sublabel: 'Web, iOS & Android' },
        { value: '45+', label: 'FastAPI REST Endpoints', sublabel: 'Auth, AI, Social, Jobs' },
        { value: '14', label: 'Relational DB Tables', sublabel: 'PostgreSQL / SQLite' },
        { value: '1', label: 'Unified Docker Deploy', sublabel: 'Single-URL Full Stack' },
      ],
      pillars: [
        {
          title: 'AI Resume Analysis & ATS Scoring',
          points: [
            'Multi-format parsing for text PDFs, DOCX, and scanned PDFs/images with OCR layout fallback.',
            'Structured LLM scoring (Llama 3.3 70B via Groq) validated against strict Pydantic v2 schemas.',
            'Keyword gap analysis, industry benchmarking, version comparison, and downloadable PDF reports.',
          ],
        },
        {
          title: 'Live Resume Editor & Builder',
          points: [
            'Real-time editor with live ATS score shift explanations as the candidate edits.',
            'AI ghost-text autocomplete and inline bullet-point phrasing upgrades.',
            'Multi-step Resume Builder with LinkedIn import, ReportLab PDF export, and Cover Letter generator.',
          ],
        },
        {
          title: 'AI Interview Preparation Suite',
          points: [
            'Role- and resume-specific interview question generation tailored to detected weaknesses.',
            'Interactive Text Mock Interview with automated scoring, strengths, and model answers.',
            'Voice Interview mode with audio transcription + evaluation, plus a floating AI Site Assistant.',
          ],
        },
        {
          title: 'Career Community & Gamification',
          points: [
            'Social feed for real company interview questions, role tags, difficulty filters, and polls.',
            'Nested comments, post reactions, 24-hour Stories, Direct Messages, and Follow graph.',
            'Reputation points, daily login streaks, public Leaderboard, and scheduled email reminders.',
          ],
        },
      ],
      specialSection: {
        tabLabel: 'API & Data Model',
        title: 'Data Model & FastAPI Surface (14 Tables · 45+ Endpoints)',
        subtitle:
          'Packaged via multi-stage Docker build (Node 20 Expo Web + Python 3.11 FastAPI) for zero-CORS single-URL deployment.',
        items: [
          {
            label: 'Identity & Profile',
            badge: 'users, points_history',
            detail: '/register, /login-check, /auth/linkedin/*, /profile/{id}, /user/settings',
          },
          {
            label: 'Resume Engine',
            badge: 'analyses, builder_resumes, resume_history',
            detail: '/validate-upload, /analyze, /live-edit, /ghost-text, /resume/build, /resume-compare',
          },
          {
            label: 'Career & Interview',
            badge: 'Stateless AI + context',
            detail: '/interview-prep, /mock-interview, /voice-interview, /jobs/match, /cover-letter/generate',
          },
          {
            label: 'Social Community',
            badge: '9 relational tables',
            detail: 'posts, comments, reactions, follows, stories, story_views, notifications, direct_messages -> /posts, /stories, /messages, /leaderboard',
          },
        ],
      },
      screens: {
        countLabel: '22 Screens',
        list: [
          'Auth',
          'Onboarding',
          'Home',
          'Analyzing',
          'Analysis Dashboard',
          'Keywords',
          'Suggestions',
          'Live Editor',
          'Resume Builder',
          'Resume Preview',
          'Version History',
          'History',
          'Job Match',
          'Cover Letter',
          'Interview Prep',
          'Mock Interview',
          'Voice Interview',
          'Interview Mode',
          'AI Assistant',
          'Community',
          'Leaderboard',
          'Profile & Settings',
        ],
      },
      note: 'Built as a Solo Full-Stack & AI Engineer using React Native 0.81, Expo 54, FastAPI, Groq Llama 3.3 70B, PostgreSQL (Supabase), SQLAlchemy + Alembic, Cloudflare R2, Sentry, and PostHog.',
    },
    githubUrl: 'https://github.com/umamaheshwaripvbhat/Resumetric',
    liveDemoUrl: null,
    featured: true,
    previewKind: 'resumetric',
    relatedIds: ['wellbeing-analytics', 'vihaara'],
  },
  {
    id: 'medfind',
    number: '02',
    title: 'MedFind',
    category: 'Mobile Development / Healthcare Technology',
    filterCategories: ['Mobile Applications'],
    shortDescription:
      'A cross-platform healthcare discovery mobile application helping users locate medicines, nearby pharmacies, and healthcare facilities with multilingual support.',
    fullDescription:
      'MedFind focuses on accessible, privacy-conscious medicine and pharmacy discovery. Built for cross-platform mobile devices, it combines open geospatial data from OpenStreetMap and the Overpass API with local persistence and multilingual accessibility.',
    features: [
      'Medicine discovery and search workflow',
      'Nearby pharmacy and healthcare facility discovery',
      'Interactive map integration via OpenStreetMap',
      'Live geospatial querying via Overpass API',
      'English, Kannada, and Hindi language support',
      'Local data persistence with AsyncStorage',
      'Privacy-conscious design minimizing unnecessary tracking',
    ],
    technologies: [
      'React Native',
      'Expo SDK 58',
      'OpenStreetMap',
      'Overpass API',
      'AsyncStorage',
      'SHA-256 Audit Logs',
    ],
    engineeringConcepts: [
      'Formulation Equivalence Matching',
      '4-Tier Stock Freshness Transparency',
      'Coarse GPS Privacy & 24h Cache',
      'RBAC Pharmacist Portal & SHA-256 Audit',
      'Multilingual i18n (EN · KN · HI)',
    ],
    status: 'In Progress',
    statusNote:
      'Cross-platform mobile application (~85% previously reported milestone, 131 passing automated tests reported); verify against latest repository prior to final release.',
    problemStatement:
      'Finding nearby pharmacies and navigating medicine availability quickly—especially across regional languages—can be difficult during urgent situations.',
    motivation:
      'Design a lightweight, accessible mobile tool that works with open mapping data and respects user privacy by keeping preferences and recent searches on-device.',
    solution:
      'Use React Native with Expo for cross-platform delivery, query nearby pharmacy nodes via OpenStreetMap Overpass API, render interactive map markers, and persist language/saved items locally in AsyncStorage.',
    architecture: [
      {
        id: 'rn-app',
        label: 'React Native + Expo UI',
        layer: 'Client',
        role: 'Provides medicine search, interactive map view, and English/Kannada/Hindi language switching.',
        technologies: ['React Native', 'Expo'],
        connections: ['i18n-layer', 'overpass-client', 'async-storage'],
      },
      {
        id: 'i18n-layer',
        label: 'Localization Layer',
        layer: 'API / Logic',
        role: 'Translates interface labels and search guidance across English, Kannada, and Hindi.',
        technologies: ['i18n'],
        connections: [],
      },
      {
        id: 'overpass-client',
        label: 'Geospatial Query Client',
        layer: 'API / Logic',
        role: 'Constructs bounding-box Overpass QL queries for nearby pharmacies and clinics.',
        technologies: ['Overpass API'],
        connections: ['osm-data'],
      },
      {
        id: 'osm-data',
        label: 'OpenStreetMap & Overpass',
        layer: 'Data / External',
        role: 'Supplies open map tiles and point-of-interest coordinates for healthcare facilities.',
        technologies: ['OpenStreetMap', 'Overpass API'],
        connections: [],
      },
      {
        id: 'async-storage',
        label: 'AsyncStorage',
        layer: 'Data / External',
        role: 'Persists selected language, saved locations, and offline-friendly preferences locally.',
        technologies: ['AsyncStorage'],
        connections: [],
      },
    ],
    dataFlow: [
      {
        step: '01',
        title: 'Location & Language Context',
        detail: 'App loads persisted locale (EN/KN/HI) from AsyncStorage and requests device coordinates.',
      },
      {
        step: '02',
        title: 'Overpass Geospatial Query',
        detail: 'Client queries nearby amenity=pharmacy and healthcare nodes within the active radius.',
      },
      {
        step: '03',
        title: 'Map & List Rendering',
        detail: 'Results render on OpenStreetMap tiles alongside distance-sorted facility cards.',
      },
    ],
    engineeringDecisions: [
      'Choose OpenStreetMap + Overpass API to avoid proprietary map lock-in and keep geospatial data open.',
      'Store user preferences and recent lookups in AsyncStorage rather than requiring account creation.',
      'Prioritize English, Kannada, and Hindi localization as a core architectural layer rather than an afterthought.',
    ],
    challenges: [
      'Normalizing inconsistent Overpass API tag metadata (opening hours, phone numbers) across regions.',
      'Keeping map interactions responsive on mid-range mobile devices.',
      'Designing concise multilingual UI copy that fits cleanly across three scripts.',
    ],
    screenshots: [
      {
        id: 'medfind-map',
        title: 'Geospatial Pharmacy Discovery View',
        caption: 'Mobile medicine search, OpenStreetMap pharmacy pins, and 4-tier freshness indicators.',
        previewKind: 'medfind',
      },
    ],
    appShowcase: {
      tagline: 'Find the medicine you need, when you need it.',
      platformBadge: 'React Native · Expo SDK 58 · Mobile App',
      metrics: [
        { value: '18', label: 'Mobile UI Screens', sublabel: 'Cohesive healthcare system' },
        { value: '3', label: 'Languages Supported', sublabel: 'English · ಕನ್ನಡ · हिन्दी' },
        { value: '4-Tier', label: 'Stock Freshness', sublabel: 'Recent → Unreported' },
        { value: '131', label: 'Reported Auto Tests', sublabel: '~85% reported milestone' },
      ],
      pillars: [
        {
          title: 'Medicine Discovery & Formulation Matching',
          points: [
            'Prescribed medicine lookup normalizing brand or generic text into active salt, dosage strength, and administration form.',
            'Highlights exact chemical formulation matches across nearby pharmacies clearly.',
          ],
        },
        {
          title: 'OpenStreetMap & Overpass Spatial Discovery',
          points: [
            'Queries nearby pharmacies, clinics, and hospitals using privacy-preserving coarse GPS coordinates.',
            'Cache-first resolution with a 24-hour AsyncStorage facility snapshot for offline/API failover.',
          ],
        },
        {
          title: '4-Tier Stock Freshness Transparency',
          points: [
            'RECENT (≤ 30 mins), AGING (31–120 mins), STALE (> 120 mins), and UNREPORTED (no log).',
            'Explicitly communicates timestamp recency of the last pharmacist update rather than guaranteeing physical shelf stock.',
          ],
        },
        {
          title: 'Authorised Pharmacist RBAC & Privacy Safeguards',
          points: [
            'Separates 9-step patient discovery flow from 7-step role-authenticated pharmacist inventory updates.',
            'Every stock update records an immutable SHA-256 audit hash H(actorID + medID + status + ts) alongside user-controlled cache purge.',
          ],
        },
      ],
      specialSection: {
        tabLabel: 'Freshness & Security',
        title: 'Update Recency Tiers & Privacy-by-Design Safeguards',
        subtitle:
          'Presented as software engineering design considerations without claiming clinical certification or unverified pharmacy partnerships.',
        items: [
          {
            label: 'RECENT (Δt ≤ 30 mins)',
            badge: 'Tier 1',
            detail: 'High confidence that the recorded pharmacist update reflects current shelf conditions.',
          },
          {
            label: 'AGING (31–120 mins)',
            badge: 'Tier 2',
            detail: 'Moderate recency; calling the pharmacy ahead is advisable for high-demand medicines.',
          },
          {
            label: 'STALE (> 120 mins) & UNREPORTED',
            badge: 'Tiers 3–4',
            detail: 'Historical or unlogged status; verify by phone before travelling.',
          },
          {
            label: 'Coarse GPS + 24h AsyncStorage Failover',
            badge: 'Privacy & Resilience',
            detail: 'Rounded lat/lng grid avoids exposing exact home coordinates; 24-hour local cache prevents blank screens during Overpass outages.',
          },
        ],
      },
      screens: {
        countLabel: '18 Screens',
        list: [
          'Splash & Branding',
          'Language Selection (EN/KN/HI)',
          'User Onboarding',
          'Login & Registration',
          'Home Dashboard',
          'Medicine Search',
          'Search Results',
          'Medicine Details',
          'Formulation Matching',
          'Nearby Pharmacy Map',
          'Pharmacy List View',
          'Pharmacy Details',
          'Freshness Indicators Guide',
          'Personal Med Tracking',
          'Pharmacist Portal Login (RBAC)',
          'Pharmacist Inventory Logs',
          'Stock Update & SHA-256 Audit',
          'Profile & Privacy Settings',
        ],
      },
      note: 'Progress figures (~85% reported completion and 131 passing automated tests) reflect previously documented milestones and are presented transparently as portfolio engineering artifacts.',
    },
    githubUrl: null,
    liveDemoUrl: null,
    featured: false,
    previewKind: 'medfind',
    relatedIds: ['vihaara', 'mealmatrix'],
  },
  {
    id: 'vihaara',
    number: '03',
    title: 'VIHAARA',
    category: 'Travel Technology / Location Intelligence',
    filterCategories: ['Product Concepts', 'Full-Stack Development'],
    shortDescription:
      'A location-aware travel and activity discovery platform concept that recommends nearby experiences based on available time, preferences, and transit options.',
    fullDescription:
      'VIHAARA explores time-constrained urban discovery: instead of browsing endless lists of attractions, users enter their current location, how much free time they have, and their interests to receive realistic nearby recommendations.',
    features: [
      'Concept architecture for time-constrained activity discovery',
      'User preference and location context modeling',
    ],
    proposedFeatures: [
      'Location-based place discovery within realistic travel radii (Proposed)',
      'Time-budget filtering accounting for round-trip transit duration (Proposed)',
      'Preference-based activity suggestions (Proposed)',
      'Nearby metro and bus transit information (Proposed)',
      'Potential ride-hailing integration with Ola, Uber, and Rapido (Proposed)',
    ],
    technologies: [
      'Flutter / React Native (Proposed)',
      'Node.js & Express',
      'Firestore / MongoDB',
      'Google Maps & Distance Matrix',
      'Ola / Uber / Rapido Deep Links',
    ],
    engineeringConcepts: [
      'Deterministic Temporal Pruning',
      'Round-Trip Feasibility Validation',
      'Triangular 2-Stop Loop Sequencing',
      'Geospatial Intelligence',
      'Context & Mood Personalisation',
    ],
    status: 'Concept',
    statusNote:
      'Engineered conceptual mobile product & architecture case study (15-screen design system, 7-step temporal pruning gate, 7-phase roadmap).',
    problemStatement:
      'Travelers and city residents with a 1–3 hour window often struggle to figure out what is genuinely reachable and worthwhile without manually cross-checking maps, transit, and closing times.',
    motivation:
      'Simplify spontaneous local exploration by making available time—not just raw distance—the primary constraint.',
    solution:
      'Combine user location and available time budget with transit-aware travel estimates to rank nearby places and surface practical metro, bus, or ride-hailing options.',
    architecture: [
      {
        id: 'vihaara-client',
        label: 'Discovery Interface',
        layer: 'Client',
        role: 'Captures current location, time window, and mood/activity preferences.',
        technologies: ['Location Services'],
        connections: ['time-budget-engine'],
      },
      {
        id: 'time-budget-engine',
        label: 'Time-Budget Ranker',
        layer: 'Intelligence',
        role: 'Filters candidate places by travel time + estimated visit duration against available minutes.',
        technologies: ['Recommendation Logic'],
        connections: ['mapping-transit', 'mobility-adapters'],
      },
      {
        id: 'mapping-transit',
        label: 'Mapping & Transit Layer',
        layer: 'Data / External',
        role: 'Resolves nearby metro stations, bus stops, and travel-time matrices.',
        technologies: ['Mapping APIs', 'Transit Data'],
        connections: [],
      },
      {
        id: 'mobility-adapters',
        label: 'Ride-Hailing Adapters (Proposed)',
        layer: 'Data / External',
        role: 'Planned deep-link or fare-estimate integration with Ola, Uber, and Rapido.',
        technologies: ['Ola / Uber / Rapido (Proposed)'],
        connections: [],
      },
    ],
    dataFlow: [
      {
        step: '01',
        title: 'Constraint Input',
        detail: 'User provides current location, available time (e.g., 90 mins), and activity preferences.',
      },
      {
        step: '02',
        title: 'Reachability Filtering',
        detail: 'Mapping & transit layer estimates travel time to candidate nearby venues.',
      },
      {
        step: '03',
        title: 'Ranked Itinerary',
        detail: 'System outputs feasible experiences paired with transit or proposed ride options.',
      },
    ],
    engineeringDecisions: [
      'Model recommendations around net visitable time (available window minus round-trip transit) instead of straight-line distance.',
      'Design external transport integrations behind modular adapters so public transit and ride-hailing remain decoupled.',
    ],
    challenges: [
      'Accounting for real-time urban traffic variability in short time windows.',
      'Handling third-party ride-hailing API access limitations (mitigated via deep-link fallbacks).',
    ],
    screenshots: [
      {
        id: 'vihaara-radar',
        title: 'Time-Constrained Discovery Schematic',
        caption: 'Concept interface illustrating round-trip feasibility validation and 2-stop mini-itineraries.',
        previewKind: 'vihaara',
      },
    ],
    appShowcase: {
      tagline: 'Your time. Your interests. Your next experience.',
      platformBadge: 'Mobile Product & Architecture Case Study (Concept)',
      metrics: [
        { value: '15', label: 'Mobile UI Screens', sublabel: 'Conceptual design system' },
        { value: '10', label: 'Explore Categories', sublabel: 'Parks, Cafés, Malls & more' },
        { value: '12-Step', label: 'Exploration Loop', sublabel: 'Context → Filter → Execute' },
        { value: '7-Phase', label: 'Execution Roadmap', sublabel: 'UI → Routing → ML' },
      ],
      pillars: [
        {
          title: 'Time-First Feasibility Engine',
          points: [
            'Enforces T(outbound) + T(visit_duration) + T(return) ≤ T(available_time) before showing any candidate.',
            'Reserves explicit safety buffers (e.g., 10–15% of window) so users return before their next commitment.',
          ],
        },
        {
          title: 'Triangular 2-Stop Mini-Itineraries',
          points: [
            'Pairs complementary categories (e.g., Cultural Landmark + nearby Café) along a compact loop with zero backtracking.',
            'Adapts recommendations by mood (Calm, Social, Active), budget tier (Free, ₹, ₹₹), and 10 structured explore categories.',
          ],
        },
        {
          title: 'Multi-Mode Mobility & Deep Links',
          points: [
            'Compares Two-Wheeler/Auto, Metro + Walk, and Direct Walk travel durations.',
            'Plans URI deep-link handoff to Ola, Uber, and Rapido with pre-populated pickup/destination coordinates.',
          ],
        },
        {
          title: 'Live Countdown & 1–5 Heart Feedback',
          points: [
            'Includes live trip timer tracking remaining stay duration before return deadline.',
            '1–5 heart rating system and saved explorer log structured to evolve from rule-based MVP into adaptive ML dwell-time ranking.',
          ],
        },
      ],
      specialSection: {
        tabLabel: 'Feasibility Algorithm',
        title: 'Deterministic 7-Step Temporal Pruning Gate',
        subtitle:
          'Eliminates schedule-violating places mathematically in Step 5 before computing preference scores or assembling 2-stop combinations.',
        items: [
          {
            label: 'Core Feasibility Condition',
            badge: 'Hard Constraint',
            detail: 'T(outbound) + T(visit_duration) + T(return) ≤ T(available_time) with explicit safety margin.',
          },
          {
            label: 'Contextual Signal Mapping',
            badge: 'Personalisation',
            detail: 'Calm → Parks, Temples, Cafés · Social → Malls, Play Areas, Dining · Free/₹ → Filters out high-ticket venues.',
          },
          {
            label: 'Geospatial API & Battery Trade-Offs',
            badge: 'Mobile Engineering',
            detail: 'Bounds candidates via speed-adjusted radius before Distance Matrix calls and uses adaptive GPS polling during dwell periods.',
          },
          {
            label: 'Proposed 7-Phase Roadmap',
            badge: 'Execution Plan',
            detail: 'Phase 1 UI/UX → Phase 2 GPS/Maps → Phase 3 Places Filtering → Phase 4 Itinerary Engine → Phase 5 Transport Deep Links → Phase 6 Adaptive ML → Phase 7 Caching & Release.',
          },
        ],
        codeSnippet: {
          title: 'generateTimeAwareRecommendations() — Rule-Based Pruning Pseudocode',
          code: `FUNCTION generateTimeAwareRecommendations(origin, availableMins, budget, mood, categories, mode):
  maxRadiusKm <- estimateMaxReachableRadius(availableMins, mode)
  candidates  <- PlacesService.fetchNearby(origin, maxRadiusKm, categories)

  feasiblePlaces <- []
  FOR EACH place IN candidates:
    IF place.budgetTier > budget OR NOT matchesMood(place, mood):
      CONTINUE

    tOutbound <- RoutingService.getTravelMinutes(origin, place.coords, mode)
    tVisit    <- getSuggestedDwellMinutes(place.category)
    tReturn   <- RoutingService.getTravelMinutes(place.coords, origin, mode)
    tTotal    <- tOutbound + tVisit + tReturn

    IF tTotal <= availableMins:
      place.timeMargin <- availableMins - tTotal
      place.score      <- computePreferenceScore(place, mood, tOutbound, place.timeMargin)
      feasiblePlaces.append(place)

  rankedPlaces <- sortDescendingByScore(feasiblePlaces)
  itineraries  <- pairComplementaryStops(rankedPlaces, origin, availableMins, mode)
  RETURN { singleStops: rankedPlaces, miniItineraries: itineraries }`,
        },
      },
      screens: {
        countLabel: '15 Screens',
        list: [
          'Splash & Brand Identity',
          'Login & Registration',
          'Location Selection',
          'Available-Time Selection',
          'Mood, Budget & Interests',
          'Category Selection (10)',
          'Nearby Recommendations',
          'Interactive Time-Radius Map',
          'Individual Place Details',
          'Travel-Time & Distance',
          'Suggested Mini-Itinerary',
          'Transport Selection (Ola/Uber/Rapido)',
          'Navigation & Live Countdown Timer',
          '1–5 Heart Review & Rating',
          'Saved Places & Explorer Log',
        ],
      },
      note: 'VIHAARA is documented transparently as an engineered conceptual product & mobile system design rather than a shipped store release.',
    },
    githubUrl: null,
    liveDemoUrl: null,
    featured: false,
    previewKind: 'vihaara',
    relatedIds: ['medfind', 'mealmatrix'],
  },
  {
    id: 'wellbeing-analytics',
    number: '04',
    title: 'Student Mental Wellbeing Analytics',
    category: 'Data Science / Exploratory Data Analysis',
    filterCategories: ['Data Analytics', 'AI & Machine Learning'],
    shortDescription:
      'An exploratory data analytics study investigating relationships between academic workload, sleep patterns, lifestyle habits, and student stress levels across 1,100 survey records.',
    fullDescription:
      'Using the Kaggle "Student Stress Factors: A Comprehensive Analysis" dataset (1,100 records, 21 columns: 20 predictors across five conceptual domains and target variable stress_level), this project performs structured preprocessing, quality validation, and multi-stage exploratory analysis.',
    features: [
      'Dataset acquisition & schema profiling (1,100 records, 21 columns)',
      'Data quality checks including missing-value and duplicate analysis',
      'Univariate, bivariate, and multivariate exploratory data analysis',
      'Correlation analysis across five conceptual predictor domains',
      'Visualizations and evidence-based interpretation of stress_level patterns',
    ],
    technologies: ['Python 3.10+', 'pandas', 'NumPy', 'Matplotlib', 'seaborn', 'scikit-learn'],
    engineeringConcepts: [
      'Statistical Analysis',
      'Exploratory Data Analysis',
      'Data Preprocessing',
      'Target-Leakage Scrutiny',
      '5-Fold Cross-Validation',
    ],
    status: 'Completed',
    statusNote:
      'Exploratory data analysis and 5-fold Random Forest comparison completed on the 1,100-record Kaggle dataset (87.55% all 20 predictors vs. 87.91% without blood-pressure code).',
    problemStatement:
      'Student stress arises from interacting academic, psychological, physiological, environmental, and social factors that are difficult to interpret without systematic multi-factor analysis.',
    motivation:
      'Apply disciplined data cleaning and exploratory statistics to uncover clear, evidence-backed relationships in student survey data.',
    solution:
      'Execute a reproducible Python + Pandas pipeline covering quality checks, univariate distributions, bivariate comparisons against stress_level, and correlation heatmaps across all 20 predictors.',
    architecture: [
      {
        id: 'kaggle-source',
        label: 'Survey Dataset',
        layer: 'Data / External',
        role: '1,100 student records with 20 predictors across 5 domains and target stress_level.',
        technologies: ['Kaggle CSV'],
        connections: ['pandas-prep'],
      },
      {
        id: 'pandas-prep',
        label: 'Preprocessing & QA',
        layer: 'API / Logic',
        role: 'Validates data types, checks missing values and duplicates, and organizes predictor domains.',
        technologies: ['Python', 'Pandas'],
        connections: ['eda-engine'],
      },
      {
        id: 'eda-engine',
        label: 'Statistical & Correlation Analysis',
        layer: 'Intelligence',
        role: 'Runs univariate, bivariate, and multivariate correlation analysis against stress_level.',
        technologies: ['Python', 'Pandas'],
        connections: ['viz-output'],
      },
      {
        id: 'viz-output',
        label: 'Visualizations & Insights',
        layer: 'Client',
        role: 'Produces distribution plots, correlation matrices, and evidence-based factor summaries.',
        technologies: ['Data Visualization'],
        connections: [],
      },
    ],
    dataFlow: [
      {
        step: '01',
        title: 'Acquisition & Profiling',
        detail: 'Load 1,100 × 21 survey dataset and verify column types across five predictor domains.',
      },
      {
        step: '02',
        title: 'Quality Verification',
        detail: 'Inspect missingness, duplicate rows, and value ranges before statistical aggregation.',
      },
      {
        step: '03',
        title: 'Multi-Stage EDA',
        detail: 'Analyze univariate spreads, bivariate relationships with stress_level, and correlation clusters.',
      },
    ],
    engineeringDecisions: [
      'Group the 20 predictors into five conceptual domains before multivariate analysis to keep interpretations structured.',
      'Verify missing-value and duplicate integrity upfront before computing correlation matrices.',
    ],
    challenges: [
      'Separating correlated lifestyle factors (e.g., sleep quality vs. study load) without over-claiming causation from observational survey data.',
      'Presenting 20 predictor variables clearly without visual clutter.',
    ],
    screenshots: [
      {
        id: 'wellbeing-matrix',
        title: 'Predictor Domain & Correlation Overview',
        caption: 'Schematic representation of multi-domain stress_level exploratory analysis.',
        previewKind: 'wellbeing',
      },
    ],
    analyticsWalkthrough: {
      dataset: {
        name: 'Student Stress Factors: A Comprehensive Analysis',
        source: 'Kaggle, rxnach, 2023',
        scope: '1,100 records, 20 predictors and one target column (stress_level)',
        format: 'Secondary, self-reported survey data',
        contextNote:
          'Collection dates, sampling method, and stress-label assignment rules are undocumented in the source; findings are treated as exploratory patterns in this dataset.',
      },
      researchQuestions: [
        { index: '01', question: 'How are low, moderate, and high stress records represented?' },
        {
          index: '02',
          question: 'Which psychological, academic, and social indicators move with stress?',
        },
        {
          index: '03',
          question: 'Does model performance change when the coded blood-pressure field is removed?',
        },
      ],
      domains: [
        {
          name: 'Psychological',
          predictors: ['Anxiety', 'Self-esteem', 'Depression', 'Mental-health history'],
        },
        {
          name: 'Physiological',
          predictors: ['Headache', 'Blood-pressure code', 'Sleep quality', 'Breathing problem'],
        },
        {
          name: 'Academic',
          predictors: [
            'Academic performance',
            'Study load',
            'Teacher–student relationship',
            'Career concerns',
          ],
        },
        {
          name: 'Social',
          predictors: ['Social support', 'Peer pressure', 'Extracurricular activities', 'Bullying'],
        },
        {
          name: 'Environmental',
          predictors: ['Noise level', 'Living conditions', 'Safety', 'Basic needs'],
        },
      ],
      stressDistribution: [
        { label: 'Low (0)', count: 373, percent: 33.9 },
        { label: 'Moderate (1)', count: 358, percent: 32.5 },
        { label: 'High (2)', count: 369, percent: 33.5 },
      ],
      baselineAccuracy: '33.91%',
      bivariate: {
        highStressAnxiety: { label: 'High-stress group', value: 16.5, display: 'above 16.5' },
        lowStressAnxiety: { label: 'Low-stress group', value: 6.0, display: 'below 6.0' },
        correlationNote:
          'Anxiety and depression tended to rise together (Pearson r > +0.70). Higher depression scores were also associated with lower self-esteem and poorer sleep (associations, not causation).',
        means: [
          { label: 'Anxiety', value: 11.06, max: 21, scale: '0–21' },
          { label: 'Depression', value: 12.56, max: 27, scale: '0–27' },
          { label: 'Self-esteem', value: 17.78, max: 30, scale: '0–30' },
        ],
      },
      academicSocial: {
        findings: [
          'Students with heavier study-load codes (4–5) and lower academic-performance codes (0–2) showed the highest stress in the workload comparison.',
          'Multivariate analysis ranked depression and social support highest among the five predictors reported in the summary, showing both psychological and social signals mattered.',
        ],
        bloodPressureNote:
          'The coded blood-pressure variable (values 1–3) tracked the stress label unusually closely, raising a potential target-leakage or proxy-variable concern.',
        whyItMatters:
          'Comparing model accuracy with and without a suspicious field tests whether the classifier relies on an indirect target proxy rather than generalizable signal.',
      },
      modelCheck: {
        method:
          'Evaluated a balanced Random Forest classifier (300 trees) using stratified 5-fold cross-validation across all 20 predictors vs. excluding the coded blood-pressure column.',
        rows: [
          { input: 'All 20 predictors', accuracy: 87.55, display: '87.55%' },
          { input: 'Without blood-pressure code', accuracy: 87.91, display: '87.91%' },
        ],
        difference: '+0.36 percentage points',
        interpretation:
          'Removing the coded blood-pressure field did not reduce accuracy—it slightly increased it, indicating the field did not add useful generalizable signal. Cross-validation accuracy alone does not establish clinical usefulness.',
      },
      pythonWorkflow: [
        {
          id: 'load-audit',
          title: 'Stage 01 · Load Data & Audit Structure',
          description:
            'Verifies expected CSV shape (1100, 21), inspects schema, audits missing/duplicate rows, and checks target class counts.',
          code: `import pandas as pd
import numpy as np
import seaborn as sns
import matplotlib.pyplot as plt

df = pd.read_csv("StressLevelDataset.csv")

print("Shape:", df.shape)  # expected: (1100, 21)
print("Missing cells:", df.isna().sum().sum())
print("Duplicate rows:", df.duplicated().sum())
print(df["stress_level"].value_counts().sort_index())`,
        },
        {
          id: 'eda-viz',
          title: 'Stage 02 · Exploratory Visualizations',
          description:
            'Plots stress-group balance, numeric correlation heatmap, and anxiety distributions across stress categories.',
          code: `stress_counts = df["stress_level"].value_counts().sort_index()
stress_counts.plot(kind="bar", title="Student stress distribution")
plt.xlabel("Stress-level code")
plt.ylabel("Number of records")
plt.tight_layout()
plt.show()

corr = df.select_dtypes(include="number").corr()
plt.figure(figsize=(13, 9))
sns.heatmap(corr, cmap="vlag", center=0)
plt.title("Correlation matrix")
plt.tight_layout()
plt.show()

sns.boxplot(data=df, x="stress_level", y="anxiety_level")
plt.title("Anxiety scores by stress group")
plt.tight_layout()
plt.show()`,
        },
        {
          id: 'rf-check',
          title: 'Stage 03 · 5-Fold Stratified Random Forest Comparison',
          description:
            'Compares stratified 5-fold cross-validation accuracy with all 20 predictors vs. dropping blood_pressure.',
          code: `from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import StratifiedKFold, cross_val_score

X = df.drop(columns=["stress_level"])
y = df["stress_level"]

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

for label, features in [
    ("All predictors", X),
    ("Without blood_pressure", X.drop(columns=["blood_pressure"])),
]:
    model = RandomForestClassifier(
        n_estimators=300,
        random_state=42,
        class_weight="balanced",
    )
    scores = cross_val_score(model, features, y, cv=cv, scoring="accuracy")
    print(label, "mean accuracy:", scores.mean() * 100)`,
        },
      ],
      limitations: [
        'The dataset is secondary and self-reported.',
        'Sampling method, collection dates, and stress-label assignment rules are undocumented.',
        'Numeric codes may represent ordinal or categorical responses rather than continuous measurements.',
        'Correlation does not establish causation.',
        'Findings should not be used as a clinical assessment or diagnosis.',
        'Cross-validation accuracy does not guarantee performance on new institutions or future cohorts.',
      ],
      takeaway:
        'Stress categories were nearly balanced in this dataset. Anxiety, depression, self-esteem, sleep, academic workload, and social support showed meaningful patterns worth examining, and excluding the blood-pressure code produced slightly higher reported cross-validation accuracy.',
      nextStep:
        'Repeat the analysis on a newly collected, independently sampled student cohort with documented response scales, and evaluate fairness, calibration, and generalization before supporting any real-world decisions.',
    },
    githubUrl: null,
    liveDemoUrl: null,
    featured: false,
    previewKind: 'wellbeing',
    relatedIds: ['resumetric', 'mealmatrix'],
  },
  {
    id: 'mealmatrix',
    number: '05',
    title: 'MealMatrix',
    category: 'Application Development / Food Technology',
    filterCategories: ['Product Concepts', 'Full-Stack Development'],
    shortDescription:
      'A cooking and meal-planning application concept designed to organize recipes, simplify meal discovery, and structure everyday cooking routines.',
    fullDescription:
      'MealMatrix explores how structured digital workflows can reduce daily decision fatigue around cooking. It focuses on organizing recipes, planning weekly meals, and creating a calm, practical kitchen companion.',
    features: [
      'Structured meal-planning workflow concept',
      'Recipe organization and categorization model',
    ],
    proposedFeatures: [
      'Recipe and meal discovery tailored to daily routines (Proposed)',
      'Structured weekly meal-planning matrix (Proposed)',
      'Cooking organization and prep checklist experience (Proposed)',
    ],
    technologies: ['Configurable Stack', 'Application Architecture', 'UX Design'],
    engineeringConcepts: [
      'Application Architecture',
      'Product Thinking',
      'User Experience Design',
      'Structured Workflow Design',
    ],
    status: 'Prototype',
    statusNote:
      'Live web application deployed on Vercel; repository link pending configuration.',
    problemStatement:
      'Everyday meal planning often breaks down across scattered bookmarks, forgotten ingredients, and repetitive last-minute decisions.',
    motivation:
      'Design an organized, low-friction planning system that turns recipe discovery and weekly cooking into a predictable routine.',
    solution:
      'Structure meals in a clean matrix combining recipe collections, schedule slots, and cooking organization flows with a configurable frontend/backend stack.',
    architecture: [
      {
        id: 'meal-ui',
        label: 'Planner & Recipe UI (Concept)',
        layer: 'Client',
        role: 'Provides meal discovery, weekly matrix view, and step-by-step cooking organization.',
        technologies: ['Configurable Frontend'],
        connections: ['meal-domain'],
      },
      {
        id: 'meal-domain',
        label: 'Planning Workflow Engine',
        layer: 'API / Logic',
        role: 'Manages recipe schemas, meal-slot scheduling, and prep organization.',
        technologies: ['Application Architecture'],
        connections: ['meal-store'],
      },
      {
        id: 'meal-store',
        label: 'Recipe & Plan Store',
        layer: 'Data / External',
        role: 'Configurable persistence layer for recipes, meal plans, and user preferences.',
        technologies: ['Configurable Storage'],
        connections: [],
      },
    ],
    dataFlow: [
      {
        step: '01',
        title: 'Meal Discovery',
        detail: 'User browses or filters organized recipe entries.',
      },
      {
        step: '02',
        title: 'Matrix Scheduling',
        detail: 'Selected recipes map onto structured weekly meal slots.',
      },
      {
        step: '03',
        title: 'Cooking Routine',
        detail: 'Scheduled meals surface organized prep steps for daily execution.',
      },
    ],
    engineeringDecisions: [
      'Keep technology choices configurable in centralized project metadata until implementation begins.',
      'Model the core UX around a structured weekly matrix rather than an endless social feed.',
    ],
    challenges: [
      'Balancing structured meal planning with the flexibility people need when plans change mid-week.',
    ],
    screenshots: [
      {
        id: 'mealmatrix-grid',
        title: 'Weekly Meal Matrix Concept',
        caption: 'Conceptual planner grid organizing recipes across daily meal slots.',
        previewKind: 'mealmatrix',
      },
    ],
    githubUrl: null,
    liveDemoUrl: 'https://meal-matrix-omega.vercel.app/',
    featured: false,
    previewKind: 'mealmatrix',
    relatedIds: ['vihaara', 'medfind'],
  },
];
