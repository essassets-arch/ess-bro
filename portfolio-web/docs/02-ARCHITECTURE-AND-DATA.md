# 02 — Architecture & Data Flow

## Directory Map
- `src/app/` — App Router pages (`/`, `/privacy`, `/terms`), SEO routes (`robots.ts`, `sitemap.ts`), and `api/brief/route.ts`.
- `src/styles/tokens.css` — Centralized CSS custom properties (surface ladder, border ladder, typography, petrol-teal & brass accents).
- `src/data/projects.ts` — Canonical 42-project dataset & 5 category definitions.
- `src/context/PortfolioContext.tsx` — Client state orchestrating Pitch Mode, Category filters, Live Demo Lab selection/viewport, and Case-Study Drawer.
- `src/components/hero/` — 3D PBR Three.js Monolith (`MonolithCanvas.tsx`) & Hero layout (`HeroSection.tsx`).
- `src/components/layout/` — Sticky Navbar (`Navbar.tsx`), floating Pitch Mode presenter dock (`PitchModeDock.tsx`), SmoothScroll (`SmoothScroll.tsx`), Footer (`Footer.tsx`).
- `src/components/work/` — Category Bento & Full Archive (`CategoryShowcase.tsx`) + Slide-over inspector (`CaseStudyDrawer.tsx`).
- `src/components/lab/` — Dual-Engine Live Demo Lab (`LiveDemoLab.tsx`) + Interactive safe CRM/SaaS mini-dashboards (`CrmSandboxStage.tsx`).
- `src/components/scope/` — Interactive Scope Builder & roadmap generator (`ScopeBuilderSection.tsx`).
- `src/components/engagement/` — US/UK Delivery & Partnership close (`UsEngagementSection.tsx`).
- `src/components/legal/` — First-visit Cookie Consent Banner (`CookieConsentBanner.tsx`).
