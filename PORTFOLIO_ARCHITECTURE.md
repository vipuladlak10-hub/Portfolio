# PORTFOLIO ARCHITECTURE — THE DIGITAL ENGINEERING STUDIO

**Owner:** Vipul Adlak  
**Stack:** React 19, TypeScript (strict), Vite 6, Tailwind CSS v4, Framer Motion 12, Three.js, Lucide React

---

## 1. Visual Identity & Design System

**Concept:** *The Digital Engineering Studio* — an editorial, precision-crafted software workspace.

### Color System
Semantic CSS custom properties are defined in `src/styles/tokens.css` and bridged into Tailwind v4 `@theme` in `src/styles/index.css`.
- **Dark Theme (Default):** Deep obsidian charcoal (`#090a0f`), graphite surfaces (`#11131a`), elevated surfaces (`#181b24`), hairline borders, off-white primary text (`#f3f4f6`), muted slate secondary text (`#9ca3af`).
- **Light Theme:** Warm architectural alabaster (`#f8f9fc`), crisp paper surfaces (`#ffffff`), elevated surfaces (`#f1f3f9`), subtle slate borders, deep ink primary text (`#0f172a`).
- **Accents:** Electric Violet (`#7c5cff` / `#6d4aff`) as primary accent; Subtle Cyan (`#22d3ee` / `#0891b2`) as secondary accent — used sparingly for focus, interactive highlights, and technical telemetry.

### Typography
- **Display:** `Space Grotesk` — geometric precision for headlines and section titles.
- **Body:** `Plus Jakarta Sans` — clean, high-readability editorial sans-serif.
- **Monospace:** `JetBrains Mono` — technical labels, status telemetry, coordinates, and future terminal/code UI.
- Fluid sizing via `clamp()` tokens for responsive scaling without abrupt breakpoints.

### Theme Mechanism
- Uses `<meta name="color-scheme" content="light dark">` paired with an inline FOUC-prevention script in `index.html` that reads `localStorage.getItem('color-scheme')` (defaulting to `'dark'` on first visit).
- Supports explicit `'dark'`, `'light'`, and `'system'` modes, persisted in `localStorage` and synchronized across tabs via the `storage` event.
- CSS leverages `color-scheme` and `:root:has(> head > meta[name="color-scheme"][content="..."])` alongside `[data-theme]` attributes for reliable styling across all browsers.

---

## 2. Directory Structure

```text
src/
  app/
    App.tsx                 # Root application shell, MotionConfig, ThemeProvider, section composition
  components/
    about/
      aboutIcons.tsx        # Shared Lucide icon resolver for About config keys
      DeveloperPhilosophy.tsx # Interactive typographic developer philosophy showcase
      ExploringGrid.tsx     # "Currently Exploring" filterable grid with status badges
      InterestsGrid.tsx     # "What I'm Interested In Building" interactive blueprint explorer
      ProfileCard.tsx       # Artistic replaceable portrait, bio narrative & expandable profile details
      ProfileSnapshot.tsx   # Structured JSON profile snapshot with accessible copy feedback
    background/
      StudioBackground.tsx  # Multi-layered architectural grid, ambient glow, subtle grain
    hero/
      AvailabilityWidget.tsx # Floating developer status telemetry panel
      Hero3DCore.tsx        # Lazy-loaded Three.js WebGL 3D orbital core & node constellation
      HeroCenterpiece.tsx   # Spatial HUD wrapper, mode switcher, telemetry & SVG WebGL fallback
      HeroSection.tsx       # Complete first-screen hero composition
      RoleSwitcher.tsx      # Smooth, accessible animated role cycler
    layout/
      Container.tsx         # Responsive max-width container
      SectionShell.tsx      # Reusable section wrapper with ID, tabindex="-1", and reveal support
    navigation/
      FloatingNav.tsx       # Floating pill/dock navigation with scrollspy, mobile menu & theme toggle
    projects/
      ArchitectureDiagram.tsx    # Interactive clickable system architecture tier explorer
      ProjectCard.tsx            # 3D tilt project card with bespoke preview & expandable concepts
      ProjectCaseStudyModal.tsx  # Native <dialog> case study viewer with prev/next & related links
      ProjectPreviewVisual.tsx   # Custom SVG/UI schematic previews per project
      ProjectStatusBadge.tsx     # Semantic status badge (Completed / In Progress / Prototype / Concept)
    ui/
      Button.tsx            # Design-system button & anchor primitive with variants
      ResumeModal.tsx       # Graceful résumé preview / fallback modal when PDF URL isn't configured
  sections/
    AboutSection.tsx        # Complete PART 2 About section composed inside SectionShell
    FutureSectionSlot.tsx   # Placeholder section scaffold for upcoming parts
    ProjectsSection.tsx     # Complete PART 3 "Selected Works & Experiments" showcase & filters
  config/
    navigation.ts           # Navigation items & section anchor definitions
    profile.ts              # Centralized, editable personal profile, roles, availability & future data
    projects.ts             # Centralized project showcase & case-study data
    site.ts                 # Site metadata, feature flags, and résumé configuration
  hooks/
    useActiveSection.ts     # Scrollspy hook (IntersectionObserver + :target-current support)
    useReducedMotion.ts     # Media query hook for prefers-reduced-motion
    useTheme.tsx            # ThemeContext & provider (dark / light / system)
  styles/
    index.css               # Tailwind v4 entry, base resets, focus-visible & scroll behavior
    tokens.css              # Design tokens (colors, typography, spacing, radii, shadows, motion)
  types/
    portfolio.ts            # Shared TypeScript interfaces for profile, nav, theme, and future sections
    projects.ts             # TypeScript interfaces for projects, architecture nodes, and case studies
  utilities/
    motion.ts               # Reusable Framer Motion variants & scroll-reveal presets
  main.tsx                  # React DOM entry point
```

---

## 3. Architectural Decisions for Future Parts

1. **Centralized Configuration (`src/config/*`):** All personal info, roles, availability, social links, and résumé settings live in `src/config/profile.ts` and `src/config/site.ts`. Future parts (About, Projects, Experience, Certifications, Contact, AI Assistant) must read from `src/config` and `src/data` rather than hardcoding copy.
2. **Menu-Only Controlled Section Switching:** Visitors navigate exclusively through the top navigation bar (`Home`, `About`, `Projects`, `Playground`, `Journey`, `Contact`). `App.tsx` locks the outer shell to `100dvh` (`overflow-hidden`) and renders only the active section inside `<AnimatePresence mode="wait">`, syncing with URL hashes (`#home`, `#about`, etc.) for browser Back/Forward history without long-page scrolling between sections.
3. **Motion & Accessibility:** Root wraps in `<MotionConfig reducedMotion="user">`. Reusable reveal presets in `src/utilities/motion.ts` animate only `opacity` and `transform` (`y`/`x`/`scale`). Canvas visuals in `HeroCenterpiece` pause or switch to static rendering when `prefers-reduced-motion: reduce` is active and clean up `requestAnimationFrame` + listeners on unmount.
4. **Performance & 3D WebGL:** The hero centerpiece uses Three.js (`Hero3DCore.tsx`) loaded lazily via `React.lazy` + `Suspense` so Three.js never blocks initial page hydration. It adapts particle/node counts on lower-core or mobile viewports, pauses `requestAnimationFrame` when offscreen via `IntersectionObserver`, disposes all WebGL geometries/materials/renderer on unmount, and falls back gracefully to a layered SVG visual when WebGL is unavailable.
