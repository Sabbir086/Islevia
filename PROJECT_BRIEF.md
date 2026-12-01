# DwipPath — Vespera Edition
## Project Brief & Non-Negotiable Build Specification

**Document status:** Working product specification for the hackathon MVP  
**Project type:** Nature-first island discovery and offline-capable trip-request planner  
**Primary users:** Visitors and Boat Operators  
**Default implementation mode:** Local demo with seeded data and a visible demo role switcher  
**Data policy:** All Vespera destination, route, operator, availability, and condition data are fictional and simulated.

> **Important source note:** The complete Devpost Vespera scenario, official country description, exact wording of its constraints, and submission deadline were not included in the materials available for this brief. The three constraints recorded here—hazardous island travel/weather, seasonal monsoon rain, and unreliable internet—are provisional notes from the project discussion, not a verified quotation from Devpost. Replace or confirm them against the official scenario before submission. Do not invent official scenario language.

---

## 1. Product in one sentence

**DwipPath helps visitors explore Vespera's fictional islands, understand simulated travel conditions, view possible boat routes, and send boat requests—while clearly explaining uncertainty and preserving requests during an internet outage.**

## 2. The problem to solve

Island travel can be difficult to plan when weather changes quickly, monsoon conditions affect routes, and connectivity is unreliable. A visitor needs a simple way to:

1. Discover the available islands and understand what makes each one visually distinctive.
2. Select a destination, travel date, group size, and trip type.
3. inspect the latest *simulated* wind, rainfall, and sea-condition values, including their source and update time.
4. Understand a deterministic advisory and the exact rules/reasons behind it.
5. See a route and send a request to a boat operator.
6. Know whether the request is queued, pending, confirmed, or declined—even when connectivity is interrupted.

DwipPath is a prototype that demonstrates these workflows. It is not a maritime navigation system, weather service, booking marketplace, or safety authority.

## 3. Product goals

### Must achieve

- Make natural landscapes the dominant visual element of the visitor experience.
- Make the first screen understandable without instructions.
- Keep trip discovery and trip planning in one coherent, mobile-first flow.
- Display simulated condition values with a visible source and last-updated timestamp.
- Produce one of four transparent statuses: **Favourable**, **Caution**, **Unfavourable**, or **Cannot assess**.
- Explain every advisory with human-readable reasons and visible rule thresholds.
- Support the Visitor → Pending request → Operator Confirm/Decline → Visitor status journey.
- Work offline for the app shell and previously cached data, show a stale-data warning, and preserve offline-created requests in a local queue.
- Be honest about what is simulated, stale, locally synchronized, or not connected to a real service.

### Nice to have only if all must-haves are complete

- Subtle page transitions and small interaction feedback.
- Optional language-ready content structure.
- A small visual route diagram or map-like route preview built from local data.
- Extra island photography, provided image licensing and attribution are recorded.

## 4. Strict MVP scope — do not expand it

The MVP contains **five capability groups only**:

1. **Seeded destination and route catalogue:** 3–4 fictional islands, routes between them, and seeded boat operators.
2. **Conditions dashboard:** simulated wind, gusts, rainfall, and wave-height values with source and last-updated information. Include calm, monsoon, and storm demo scenarios.
3. **Rule-based advisory:** deterministic classification and visible explanation. Missing or stale required data must produce **Cannot assess**, not a guessed result.
4. **Boat request workflow:** visitors submit a request; an operator confirms or declines; the visitor sees the resulting status.
5. **Offline/PWA behavior:** app-shell caching, cached-data visibility, stale warning, offline request queue, and reconnect handling.

### Explicit non-goals

Do **not** build these in the MVP:

- LLM/AI-generated weather, safety, route, or travel decisions.
- Real weather, tide, marine, map, geocoding, or third-party booking APIs.
- Payments, hotel booking, accommodation search, chat, social feed, or user reviews.
- Admin panel, analytics dashboard, guide/host directory, food/supply ordering, or return-trip coordination.
- Production authentication, account recovery, identity verification, or multi-tenant permissions.
- A claim that an advisory guarantees a safe journey.
- Real-world Bangladesh weather or tide data. Sonadia is an inspiration/reference only; Vespera data remains fictional.

If a feature is not required by the five capability groups, treat it as out of scope unless the official hackathon scenario explicitly requires it.

## 5. Users and roles

### Visitor

A visitor can:

- Browse the fictional islands and their natural highlights.
- Choose an island, date, group size, and trip type (day trip or overnight).
- Inspect simulated conditions, source, freshness, and advisory reasons.
- View a route and eligible seeded boat operators.
- Submit a boat request and track its status.
- See whether a request is queued offline or has entered the local demo operator inbox.

### Boat Operator

A boat operator can:

- See seeded route availability, operating window, and capacity.
- View incoming requests.
- Confirm or decline a request.
- Have the status change reflected in the visitor view.

### Demo role selection

Use a **visible demo role switcher** (Visitor / Boat Operator) rather than Supabase authentication for the initial hackathon build. This is an explicit scope decision: the data is seeded and the prototype has no real backend. Persist local demo state in browser storage/IndexedDB so the two roles can demonstrate the same local request record on the same browser/device.

Do not describe the role switcher as secure authentication. Do not claim that two separate devices share state.

## 6. Primary visitor journey

1. Visitor opens the homepage and sees a large, beautiful Vespera landscape image with a clear destination-discovery message.
2. Visitor browses 3–4 island cards and selects one.
3. Visitor chooses date, group size, and trip type.
4. The page presents route options and a conditions panel.
5. The panel shows simulated values, source, update time, advisory status, reasons, and a short safety disclaimer.
6. Visitor selects a seeded operator and submits a boat request.
7. The initial status is **Pending** when online, or **Queued offline** when offline.
8. Visitor switches to Boat Operator demo mode; the operator confirms or declines.
9. Visitor returns to Visitor mode and sees the same updated status.
10. If conditions change from Calm to Monsoon/Storm, the advisory and visible explanation update immediately. A previously submitted request remains a request; do not silently rewrite its status.

## 7. Advisory behavior and safety language

The advisory engine must be a pure, deterministic function, separate from UI components.

### Required input fields

- Sustained wind speed (knots)
- Wind gust speed (knots)
- Rainfall rate (mm/hour)
- Wave height (metres)
- Condition timestamp
- Source label

### Required output

- Status: `favourable | caution | unfavourable | cannot_assess`
- One or more reason codes
- Human-readable explanation(s)
- Threshold/policy values used
- Assessment timestamp or evaluation context

### Classification principles

- Missing, invalid, or stale required data must result in **Cannot assess**.
- Do not substitute zeros or guess missing values.
- If data is fresh and a hard-stop threshold is met, return **Unfavourable**.
- If data is fresh, no hard-stop threshold is met, and at least one caution threshold is met, return **Caution**.
- Return **Favourable** only when every required value is present, valid, fresh, and below all caution thresholds.
- Keep thresholds in a named configuration/policy file, not scattered across components.
- The thresholds used in this prototype are **demo-only illustrative values**, not certified marine safety limits. They must be visibly labelled as such.
- Do not use words such as “safe”, “guaranteed safe”, or “approved to sail”. Prefer: “Conditions appear favourable under this demo rule set” and “This is not a safety clearance. Follow local authorities and the boat operator.”

### Provisional demo thresholds

The following initial thresholds are only a consistent test fixture so the build can proceed. They are not derived from an official Vespera scenario or any maritime standard. Keep them configurable and easy to replace after reviewing the official scenario.

| Metric | Caution at or above | Unfavourable at or above |
|---|---:|---:|
| Sustained wind | 15 knots | 25 knots |
| Gusts | 20 knots | 32 knots |
| Rainfall | 5 mm/hour | 20 mm/hour |
| Wave height | 1.2 metres | 2.5 metres |
| Maximum data age | More than 3 hours → Cannot assess | More than 3 hours → Cannot assess |

**Priority:** required data validation/freshness → hard-stop thresholds → caution thresholds → favourable. If data is stale or incomplete, return Cannot assess even if an old value looked hazardous; show the last-known values and a clear stale warning without presenting them as current.

## 8. Offline behavior and truthfulness

Offline behavior is a core product feature, not a visual decoration.

### Required

- A web app manifest and installable app metadata.
- A service worker that caches the app shell and selected static assets.
- A cached snapshot of the latest locally available island/route/condition data.
- A persistent, visible online/offline indicator.
- A timestamped stale-data warning whenever cached data is being shown or freshness exceeds the policy.
- An IndexedDB-backed request queue (or an equally durable browser storage implementation).
- Reconnect handling that processes queued items in order and prevents duplicate local requests.
- Clear states: `Queued offline`, `Pending`, `Confirmed`, `Declined`, and `Sync failed` where applicable.

### Critical backend limitation

There is **no real backend/API in this MVP**. Therefore reconnect “sync” can only move an offline request from the local queue into the **same browser's local demo operator inbox**. It is not transmitted to a real boat operator, does not synchronize across devices, and does not create a real reservation. The UI and README must say this plainly. Never label this as a live network booking or server sync.

If an actual backend is later added, the local queue can be adapted to submit requests to that service. That is future work, not part of the current MVP.

## 9. Nature-first visual direction

The supplied UI direction is adopted as the visual standard, adapted to DwipPath's narrow MVP scope. The interface should feel like an immersive island-discovery experience, not a generic admin dashboard.

### Creative principles

- Natural landscape photography is the visual hero.
- Use a premium editorial travel aesthetic: cinematic landscapes, strong typography, generous whitespace, and simple interactions.
- Take inspiration from high-quality travel storytelling and simple product usability without copying any brand or layout.
- Prefer a small number of memorable sections over a long template homepage.
- Images must be relevant to the fictional destination being described. Since Vespera is fictional, label destination content as a demo world and do not imply that illustrative photographs are verified photographs of actual Vespera locations.

### Recommended homepage hierarchy

1. **Navigation:** DwipPath identity; Explore; Plan a Trip; Conditions; My Requests; visible demo role switcher. Keep links limited and clear.
2. **Cinematic hero:** one high-quality natural landscape image; headline such as “Find your way to Vespera’s wild islands”; one short supporting sentence; compact destination/date/party search entry point.
3. **Featured islands:** 3–4 large image-led cards with island name, one-line natural highlight, and a clear “Explore island” action.
4. **Plan your journey:** a short, staged trip form for destination, date, group size, and day/overnight trip type.
5. **Conditions & advisory:** visually prominent status, metric values, source/time, reasons, visible demo-rule note, and non-guarantee disclaimer.
6. **Route preview:** simple route line/stop sequence with estimated demo duration only if seeded; never invent live travel times.
7. **Boat request / request status:** concise request action and a clearly labelled status tracker.
8. **Footer:** prototype disclaimer, simulated-data notice, and brief project identity.

Do not add separate Experiences, Gallery, About, hotel, booking marketplace, or review sections merely to fill space. Add them only if the official scenario requires them or the core experience needs them.

### Color system

Use the supplied nature-inspired palette consistently:

- Forest Green: `#14532D` — primary actions and strong accents.
- Emerald Green: `#16A34A` — secondary emphasis.
- Fresh Lime: `#84CC16` — restrained highlight only.
- Natural White: `#FAFCF8` — main background.
- Soft Green: `#F0F7EF` — subtle surfaces.
- Deep Charcoal: `#17251D` — primary text.

Use color with accessible contrast. Status must never be communicated by color alone; pair each status with a label, icon, and explanation.

### Component and layout guidance

- Rounded corners should be consistent and restrained.
- Use subtle borders/shadows, not heavy card chrome.
- Use image overlays only when needed for text contrast.
- Keep one dominant CTA per section.
- Use readable type sizes and line lengths.
- Make interactive targets comfortably large on touch screens.
- Avoid excessive gradients, animation, parallax, and decorative widgets.
- Use a responsive image layout; do not merely shrink the desktop composition.

### Photography rules

- Prefer high-resolution, realistic landscapes: islands, beaches, mangroves, forests, hills, rivers, waterfalls, and sea viewpoints.
- Use checked-in local assets for reliability and offline behavior.
- Verify the image license/terms and record source/creator/attribution in the project README or an asset credits file.
- Do not hotlink unstable image URLs as the only source.
- Do not reuse the same image across every island card.
- Do not claim an illustrative image is an exact photograph of a fictional place.
- Provide descriptive alt text; use empty alt text only for purely decorative imagery.
- If licensed imagery is not available, use a deliberate local placeholder with the island name rather than a broken image.

## 10. UX and accessibility requirements

- Mobile-first layouts for phone, tablet, laptop, and desktop.
- Navigation is understandable on first visit.
- Forms ask only the required questions and show inline validation.
- The selected island, date, party size, and trip type remain visible in the plan summary.
- Loading, empty, error, offline, stale, and success states are designed—not left blank.
- Keyboard focus is visible; semantic buttons/links and form labels are used.
- Images have meaningful alt text.
- Text/background contrast should meet WCAG 2.1 AA where practical.
- Do not rely on hover for essential actions.
- Status badges use text + icon + color.
- Explain “Cannot assess” in plain language.
- If bilingual support is not completed, use concise, plain English consistently. Do not ship a half-translated interface.

## 11. Technical direction

Use the existing repository/framework if one already exists. For a new project, the preferred baseline is:

- Next.js App Router
- TypeScript with strict checking
- Tailwind CSS
- React components separated by feature/domain
- Local seeded TypeScript/JSON data
- Pure TypeScript advisory engine with automated tests
- IndexedDB for offline request queue and persistent demo state
- A small, custom service worker and web app manifest; avoid unnecessary PWA dependencies
- Vercel-compatible build/deployment

Avoid introducing a database, API server, state-management library, UI kit, animation library, map SDK, or auth provider unless there is a demonstrated need. Prefer native browser APIs and small components.

### Suggested folder structure

```text
src/
  app/
    page.tsx
    layout.tsx
    globals.css
    manifest.ts              # or public/manifest.webmanifest, choose one approach
    explore/
    requests/
    operator/
  components/
    layout/
    islands/
    trip-planner/
    conditions/
    routes/
    requests/
    operator/
    ui/
  data/
    islands.ts
    routes.ts
    operators.ts
    conditions.ts
  domain/
    advisory/
      policy.ts
      evaluate-advisory.ts
      types.ts
    requests/
      request-types.ts
      request-service.ts
  lib/
    storage/
    offline/
    utils/
  tests/
public/
  images/
  icons/
  sw.js
```

This is a suggested structure, not a requirement to create empty folders. Keep the structure as small as the actual codebase allows.

## 12. Data integrity and naming

- Every demo entity must be labelled as fictional/simulated in seed data or its surrounding documentation.
- Use stable IDs, not array indexes, as entity references.
- Store units in field names or metadata (for example, `windKnots`, `rainfallMmPerHour`, `waveHeightMetres`).
- Store timestamps as ISO 8601 strings.
- Store request status as a constrained union/enum.
- Keep route stops ordered.
- Validate group size against the selected operator's seeded capacity.
- Never create a real-looking external contact number or claim an operator is real.

## 13. Required demo scenarios

### Scenario A — Calm

- Visitor selects a seeded island, a date, and a group size.
- Conditions are fresh and within favourable demo thresholds.
- Advisory displays Favourable with its rationale.
- Visitor submits a request; request becomes Pending.
- Operator confirms it; visitor sees Confirmed.

### Scenario B — Monsoon / Storm

- Demo controls switch the simulated condition profile.
- Advisory updates deterministically to Caution or Unfavourable based on the configured test data.
- The interface explains which metric crossed which threshold.
- If required data is stale or missing, show Cannot assess instead of guessing.

### Scenario C — Offline and reconnect

- Load the app and data while online.
- Switch the browser to offline mode.
- Cached content remains visible with a clear offline/stale notice.
- Submit a request; it is saved as Queued offline.
- Restore connectivity; queue processing moves it into the local demo operator inbox as Pending.
- Operator confirms or declines; visitor sees the resulting status.
- The UI must disclose that this is local demo synchronization only.

## 14. Definition of Done for the whole MVP

The project is complete only when:

- All five capability groups work in the same coherent experience.
- 3–4 fictional islands, route data, seeded operators, and three weather profiles exist.
- Advisory logic is isolated, tested, transparent, and returns Cannot assess for missing/stale data.
- Visitor and Boat Operator workflows work with stable, persisted local demo state.
- Offline app shell/cache and the queued-request workflow survive a reload.
- The interface is responsive and accessible enough for a live judging demo.
- There are no broken links, obvious console errors, or broken images.
- A fresh production build succeeds.
- README and submission materials truthfully describe all simulation and backend limitations.
- The official Vespera scenario and constraints have been checked against the original Devpost text before final submission.

## 15. AI coding-agent operating rules

For every implementation step, the coding agent must:

1. Read this file completely before editing.
2. Read only the single step file assigned for the current step.
3. Inspect the current repository before changing anything.
4. Preserve existing work and conventions; do not overwrite user work unnecessarily.
5. Implement only the assigned step and its acceptance criteria.
6. Avoid feature creep and avoid speculative dependencies.
7. Run the checks listed in the step file and report exact commands/results.
8. List changed files and explain important decisions.
9. Never claim a test, deployment, sync, API, or feature succeeded unless it was actually verified.
10. Stop at the end of the step and wait for human review/commit before moving on.

## 16. Official scenario verification — required before submission

Complete this table from the original Devpost page. Until then, use the provisional notes only:

| Item | Current project note | Official Devpost text / verified value |
|---|---|---|
| Vespera setting/country description | Not provided in the source uploaded here | **TO VERIFY** |
| Hazardous weather / island travel constraint | Mentioned in project notes | **TO VERIFY exact wording** |
| Seasonal/monsoon rainfall constraint | Mentioned in project notes | **TO VERIFY exact wording** |
| Weak/unreliable connectivity constraint | Mentioned in project notes | **TO VERIFY exact wording** |
| Required theme selection | Not confirmed | **TO VERIFY** |
| Official deadline and timezone | Not provided | **TO VERIFY** |
| Required submission assets/format | Checklist in project notes; official rules not attached | **TO VERIFY** |

Do not state that DwipPath satisfies all Devpost requirements until this table is completed.

## 17. Time allocation guidance

Because the official deadline is unknown, do not invent calendar dates. Allocate the available time approximately as follows:

- Steps 1–2: first 20% (foundation and seed data)
- Steps 3–6: next 55% (advisory, user workflows, offline behavior)
- Steps 7–9: final 25% (polish, end-to-end QA, submission)
- Reserve at least 10–15% of total available time for the demo video and submission.

After Step 5, do not add new product features. After Step 6, focus on stability, usability, and proof.

---

**Final product principle:** Show the beauty of Vespera, but never hide uncertainty. A beautiful interface is useful only when the information and system behavior remain honest.
