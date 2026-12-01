# Islevia — Smart Island Discovery & Weather-Aware Trip Planner

![Islevia logo](./public/branding/islevia-logo.png)

> **Discover Beyond the Shore.**  
> Islevia is an offline-capable island discovery and trip-planning platform designed to make coastal exploration more informed and accessible.

> **Simulated Prototype Notice:** All Vespera islands, harbours, routes, boat operators, and weather/sea-state conditions in this repository are **fictional and simulated**. Advisory thresholds are **illustrative demo values only**, not a certified maritime safety standard. There is **no real backend, live weather API, or cross-device server sync** in this MVP. *(Note: This project was formerly developed under the working title DwipPath; internal storage keys `dwippath_vespera_db` and `dwippath.vespera.*` are preserved for backward compatibility.)*

---

## Problem Statement

Island travel planning breaks down when weather shifts rapidly, seasonal monsoon squalls affect crossings, and mobile connectivity drops. Visitors need a clear, nature-first way to discover islands, inspect condition data with its source and freshness, understand *why* an advisory was issued, and submit boat requests without losing their request when offline.

*(Note: Official Devpost Vespera scenario wording, theme, and deadline remain tracked in [docs/SCENARIO_VERIFICATION.md](./docs/SCENARIO_VERIFICATION.md) pending final verification.)*

---

## What Islevia Does (MVP Scope)

1. **Seeded Destination & Route Catalogue:** 4 fictional Vespera islands (`Niltir`, `Mossreach`, `Tideglass`, `Rainhaven`), 1 mainland departure harbour (`Vespera Mainland Landing`), 4 ordered routes, and 3 demo boat operators.
2. **Simulated Conditions Dashboard:** Displays sustained wind (`knots`), wind gusts (`knots`), rainfall (`mm/hour`), and wave height (`metres`) with source label, observation timestamp, and interactive demo controls (`Calm`, `Monsoon`, `Storm`, `Stale / Missing`).
3. **Deterministic Rule-Based Advisory Engine:** Pure TypeScript evaluator producing `Favourable`, `Caution`, `Unfavourable`, or `Cannot assess`, paired with human-readable reasons and a **"Why this result?"** rule breakdown. Missing or stale (> 3 hours) data always returns `Cannot assess`.
4. **Visitor ↔ Boat Operator Request Workflow:** Visitors submit requests (`Pending` online, `Queued offline` offline); switching to **Boat Operator** via the visible Demo Role Switcher lets an assigned operator **Confirm** or **Decline** pending requests with full status history.
5. **Offline-Capable PWA & Local Queue:** Web App Manifest, Service Worker app-shell/asset caching, persistent Online/Offline indicator, stale-data warnings, and an IndexedDB request queue that processes queued items once into the same browser's local demo operator inbox on reconnect.

---

## Key User Journeys

- **Visitor:** Browse hero & island cards → select an island, route, date, group size, trip type (`Day trip` / `Overnight`), and seeded operator → inspect simulated conditions & **"Why this result?"** → submit request → track status in **My Requests** (`Pending`, `Queued offline`, `Confirmed`, `Declined`, `Sync failed`).
- **Boat Operator (Demo Role Switcher):** Switch role to **Boat Operator** → choose one of the 3 seeded operators → view vessel capacity, routes, and incoming requests → **Confirm** or **Decline** `Pending` requests (duplicate/conflicting decisions are blocked).

---

## Tech Stack

Verified against [package.json](./package.json):

- **Framework:** Next.js `16.4.6` (App Router, `src/` directory, `@/*` alias)
- **UI & Language:** React `19.3.0`, TypeScript `^5` (`strict: true`)
- **Styling:** Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`)
- **Linting:** ESLint `^9` (`eslint-config-next`)
- **Testing:** Node.js built-in test runner (`node --test` compiled via `tsconfig.test.json`)
- **Offline Storage & PWA:** Native Browser IndexedDB + `localStorage` fallback, custom Service Worker (`public/sw.js`), Next.js `manifest.ts`

---

## Project Structure

```text
src/
  app/
    layout.tsx              # Root metadata, Open Graph, Twitter, viewport themeColor
    page.tsx                # Entry page rendering VisitorExperience
    globals.css             # Islevia nature-first palette tokens
    manifest.ts             # Web App Manifest (/manifest.webmanifest)
  components/
    layout/                 # SiteHeader (Islevia logo, Demo Role Switcher, Online/Offline pill), SiteFooter
    islands/                # HeroSection, FeaturedIslandsSection
    trip-planner/           # TripPlannerSection
    conditions/             # ConditionsAdvisorySection
    routes/                 # RoutePreviewSection
    requests/               # MyRequestsSection
    operator/               # OperatorWorkspace
    ui/                     # BrandLogo, SafeImage, RequestStatusBadge
    VisitorExperience.tsx   # Client state & offline/sync coordinator
  data/                     # Fictional islands, harbours, routes, operators, condition profiles
  domain/
    advisory/               # Pure policy, evaluateAdvisory(), and UI handoff summary
    requests/               # BoatRequest types, create/decide/sync domain functions
  lib/
    storage/                # IndexedDB (dwippath_vespera_db) + localStorage migration/fallback
    offline/                # Queue processor (idempotency lock) & Service Worker registration
  tests/                    # Automated unit & integration tests (34 tests)
public/
  sw.js                     # Versioned app-shell & asset caching Service Worker (islevia-shell-v1)
  branding/                 # Islevia logo (islevia-logo.png)
  icons/                    # App icons (SVG)
  images/                   # Hero & island landscape .webp + .svg assets
docs/
  SCENARIO_VERIFICATION.md  # Official Devpost scenario verification checklist
  DEMO_AND_SUBMISSION.md    # Demo script, Devpost draft, AI & asset disclosures
```

---

## Local Setup, Development & Testing

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Quality, Test & Build Commands

```bash
npm test            # Compile and run 34 unit & integration tests (node --test)
npm run typecheck   # Run TypeScript strict check (tsc --noEmit)
npm run lint        # Run ESLint checks
npm run build       # Create production build (next build --webpack)
npm run start       # Serve production build locally (recommended for PWA/SW testing)
```

*(Note: `package.json` uses `next build --webpack` for reliable production builds in this environment.)*

---

## Advisory Logic & Illustrative Thresholds

The advisory engine ([src/domain/advisory/evaluate-advisory.ts](./src/domain/advisory/evaluate-advisory.ts)) is pure and deterministic—it does **not** use an LLM or external weather API. Thresholds live in [src/domain/advisory/policy.ts](./src/domain/advisory/policy.ts):

| Metric | Caution (`>=`) | Unfavourable (`>=`) |
|---|---:|---:|
| Sustained wind | `15` knots | `25` knots |
| Wind gusts | `20` knots | `32` knots |
| Rainfall | `5` mm/hour | `20` mm/hour |
| Wave height | `1.2` metres | `2.5` metres |
| Max observation age | `> 180` min (3 hours) → `Cannot assess` | `> 180` min (3 hours) → `Cannot assess` |

---

## Offline Architecture & Local-Only Limitation

- **Service Worker (`public/sw.js`):** Pre-caches `/`, `/manifest.webmanifest`, `/branding/islevia-logo.png`, icons, and local `.webp` landscape visuals (`islevia-shell-v1`); uses network-first with cached `/` fallback for navigation and cache-first for static assets (`islevia-runtime-v1`).
- **IndexedDB (`dwippath_vespera_db` v1):** Stores `requests`, `syncQueue` (with `idempotencyKey`), and `cachedSnapshot` metadata, migrating any legacy `localStorage` records automatically.
- **Local-Only Sync Limitation:** Because this MVP has no backend, reconnect synchronization moves `Queued offline` requests into the **same browser's local demo operator inbox** as `Pending`. It does **not** send requests to real boat operators or synchronize across devices.

---

## Known Limitations & Future Work

- **Simulated world only:** All islands, routes, operators, and weather profiles are fictional (`Sonadia` served only as an inspiration reference; no real-world Sonadia weather/tide data is used).
- **Single-browser demo state:** Switching Visitor/Operator roles demonstrates the shared local IndexedDB record on one device; it is not authentication.
- **Manual browser QA pending:** Automated unit/integration tests (`34/34`), typecheck, lint, and production build pass; interactive browser DevTools offline reload and multi-viewport checks require manual verification in Chrome.
- **Future work:** Real backend API, operator authentication, live marine weather feeds, and cross-device push notifications.

---

## AI Tooling & Asset Credits

- **AI Development Disclosure:** Assisted by Antigravity / Gemini coding agent for planning, TypeScript/React implementation, test authoring, and documentation review. **The Islevia application itself does not use AI/LLMs** for weather, routing, or advisory decisions.
- **Third-Party Libraries:** `next`, `react`, `react-dom`, `tailwindcss`, `@tailwindcss/turbopack`, `typescript`, `eslint`, `eslint-config-next`.
- **Visual Assets:** Supplied `islevia-logo.png` in `public/branding/`, local `.webp` island/hero photography in `public/images/`, and SVG icons in `public/icons/`.
