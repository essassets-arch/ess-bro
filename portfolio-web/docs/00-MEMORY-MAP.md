# 00 — Memory Map (`portfolio-web/`)

## Purpose
Flagship futuristic US/UK enterprise pitch portfolio for **Emperor Smart Solutions Pvt. Ltd.** featuring all 42 verified projects across 5 categories, a Dual-Engine Live Interactive Demo Lab, Live Pitch Mode, and an Interactive Scope Builder.

## Single Sources of Truth
| Concern | Canonical File |
| :--- | :--- |
| Database Schema & Seed (42 Projects, 5 Categories, Briefs, Settings, Audit) | `prisma/schema.prisma`, `prisma/seed.ts` |
| Live DB Loader & Settings Shape | `src/lib/portfolio-loader.ts` |
| Auth Sessions, Scrypt Hashing, CSRF Guard & Audit Logger | `src/lib/auth.ts`, `src/lib/password.ts`, `src/lib/rate-limit.ts` |
| Initial Catalog Seed Data & Types | `src/data/projects.ts` |
| Design Tokens (Obsidian `#060709`, Smoked Petrol-Teal `#146B84`, Brass `#C7934B`) | `src/styles/tokens.css` |
| Pitch Mode, Active Category, Lab Project, Drawer State | `src/context/PortfolioContext.tsx` |
| Dual-Engine Live Demo Lab + Interactive CRM Sandboxes | `src/components/lab/LiveDemoLab.tsx`, `src/components/lab/CrmSandboxStage.tsx` |
| Admin Console Shell, Login & Full CRUD Pages | `src/components/admin/*`, `src/app/admin/**` |
| Zero-Lie & Asset Integrity Verification Script | `scripts/verify-portfolio.mjs` |

## Routes
- `/` — Dynamic DB-powered flagship interactive portfolio (`force-dynamic`)
- `/admin/login` — Secure Team Console sign-in (scrypt + DB session + CSRF + rate limit)
- `/admin` — Command-Center Overview (clickable KPIs, category distribution, urgent queue, recent activity)
- `/admin/projects` — Full Projects CRUD (search, filter, allowlisted sort, pagination, reorder, magic-byte image upload, safe soft-delete)
- `/admin/briefs` — Incoming Client Briefs pipeline (status updates, private notes, email reply, delete)
- `/admin/categories` — Category management (headlines, order, visibility, add new)
- `/admin/settings` — Live homepage copy, contacts, GSTIN & US/UK notes editor
- `/admin/activity` — Paginated immutable audit log
- `/privacy`, `/terms`, `/robots.txt`, `/sitemap.xml` — Legal & SEO routes
- `/api/portfolio`, `/api/brief`, `/api/uploads/[filename]`, `/api/auth/*`, `/api/admin/*` — Public & protected APIs
