# PORTFOLIO ROADMAP — THE DIGITAL ENGINEERING STUDIO

**Owner:** Vipul Adlak  
**Vision:** A distinctive, technically impressive, interactive developer portfolio that combines the craft of a creative studio, the polish of an interactive software product, and the depth of a creative technology laboratory.

---

## Implementation Tracking

| Stage | Scope | Status |
| --- | --- | --- |
| **PART 1** | Project foundation, design system, config, navigation, hero, responsive framework, theme foundation | **Needs verification** |
| **PART 1.5** | Signature 3D Three.js Kinetic Astrolabe, art-directed spatial hero, nav/scroll refinements, editorial About & Living Ecosystem revamp | **Needs verification** |
| **PART 2** | About section, developer profile, current focus, learning ecosystem | **Needs verification** |
| **PART 3** | Project showcase, project filtering, detailed project case studies, project architecture explorer | **Needs verification** |
| **PART 4** | Interactive terminal, command palette | **Not started** |
| **PART 5** | Technology ecosystem, live GitHub integration | **Not started** |
| **PART 6** | Interactive algorithm visualizer, UI playground | **Not started** |
| **PART 7** | Engineering Constellation, Project DNA visualizations | **Not started** |
| **PART 8** | Engineering Notes journal | **Not started** |
| **PART 9** | Recruiter Mode | **Not started** |
| **PART 10** | Animated journey timeline, certifications, interactive résumé experience | **Not started** |
| **PART 11** | AI portfolio assistant, live developer status panel | **Not started** |
| **PART 12** | Contact experience, Easter eggs | **Not started** |
| **PART 13** | Advanced animation refinements, accessibility audit, performance optimization, SEO, testing, deployment preparation | **Not started** |

---

## Detailed Stage Breakdown

### PART 1 — Foundation & Hero Experience
- [x] Project architecture & modular directory structure (`src/app`, `src/components`, `src/sections`, `src/config`, `src/data`, `src/hooks`, `src/utilities`, `src/styles`, `src/types`)
- [x] Design system tokens (colors, typography, spacing, radius, shadows, glow, motion)
- [x] Centralized editable configuration (`src/config/site.ts`, `src/config/profile.ts`, `src/config/navigation.ts`)
- [x] Theme foundation (Dark default, Light mode, System preference support, persistence, zero-FOUC inline script)
- [x] Layered atmospheric background system (architectural grid, ambient radial glow, subtle grain texture)
- [x] Floating navigation system (pill/dock UI, scrollspy active state, keyboard accessibility, mobile drawer, theme toggle)
- [x] Complete first-screen Hero experience:
  - Name & distinctive editorial headline
  - Smooth animated role switcher (config-driven)
  - Supporting description
  - Interactive visual centerpiece (cursor-reactive Engineering Core / Node Constellation canvas)
  - Actionable CTA buttons (Explore My Projects, Let's Connect, View Résumé with graceful fallback)
  - Floating Availability / Developer Status widget (config-driven)
  - Natural scroll indicator
- [x] Reusable section scaffolding & scroll-reveal utilities for future parts
- [x] Responsive framework across desktop, laptop, tablet, and mobile

### PART 1.5 — Signature Visual Experience & Design Upgrade
- [x] Genuine Three.js WebGL interactive 3D hero sculpture (`Hero3DCore`) with lazy chunk loading, pointer/touch reactivity, reduced-motion handling, and SVG fallback
- [x] Signature spatial system mode switcher (`Architecture`, `Neural Mesh`, `Data Flow`) with live vector telemetry readout
- [x] Refined hero composition (`"Architecting Intelligent Systems & Interactive Realities."`) and interactive buttons
- [x] Floating nav scroll-progress hairline, `scroll-mt-28` anchor clearance, and edge-aware scrollspy
- [x] Editorial About upgrade: portrait tonal framing, line-numbered syntax-highlighted `ProfileSnapshot`, asymmetric lab bento `ExploringGrid`, and editorial manifesto `DeveloperPhilosophy`
- [x] Gradient hairline section transitions and subtle surface tone alternation (`SectionShell`)
- [ ] Live browser visual & WebGL verification (blocked on host Chrome remote debugging)

### PART 2 — About & Learning Ecosystem
- [x] About section with editorial narrative, artistic replaceable profile visual, and interactive expandable profile details
- [x] Structured Profile Snapshot widget with copy-to-clipboard and live feedback
- [x] Developer Philosophy interactive typographic showcase
- [x] "Currently Exploring" learning ecosystem with status distinction (`learning`, `experimenting`, `exploring`) and status filtering
- [x] "What I'm Interested In Building" interactive category & focus blueprint explorer
- [ ] Live browser visual & responsive verification (blocked on host Chrome remote debugging)

### PART 3 — Projects & Case Studies
- [x] Interactive project showcase ("Selected Works & Experiments") with 5 centralized projects (`Resumetric`, `MedFind`, `VIHAARA`, `Student Mental Wellbeing Analytics`, `MealMatrix`)
- [x] Category filtering (`All Projects`, `AI & Machine Learning`, `Full-Stack Development`, `Mobile Applications`, `Data Analytics`, `Product Concepts`) and live search
- [x] Bespoke schematic preview visuals, subtle 3D perspective card tilt, and status badges (`Completed`, `In Progress`, `Prototype`, `Concept`, `Research`)
- [x] Detailed interactive Case Study modal (`#project/<id>` hash-synced) with problem, motivation, solution, implemented vs proposed features, data flow, engineering decisions, challenges, and related projects
- [x] Interactive clickable System Architecture Diagram explorer per project
- [ ] Live browser visual & responsive verification (blocked on host Chrome remote debugging)

### PART 4 — Developer Terminal & Command Palette
- [ ] Interactive developer terminal (`help`, `projects`, `skills`, `theme`, `open`, etc.)
- [ ] Global command palette (`Cmd+K` / `Ctrl+K`) for instant navigation and actions

### PART 5 — Technology Ecosystem & Live GitHub
- [ ] Interactive technology ecosystem map
- [ ] Live GitHub integration (repositories, commit activity, language breakdown with caching & fallback)

### PART 6 — Interactive Labs: Algorithm Visualizer & UI Playground
- [ ] Interactive algorithm visualizer (step-by-step execution, speed/input controls)
- [ ] UI playground (live interactive component & micro-interaction experiments)

### PART 7 — Engineering Constellation & Project DNA
- [ ] Engineering Constellation (interactive graph connecting skills, projects, and concepts)
- [ ] Project DNA visualizations (unique visual signatures per project)

### PART 8 — Engineering Notes Journal
- [ ] Engineering Notes / technical writing journal with filtering and reading view

### PART 9 — Recruiter Mode
- [ ] Dedicated Recruiter Mode toggle/view optimizing for fast evaluation, key qualifications, experience, and direct contact

### PART 10 — Journey, Certifications & Interactive Résumé
- [ ] Animated education & internship journey timeline
- [ ] Certifications showcase
- [ ] Interactive résumé viewer & exportable/printable experience

### PART 11 — AI Portfolio Assistant & Live Developer Status
- [ ] AI portfolio assistant for interactive Q&A grounded in centralized profile/project data
- [ ] Expanded live developer status panel

### PART 12 — Contact Experience & Easter Eggs
- [ ] Interactive contact section with form validation, copy-to-clipboard, and social links
- [ ] Subtle developer Easter eggs (Konami/console/terminal secrets)

### PART 13 — Polish, Accessibility, Performance, SEO & Deployment
- [ ] Advanced animation choreography refinements
- [ ] Full WCAG AA accessibility audit & keyboard/screen-reader verification
- [ ] Core Web Vitals & bundle performance optimization
- [ ] SEO metadata, Open Graph, structured data (JSON-LD), sitemap
- [ ] Automated tests & production deployment pipeline
