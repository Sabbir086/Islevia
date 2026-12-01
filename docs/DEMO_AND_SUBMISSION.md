# Islevia — Demo Script & Devpost Submission Draft

> **Submission Status:** Draft prepared from implemented and verified code. Items marked `TO VERIFY FROM OFFICIAL DEVPOST SCENARIO` must be checked against the official Devpost page before submitting.

---

## 1. Devpost Submission Draft

### Project Name
**Islevia — Smart Island Discovery & Weather-Aware Trip Planner** *(Vespera Edition)*

### Tagline
**Discover Beyond the Shore.**

### Project Summary
Islevia is an offline-capable island discovery and trip-planning platform designed to make coastal exploration more informed and accessible. In this Vespera Edition prototype, visitors explore fictional islands, review simulated travel conditions, understand transparent rule-based advisories, and send boat requests to a local demo operator workflow.

### What It Does
- Presents 4 fictional Vespera island destinations (`Niltir`, `Mossreach`, `Tideglass`, `Rainhaven`) and 4 seeded routes from `Vespera Mainland Landing`.
- Shows simulated sustained wind, gusts, rainfall, and wave-height values with source labels and timestamps.
- Evaluates conditions using a pure, deterministic rule engine with four outcomes: **Favourable**, **Caution**, **Unfavourable**, and **Cannot assess** (never guessing when data is missing or > 3 hours old).
- Lets visitors create boat requests (`Pending` online, `Queued offline` offline) and lets a demo operator **Confirm** or **Decline** them via a visible **Demo Role Switcher**.
- Caches the app shell and local visuals with a Service Worker and persists requests and an idempotent sync queue in IndexedDB.

### How It Was Built
Built with Next.js (App Router), React, TypeScript (strict), and Tailwind CSS. The advisory engine is a pure TypeScript rule evaluator with zero LLM or external weather API calls. Offline resilience uses a custom Service Worker (`public/sw.js`), Web App Manifest (`src/app/manifest.ts`), and IndexedDB (`dwippath_vespera_db`, retained for compatibility) that synchronizes queued offline requests into the same browser's local demo operator inbox.

### Scenario Connection
- *Provisional notes from project brief (verify exact official wording before submission):*
  - Hazardous weather / island travel → Addressed by the deterministic 4-status advisory engine and **"Why this result?"** threshold breakdown.
  - Seasonal monsoon rainfall → Addressed by the `Calm`, `Monsoon`, `Storm`, and `Stale / Missing` condition profiles.
  - Weak / unreliable connectivity → Addressed by Service Worker app-shell caching, persistent Online/Offline indicator, stale-data warnings, and IndexedDB offline request queue.
- *Official Devpost wording / theme / deadline:* `TO VERIFY FROM OFFICIAL DEVPOST SCENARIO`

### Limitations
All Vespera entities and conditions are fictional and simulated. Advisory thresholds are illustrative demo values, not a maritime safety standard or safety clearance. Boat requests are local browser demonstrations, not real reservations, and do not synchronize across devices.

---

## 2. Demo Video Walkthrough (Target: 2–3 Minutes)

1. **0:00–0:20 — Problem & Setting:** Introduce **Islevia** (*Discover Beyond the Shore.*) for Vespera's fictional islands (mentioning the three provisional challenges: weather risk, monsoon conditions, and unreliable connectivity).
2. **0:20–0:45 — Explore & Plan:** Show the hero landscape, browse the 4 island cards, select **Niltir**, and set date, party size (`2`), and **Day trip**.
3. **0:45–1:15 — Simulated Conditions & Deterministic Advisory:** Show the **SIMULATED** badge, source/time, and **Calm** (`Favourable`). Switch to **Monsoon** (`Caution`) and **Storm** (`Unfavourable`), open **"Why this result?"**, then switch to **Stale / Missing** (`Cannot assess`). State clearly that thresholds are illustrative demo rules, not real maritime guidance.
4. **1:15–1:45 — Visitor ↔ Boat Operator Workflow:** Submit a request (`Pending`), switch to **Boat Operator** via the header role switcher, **Confirm** the request, and switch back to **Visitor** to show **Confirmed** and its status history.
5. **1:45–2:25 — Offline Queue & Local Reconnect Sync:** *(Complete manual browser DevTools check before recording)* Switch DevTools Network to **Offline**, reload the app, show the Offline banner and cached stale notice, submit a request (`Queued offline`), reload offline to show durability, restore **Online**, and show it enter the same-device operator inbox as `Pending` once. State clearly this is local same-browser sync, not a remote server.
6. **2:25–2:45 — Tech Stack & Disclosures:** Summarize Next.js/TypeScript/Tailwind/IndexedDB/SW, simulated data, and AI coding assistant disclosure.

---

## 3. Pre-Submission Checklist
- [ ] Verify official Devpost scenario wording, theme, and deadline in `docs/SCENARIO_VERIFICATION.md`.
- [ ] Complete manual Chrome DevTools offline + responsive (`360px`–`1440px`) walkthrough.
- [ ] Capture real screenshots of the running app if required by Devpost.
- [ ] Record 2–3 minute demo video matching the script above.
- [ ] Verify public GitHub repository link and (if deployed) live URL from a clean browser session.
