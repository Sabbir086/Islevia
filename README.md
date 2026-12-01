# Islevia — Sonadia Island Discovery & Trip Planner

![Islevia logo](./public/branding/islevia-logo.png)

> **Discover Beyond the Shore.**  
> Islevia is an offline-capable island discovery and trip-planning platform designed to make coastal exploration more informed and accessible—focused on **Sonadia Island, Bangladesh**.

> **Data & Safety Notice:** Unverified directional site records (`is_verified = false`) are explicitly marked as **Draft · Pending verification** until confirmed with local sources. No live Sonadia marine weather feed is connected yet (`Live conditions unavailable` → `Cannot assess`); demo condition profiles are clearly labelled as simulated and are **not** certified maritime safety clearances.

---

## Key Features

1. **Single-Destination Sonadia Discovery (`/` & `/sonadia`):** Informational landing page introducing Sonadia Island and dedicated `/sonadia` overview.
2. **Directional Site Pages (`/sonadia/north`, `/sonadia/south`, `/sonadia/east`, `/sonadia/west`):** Separate detail pages for each side of Sonadia Island with data-driven views/attractions (`Beach View`, `Forest View`, `Hill View`, `Other`) and related local providers.
3. **Verified Local Providers Directory (`/providers`):** Public directory of verified boat operators, tour guides, tent/camping providers, and accommodations with filter controls and supplied phone/WhatsApp links.
4. **Password-Free Trip Inquiry (`/plan` & `POST /api/inquiries`):** Visitors submit site-level or provider-specific quote/trip inquiries without creating an account, receiving a cryptographically random reference code (`ISL-YYYYMMDD-XXXXXXXXXXXX`).
5. **Secure Reference-Code Lookup (`/requests` & `GET /api/inquiries?ref=...`):** Looks up non-private status metadata via `get_inquiry_status_by_reference` RPC without exposing visitor names, phone numbers, or messages.
6. **Transparent Conditions & Advisory (`/conditions`):** Deterministic 4-status advisory engine (`Favourable`, `Caution`, `Unfavourable`, `Cannot assess`) defaulting to `Live conditions unavailable` (`Cannot assess`) plus clearly labelled demo simulation profiles.
7. **Offline-First PWA & IndexedDB Sync:** Service Worker app-shell caching (`public/sw.js`), offline catalog caching (`islevia_sonadia_catalog_db`), and durable inquiry queue (`islevia_sonadia_inquiries_db`) with automatic reconnect sync.

---

## Tech Stack & Architecture

Verified against [package.json](./package.json):

- **Framework:** Next.js `16.4.6` (App Router, `src/` directory, `@/*` alias)
- **UI & Language:** React `19.3.0`, TypeScript `^5` (`strict: true`)
- **Styling:** Tailwind CSS `4.3.3` + `@tailwindcss/postcss`
- **Database:** Supabase (`@supabase/supabase-js`) with PostgreSQL Row Level Security (RLS)
- **Offline Storage & PWA:** IndexedDB + `localStorage` fallback, custom Service Worker (`public/sw.js`), Next.js `manifest.ts`
- **Testing & Linting:** Node.js built-in test runner (`node --test`), ESLint `^9` (`eslint-config-next`)

---

## Local Setup & Supabase Configuration

### 1. Install Dependencies

```bash
npm install
```

### 2. Create & Migrate Supabase Project

Run the SQL migrations in your **Supabase Dashboard → SQL Editor** in this exact order:

1. [supabase/migrations/0001_sonadia_schema.sql](./supabase/migrations/0001_sonadia_schema.sql) — Tables (`destinations`, `destination_sites`, `site_views`, `local_providers`, `provider_services`, `trip_inquiries`), constraints, RLS policies, and `get_inquiry_status_by_reference` RPC.
2. [supabase/migrations/0002_sonadia_initial_draft_sites.sql](./supabase/migrations/0002_sonadia_initial_draft_sites.sql) — Inserts `Sonadia Island` and the 4 draft directional sites (`north`, `south`, `east`, `west`).
3. [supabase/migrations/0003_grant_public_table_privileges.sql](./supabase/migrations/0003_grant_public_table_privileges.sql) — Grants least-privilege `SELECT` on catalog tables and `INSERT` on `trip_inquiries` to `anon` / `authenticated`.

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and add your public Supabase credentials (never commit `.env.local` or use a `service_role` key in frontend code):

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-or-publishable-key
```

---

## Development, Testing & Production Commands

```bash
npm run dev         # Start local development server (http://localhost:3000)
npm test            # Compile and run 40 automated unit & integration tests
npm run typecheck   # Run TypeScript strict check (tsc --noEmit)
npm run lint        # Run ESLint checks
npm run build       # Create production build (next build --webpack)
npm run start       # Serve production build locally
```

---

## PWA & Offline Behavior

- **Service Worker (`public/sw.js`, `islevia-shell-v4`):** Precaches `/`, `/sonadia`, `/sonadia/{north,south,east,west}`, `/conditions`, `/providers`, `/plan`, `/requests`, `/manifest.webmanifest`, logo, and icons. Uses network-first with cached fallback for navigation and cache-first for static assets.
- **Offline Catalog Cache (`islevia_sonadia_catalog_db`):** Saves the latest published destination, sites, views, and providers with a `cachedAt` timestamp and displays an offline stale-data banner when disconnected.
- **Offline Inquiry Queue (`islevia_sonadia_inquiries_db`):** Stores offline inquiries with a client-generated `idempotencyKey` and syncs automatically on `online` events through `POST /api/inquiries` with explicit states: `Queued offline`, `Submitting`, `Submitted`, `Failed`, and `Needs attention`.

---

## Current Limitations & Unverified Data

- **Unverified directional content:** The 4 directional sites (`North Side`, `South Side`, `East Side`, `West Side`) are currently marked `is_verified = false` pending verified local descriptions, access notes, coordinates, and Sonadia photographs.
- **No live weather feed:** `/conditions` defaults to `Live conditions unavailable` (`Cannot assess`) until a verified weather/marine API is authorized.
- **No login / provider dashboard in this phase:** Visitors submit inquiries without login; provider confirmation/management is outside this phase.
- **Single-instance API rate limit:** `/api/inquiries` uses an in-memory per-IP limiter; edge/WAF rate limiting is recommended for multi-instance production hosting.
- **Manual browser QA:** Automated tests (`40/40`), typecheck, lint, build, and live Supabase RLS checks passed; interactive browser DevTools offline/responsive walkthroughs should be run before final public launch.

---

## Deployment (Vercel)

1. Push the repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new) (`npm run build`, `.next` output).
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in **Project Settings → Environment Variables**.
4. Deploy and verify `/`, `/sonadia`, `/providers`, `/plan`, `/requests`, and `/conditions`.
