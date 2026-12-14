# Emperor Smart Solutions — Enterprise Portfolio Web (`portfolio-web/`)

## Stack & Commands
- **Framework:** Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS v4
- **Interactive Motion & 3D:** Three.js (raw PBR studio monolith canvas), Framer Motion, GSAP + Lenis
- **Validation:** Zod (Scope Builder API + client form)
- **Commands (run inside `d:\projects\ess-bro\portfolio-web`):**
  - `npm run prepare-assets` — Copy verified media assets & capture fresh live site screenshots
  - `npm run dev` — Local dev server on `http://localhost:3030`
  - `npm run typecheck` — Strict TypeScript check (`tsc --noEmit`)
  - `npm run lint` — ESLint check
  - `npm run verify` — Zero-lie, zero-PII, asset integrity & 42-project verification gate
  - `npm run build` — Production build
  - `npm run start` — Production server on `http://localhost:3030`

## Non-Negotiable Local Boundaries
- **Zero Fake Claims:** NEVER mention `ISO 27001`, `ISO 9001`, `100+`, `20+`, or `Blockchain` anywhere in UI copy or metadata.
- **Zero Fake Stock People:** NEVER display AI-generated portraits or unverified team photos.
- **Zero Private PII:** Organic HILLS screenshot MUST always use `crm-organic-hills-clean.jpg` (phone masked). All CRM interactive sandboxes use strictly synthetic demo data.
- **Zero Technical Jargon in Client Copy:** Keep internal stack names (`Prisma`, `JWT`, `WebGL`, `API`, `SSR`, `AES-256`) out of user-facing headlines, CTAs, and banners.
- **Single Source of Truth:** All 42 projects, categories, URLs, embeddability modes (`live-iframe` | `interactive-sandbox` | `guided-viewport` | `mobile-showcase`), and asset paths live exclusively in `src/data/projects.ts`.
