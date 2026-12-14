# 04 — Decisions & Fix Log

## ADRs
- **ADR-001 (Raw Three.js over R3F for Hero Monolith):** Uses `three` directly inside a dedicated client component with deterministic GPU disposal, instant CSS poster fallback (`LCP <= 2.5s`), and zero React 19 peer-dependency fragility.
- **ADR-002 (Header-Verified Dual-Engine Demo Lab):** Live HTTP audit on 2026-12-14 confirmed 21 live sites allow `iframe` embedding (`200 IFRAME_OK`) while 12 return `SAMEORIGIN`/`DENY`/WAF `403`. Each project explicitly declares `demoMode` in `src/data/projects.ts` so zero broken grey frames ever appear during client calls.
- **ADR-003 (Privacy-Safe CRM Sandboxes):** All interactive ERP/CRM demos use strictly synthetic sample records; production screen toggles use `crm-organic-hills-clean.jpg` with sample phone number masked.
- **ADR-004 (Photorealistic 3D Tilt Stage vs. Primitive WebGL Mesh):** Upgraded `MonolithCanvas.tsx` from raw Three.js box/cylinder primitives to our photorealistic studio anodized-aluminum & smoked petrol-teal glass monolith with GPU `perspective(1100px)` cursor tilt, live specular rim glow, and live `X/Y` telemetry coordinates — cutting initial First Load JS by `41%` (`307 kB → 180 kB`) and improving visual realism.
- **ADR-005 (Full Dynamic Prisma CMS + Runtime Upload Streamer):** Migrated all 42 projects, 5 categories, SiteSettings, and Scope Builder ClientBriefs into Prisma (`prisma/data/portfolio.db`, PostgreSQL-compatible schema). Added DB-backed `AdminSession` (`scrypt` password hashing + `HttpOnly; SameSite=Strict` cookies + `x-csrf-token` double-submit CSRF) and runtime image serving via `GET /api/uploads/[filename]` (magic-byte verified on upload) so new images work immediately in production `next start` without rebuilds.

## QA Fix Log
- **FIX-001 (Lazy-Gated Live Demo Iframes):** Wrapped the embedded live website `<iframe>` inside an `IntersectionObserver` (`rootMargin: 300px`) + `loading="lazy"` so third-party client sites never delay Hero LCP on initial page load.
- **FIX-002 (Deep-Link Hash Scroll After Filtered Hydration):** Moved `overflow-x-clip` off `<html>`/`<body>` onto the page wrapper and synchronized post-hydration hash scrolling via double-`rAF` + `Lenis.resize()` so shareable pitch links (`/?cat=erp-crm&lab=himalaya-crm#live-lab`) always land accurately.
- **FIX-003 (Pitch Mode Banner Isolation & 4K Hero Cap):** Suppressed the first-visit Cookie Consent Banner whenever Live Pitch Mode is active (preventing Zoom screen-share overlap with `PitchModeDock`), capped Hero height on ultra-tall monitors (`lg:max-h-[860px]`), and added `whitespace-nowrap shrink-0` to `DemoModePill` badges.

