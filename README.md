# Paws of L.A. Rescue — Website Recreation

Complete React + TypeScript + Vite + Tailwind CSS recreation of [www.pawsoflarescue.org](https://www.pawsoflarescue.org), backed by an end-to-end Playwright test suite covering desktop and mobile viewports.

## Features & Routes (42+ Verified Routes)

- **Core**: `/`, `/stay`, `/rehomingyourdog`, `/mission`, `/our-mission`, `/contact`, `/apply`
- **Adopt**: `/adoptabledogs` (Mick Jagger 9-photo carousel & Lily & Scarlett 5-photo carousel with click-to-zoom lightbox + keyboard navigation), `/adoptabledogs/:slug`, `/adoptabledogs-mickjagger`, `/adoptabledogs-muffinface`, `/learn-about-adoption`, `/adopt` (validated Adoption Application -> `/thankyou`)
- **Foster & Volunteer**: `/foster`, `/foster-success-stories`, `/fostersignup`, `/volunteer`, `/volunteerjobs` (10 listings / 8 unique roles), `/volunteerjobs/:slug`, `/virtuallyvolunteer`, `/virtualvolunteersignup`, `/volunteercalendar`, `/volunteerthankyousignup`
- **Resources & Ask Gizmo**: `/resources`, `/resources/categories/:category` (6 tabs + live keyword search + copy-link share), `/post/:slug` (39 articles including embedded MP4 videos for Tips & Tricks tutorials), `/faq-askgizmo` (13 advice cards + Ask/Subscribe modals), `/askgizmo`, `/success-stories`
- **Donate & Shop**: `/donate` (interactive One-time/Monthly/Quarterly + Monthly-only Donorbox-style multi-step pledge widgets, Help At No Cost cards, Medical/Supplies/Extra TLC breakdown), `/donatenew`, `/congratulations`, `/donate-thank-you`, `/shop` (Bonfire merch carousel), `/birthdayfundraiser`, `/newslettersignup`, `/features`

## Built-In Rescue CRM & PostgreSQL Database

Replaces Salesforce with a complete built-in Rescue CRM at `/crm` connected directly to the public website forms and adoptable dog listings:

- **PostgreSQL Backend (`server/`)**: Uses standard `pg` when `DATABASE_URL` is set (drop-in ready for free/cheap **Neon**, **Supabase**, **Railway**, or **Render** Postgres). When `DATABASE_URL` is omitted locally, it automatically runs real embedded PostgreSQL (**`@electric-sql/pglite`**) persisted under `data/pgdata/` (or `memory://` in tests) using the exact same `server/schema.sql`.
- **CRM Modules**:
  - `/crm` — Executive & Board Dashboard (KPIs, dog pipeline funnel, care spend by category, priority tasks, activity feed)
  - `/crm/dogs` & `/crm/dogs/:id` — Kanban/Table rescue pipeline, medical clearance checklist, microchip #, foster/adopter assignment, live `Show on Public Website` toggle
  - `/crm/contacts` — Adopters, Fosters, Volunteers, Donors, PASS/STAY families with `21+`, `25+ Foster`, `Landlord OK`, `BG Check` badges and case notes
  - `/crm/applications` — Live intake feed from `/adopt` and `/virtuallyvolunteer` plus Foster, S.T.A.Y., and P.A.S.S. (with 6-doc checklist) and 1-click **Approve & Sync Contact**
  - `/crm/donations` — Live pledges from `/donate` Donorbox widgets + PayPal/Venmo/Zelle/Check, handwritten stewardship letter tracking, and 501(c)3 tax receipt modal
  - `/crm/expenses` — `MEDICAL`, `SUPPLIES`, `EXTRA TLC` ledger linked to dogs
  - `/crm/tasks` — Coordinator tasks & care plans
  - `/crm/inbox` — Contact Form messages, Ask Gizmo Q&A queue, Birthday Fundraiser pledges, and Newsletter subscribers
  - `/crm/settings` — Backend status, JSON export/import backup, and demo reset

## Commands

```bash
npm install
npm run api          # Start PostgreSQL-backed REST API on http://127.0.0.1:4592
npm run dev          # Vite dev server (proxies /api -> :4592)
npm run typecheck    # TypeScript check
npm run build        # Production build to dist/
npm start            # Serve BOTH built frontend + PostgreSQL API on http://127.0.0.1:4591
npm run test:api     # Run Playwright PostgreSQL REST API tests
npm run test:e2e     # Run Playwright UI E2E tests (desktop + mobile)
npx playwright test  # Run API + E2E suites together
```

### Multi-Role Accounts & Guided Workflows
- **Roles (`users` table)**: `admin`, `coordinator`, `volunteer`, `foster`, and `pet_parent`.
- **Self-Registration**: `/login` allows anyone to sign up as a `pet_parent` or `volunteer` (`POST /api/auth/register`). Admins manage all roles, accounts, and password resets at `/crm/team`.
- **Member Portal (`/portal`)**: Personalized hub showing active workflows, own applications, own donations, volunteer shift RSVPs, profile editor, and password change.
- **Guided Workflows (`/workflows`, `/portal/workflows`, `/crm/workflows`)**: 6 built-in step-by-step playbooks (Adoption Journey, Fundraising & Donor Stewardship, Foster Placement, Dog Intake & Medical Clearance, Volunteer Onboarding, and S.T.A.Y. / P.A.S.S. Support) readable by anyone and trackable with persisted step checkoffs, notes, and custom staff templates.
- **Internal Team Chat & CRM Q&A (`/crm/chat`, `/portal/chat`)**: Role-scoped channels (`#general`, `#adoption-team`, `#foster-care`, `#volunteers`, `#fundraising`, and staff-only `#crm-ops`), message search, custom staff channels, dog record deep-links (`Ask Team`), and live `@crm` queries backed by PostgreSQL with strict RBAC filtering (non-staff accounts never receive private donor/expense/contact data).
- **Development Demo Accounts** (seeded only outside `NODE_ENV=production`):
  - Admin: `staff@pawsoflarescue.org` / `paws-admin-dev`
  - Coordinator: `care@pawsoflarescue.org` / `paws-coord-dev`
  - Volunteer: `volunteer@pawsoflarescue.org` / `paws-vol-dev`
  - Foster: `foster@pawsoflarescue.org` / `paws-foster-dev`
  - Pet Parent: `parent@pawsoflarescue.org` / `paws-parent-dev`

### Hosting Cheaply With PostgreSQL
1. Create a free PostgreSQL database on **Neon** or **Supabase** (or ~$5/mo Railway Postgres).
2. Set environment variables:
   - `DATABASE_URL=postgres://...` (omit locally to run embedded PGlite under `data/pgdata/`)
   - `CRM_ADMIN_PASSWORD=<strong-password>` (defaults to `paws-admin-dev` outside `NODE_ENV=production`)
   - `SESSION_SECRET=<random-32-byte-hex>` (signs HTTP-only `paws_crm_session` cookie)
   - `DONORBOX_WEBHOOK_SECRET=<optional-hmac-secret>` (verifies `POST /api/webhooks/donorbox`)
   - `ALLOWED_ORIGINS=https://www.pawsoflarescue.org` (comma-separated CORS allowlist)
   - `PUBLIC_SITE_URL=https://www.pawsoflarescue.org` (used in `/api/public/feed.json` & `/api/public/feed.xml`)
   - `PG_SSL_REJECT_UNAUTHORIZED=true` (default `true` for remote Postgres TLS)
   - `SERVE_STATIC=1` and `PORT=4591` (or platform `$PORT`)
3. Run `npm run build && npm start` — schema migrations and initial seed run automatically on boot.

### Key API Endpoints
- **Public**: `GET /api/health`, `GET /api/public/dogs`, `GET /api/public/feed.json`, `GET /api/public/feed.xml`, `GET /api/public/volunteer-shifts`, `POST/DELETE /api/public/volunteer-shifts/:id/rsvp`, `POST /api/public/applications`, `POST /api/public/donations`, `POST /api/public/messages` (rate-limited with honeypot field `website`)
- **Auth**: `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Webhooks**: `POST /api/webhooks/donorbox` (idempotent by Donorbox donation ID + optional HMAC-SHA256)
- **Staff CRM (cookie auth required)**: `/api/crm/*` including `POST /api/crm/dogs/:id/photos` (WebP upload via `multer` + `sharp`), `GET /api/crm/export/donors.csv?year=YYYY`, `expenses.csv`, `contacts.csv`, and volunteer shift management.

## Playwright Test Coverage

- `tests/e2e/home.spec.ts` — 5 homepage bands, CTAs, image decoding, navigation
- `tests/e2e/navigation.spec.ts` — Header pills, all 5 hover dropdowns, Escape handling, mobile drawer, footer link groups, newsletter form validation/submission, 404 route
- `tests/e2e/adopt.spec.ts` — Carousels (`1/9`, `1/5`), lightbox zoom + keyboard arrows/Escape, dog detail prev/next, adoption process page, validated adoption application -> `/thankyou`
- `tests/e2e/foster-volunteer.spec.ts` — Foster page + FAQs + stories, Volunteer collage + carousel, all 10 open roles & detail pages, Virtual Volunteer signup, Volunteer Calendar filters & RSVP
- `tests/e2e/resources-gizmo.spec.ts` — Category filtering, live search, empty state, MP4 tutorial video source check, Ask Gizmo & Subscribe modals
- `tests/e2e/donate-forms.spec.ts` — Main & monthly Donorbox multi-step pledge flows, Contact form, Newsletter opt-in, Birthday Fundraiser pledge
- `tests/e2e/secondary-pages.spec.ts` — S.T.A.Y., P.A.S.S., Apply, Mission, Shop carousel, Success Stories, Donate Compact, Ask Gizmo page, Congratulations, Volunteer Thank You, Features, Foster Sign Up, MuffinFace, Mick Jagger alias
- `tests/e2e/accessibility-responsive.spec.ts` — Crawls all 42 routes on desktop and mobile verifying zero console errors, zero page errors, zero broken images, `<h1>` presence, and zero horizontal overflow
