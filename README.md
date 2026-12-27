# Paws of L.A. Rescue — Cloudflare Full-Stack App

Complete React 19 + TypeScript + Vite + Tailwind CSS recreation of [www.pawsoflarescue.org](https://www.pawsoflarescue.org) paired with a built-in Rescue CRM, multi-role member portal, guided workflows, and internal team chat — built as a single **Cloudflare Workers + Workers Static Assets + D1 (SQLite) + R2** deployment.

## Architecture (Single Cloudflare Stack)

- **Static Assets & SPA Routing (`dist/` + `public/_headers`)**: Serves the compiled Vite React app from Cloudflare's edge with immutable asset caching and security headers.
- **API Worker (`worker/`, Hono + Zod + Web Crypto)**: Handles `/api/*`, `/uploads/*`, dynamic `/sitemap.xml`, and `HTMLRewriter` OG meta on `/adoptabledogs/:slug` and `/post/:slug` via `run_worker_first` using zero Node-only dependencies (Web Crypto `PBKDF2` password hashing and `HMAC-SHA256` session cookies). Also runs a daily Cron Trigger (`0 16 * * *`) cleaning expired tokens/rate limits and surfacing overdue tasks and stale applications.
- **Database (`D1` / SQLite — `migrations/0001_init.sql`)**: Stores dogs, contacts, contact notes, applications, donations, expenses, tasks, inbox messages, activities, volunteer shifts/RSVPs, user accounts, workflow templates/runs, and chat channels/messages.
- **Object Storage (`R2` — `UPLOADS` binding)**: Stores dog photos resized to WebP in the browser (`src/lib/resizeImage.ts`) and streamed directly from `GET /uploads/:key`.

## Website Routes & CRM Modules

- **Public Website (42+ routes)**: `/`, `/adoptabledogs`, `/adoptabledogs/:slug`, `/adopt`, `/foster`, `/volunteer`, `/volunteerjobs`, `/volunteercalendar`, `/resources`, `/post/:slug`, `/faq-askgizmo`, `/donate`, `/shop`, `/stay`, `/rehomingyourdog`, `/mission`, `/contact`, `/birthdayfundraiser`, `/newslettersignup`, `/success-stories`
- **Multi-Role Accounts & Portal**: `/login` (sign in or self-register as `pet_parent` / `volunteer`), `/portal` (personal hub), `/crm/team` (admin role management & password resets)
- **Guided Workflows**: `/workflows`, `/portal/workflows`, `/crm/workflows` (6 built-in rescue playbooks plus custom staff templates & persisted checklist runs)
- **Internal Team Chat & `@crm` Q&A**: `/crm/chat`, `/portal/chat` (role-scoped channels including staff-only `#crm-ops`, live D1-backed `@crm` queries with strict RBAC filtering, search, custom staff channels, dog attachment deep-links)
- **Rescue CRM (`/crm/*`)**: Dashboard, Dogs Kanban/Detail + R2 photo gallery, Contacts + notes, Applications + 1-click **Approve & Sync Contact**, Donations + 501(c)3 printable receipt (EIN `82-5522526`), Expenses, Tasks, Inbox/Gizmo, CSV exports, Petfinder JSON/XML feeds, idempotent Donorbox webhook, JSON backup/reset, and `Cmd+K` quick search

## Local Commands

```bash
npm install
npm run typecheck         # Typecheck frontend (tsconfig.json) + Worker (tsconfig.worker.json)
npm run build             # Build frontend to dist/
npm run db:migrate:local  # Apply migrations/0001_init.sql to local D1 (.wrangler/state)
npm run dev:worker        # Run local Workers + D1 + R2 runtime on http://127.0.0.1:4592
npm run dev               # Vite dev server on :5173 (proxies /api & /uploads -> :4592)
npm start                 # Build, migrate local D1, and serve everything on http://0.0.0.0:4591
npm run test:api          # Run Playwright API tests against local workerd + D1 + R2
npm run test:e2e          # Run Playwright desktop + mobile + axe WCAG AA E2E tests
npx playwright test       # Run full API + E2E suite together
```

## Development Demo Accounts

Seeded locally **only** when `ALLOW_DEMO_ACCOUNTS=1` (never enabled by default in production):
- **Admin**: `staff@pawsoflarescue.org` / `paws-admin-dev`
- **Coordinator**: `care@pawsoflarescue.org` / `paws-coord-dev`
- **Volunteer**: `volunteer@pawsoflarescue.org` / `paws-vol-dev`
- **Foster**: `foster@pawsoflarescue.org` / `paws-foster-dev`
- **Pet Parent**: `parent@pawsoflarescue.org` / `paws-parent-dev`

Copy `.dev.vars.example` to `.dev.vars` to customize local secrets (`CRM_ADMIN_PASSWORD`, `SESSION_SECRET`, `DONORBOX_WEBHOOK_SECRET`, `ALLOWED_ORIGINS`, `PUBLIC_SITE_URL`).

## Deploying to Cloudflare (One-Time Setup)

> Nothing in this repo auto-deploys. Follow these steps when you are ready to publish to your Cloudflare account:

1. **Authenticate**: `npx wrangler login`
2. **Create D1 database**: `npx wrangler d1 create paws-of-la-db` and paste the returned `database_id` into [wrangler.jsonc](wrangler.jsonc) (replacing `00000000-0000-0000-0000-000000000000`).
3. **Create R2 bucket**: `npx wrangler r2 bucket create paws-of-la-uploads`
4. **Set production secrets** (leave `ALLOW_DEMO_ACCOUNTS` unset in production):
   ```bash
   npx wrangler secret put CRM_ADMIN_PASSWORD
   npx wrangler secret put SESSION_SECRET
   npx wrangler secret put DONORBOX_WEBHOOK_SECRET # optional
   ```
5. **Set non-secret vars** in `wrangler.jsonc` or the Cloudflare dashboard: `CRM_ADMIN_EMAIL`, `PUBLIC_SITE_URL`, and `ALLOWED_ORIGINS` (e.g. `https://www.pawsoflarescue.org`).
6. **Apply remote D1 schema & deploy**:
   ```bash
   npm run db:migrate:remote
   npm run deploy
   ```
7. **Optional Security, Email & Analytics (Zero Extra Infrastructure)**:
   - **D1 Rate Limiting**: Enabled by default on public intake, upload, and auth endpoints (set `ENABLE_RATE_LIMITS=0` only for local load tests).
   - **Cloudflare Turnstile**: Set `TURNSTILE_SECRET_KEY` via `wrangler secret put` to enforce bot checks on public intake forms (`turnstileToken`).
   - **Resend Email Notifications & Password Reset**: Set `RESEND_API_KEY`, `EMAIL_FROM`, and `STAFF_ALERT_EMAIL` to send applicant confirmations, 501(c)3 donation receipts, password reset links (`/api/auth/forgot-password`), and daily CRM digest alerts. Safe no-op when unset locally.
   - **Cloudflare Web Analytics**: Add the cookieless beacon snippet in `index.html` from **Cloudflare Dashboard → Analytics & Logs → Web Analytics** (free tier).

> **CLI Note**: This repo currently pins `wrangler@4.70.0` so it runs cleanly on Node `22.16`. Once your machine runs Node `22.19+`, you can optionally adopt Cloudflare's beta `cf` CLI by running `cf migrate`.

## Key API Endpoints

- **Public**: `GET /api/health`, `GET /sitemap.xml`, `GET /api/public/dogs`, `GET /api/public/alumni`, `GET /api/public/feed.json`, `GET /api/public/feed.xml`, `GET /api/public/workflows/templates`, `GET /api/public/volunteer-shifts`, `POST/DELETE /api/public/volunteer-shifts/:id/rsvp`, `POST /api/public/applications`, `POST /api/public/donations`, `POST /api/public/messages` (honeypot field `website`)
- **Auth & Portal**: `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/logout`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `GET /api/auth/me`, `PATCH /api/auth/profile`, `POST /api/auth/change-password`, `GET /api/portal/summary`
- **Workflows & Team Chat**: `/api/workflows/runs`, `/api/crm/workflows/templates`, `/api/chat/channels`, `/api/chat/channels/:id/messages` (supports `@crm` live D1 Q&A)
- **Webhooks**: `POST /api/webhooks/donorbox` (idempotent by Donorbox donation ID + optional HMAC-SHA256)
- **Staff CRM & Admin**: `/api/crm/*` (including R2 dog photo upload/delete and CSV exports) and `/api/admin/users` (admin only)
