# STEP 2 — Fictional Vespera Data Model & Seed Dataset

**Goal:** Add a small, internally consistent, clearly simulated dataset for islands, routes, operators, and three weather/condition profiles.

**Read first:** `PROJECT_BRIEF.md` in full.  
**Previous step:** Step 1 must be reviewed and committed.  
**Expected result:** Typed, validated seed data for 3–4 islands, routes, operators, and Calm/Monsoon/Storm conditions.

---

## 1. Agent instruction

Inspect the actual repository and follow its structure. Implement only the data/domain foundation described below. Do not build pages, advisory classification, booking behavior, operator workflow, or offline behavior in this step.

Every entity and condition must be marked or documented as fictional/simulated. Vespera is a fictional setting. Sonadia may be mentioned only as an inspiration reference; do not copy real Sonadia facts into Vespera data.

## 2. Data entities to create

Use TypeScript types/interfaces and stable IDs. Keep the model small and avoid unnecessary abstraction.

### A. Island

Recommended fields:

- `id: string`
- `slug: string`
- `name: string`
- `regionLabel: string` (fictional area/archipelago label)
- `shortDescription: string`
- `naturalHighlights: string[]`
- `categoryTags: string[]`
- `heroImage: string` (local public asset path or a deliberate placeholder path)
- `imageAlt: string`
- `isFictional: true`

Create 3–4 islands. Suggested temporary names are **Niltir**, **Mossreach**, **Tideglass**, and **Rainhaven**. These names are illustrative and can be renamed after reviewing the official Vespera scenario. Give each island a distinct visual identity; do not repeat the same description or image path for every card.

### B. Route

Recommended fields:

- `id: string`
- `name: string`
- `originId: string`
- `destinationId: string`
- `stops: string[]` (ordered island/harbour IDs)
- `durationMinutes: number` (demo estimate only, if included)
- `routeNote: string`
- `isFictional: true`

Create at least 3 plausible seeded routes. Validate that every stop and destination ID exists. Do not invent a real navigation coordinate or a real-world safe passage.

### C. Boat operator

Recommended fields:

- `id: string`
- `displayName: string` (fictional display identity)
- `routeIds: string[]`
- `capacity: number`
- `availableSlots` or a small availability structure
- `availabilityNote: string`
- `isDemoOperator: true`

Use 2–3 fictional operators. Do not include real phone numbers, email addresses, personal names of real people, or claims of actual service.

### D. Condition profile

Create three profiles:

- `calm`
- `monsoon`
- `storm`

Each profile should provide, for each relevant route or destination:

- `windKnots`
- `gustKnots`
- `rainfallMmPerHour`
- `waveHeightMetres`
- `observedAt` (ISO timestamp or a well-defined generated-at field)
- `sourceLabel`, e.g. `Vespera demo simulation — Calm profile`
- `scenarioId`
- `isSimulated: true`

Use values that exercise all three advisory outcomes in the next step. Also include at least one deliberately stale and/or incomplete fixture to test `Cannot assess`. Do not rely on a fixed historical timestamp that will become stale immediately; design the timestamp strategy so demo freshness can be controlled and tested deterministically.

## 3. Dataset design guidance

- A single source file per entity group is sufficient (`islands.ts`, `routes.ts`, `operators.ts`, `conditions.ts`).
- Export immutable arrays/objects with explicit types.
- Use field names that include measurement units.
- Store timestamps as ISO 8601 strings.
- Keep status values constrained; avoid free-form spellings.
- Keep route references valid.
- Keep operator route references valid.
- Keep party capacity realistic within the fictional dataset.
- Give every scenario a clear display label and a short explanation.
- Make all test data deterministic. If a generated timestamp is needed, inject `now` at the point of use rather than mutating the seed data unpredictably.

### Demo profile behavior

The three profiles should intentionally demonstrate different results after Step 3:

- Calm: at least one selected destination can evaluate as Favourable.
- Monsoon: at least one selected destination evaluates as Caution.
- Storm: at least one selected destination evaluates as Unfavourable.
- Stale/incomplete fixture: evaluates as Cannot assess.

Do not tune the values by guessing inside UI components. The data and the advisory policy must remain separate.

## 4. Image asset requirements

- Prefer committed local images under `public/images/`.
- If image files are not yet available, use explicit placeholder paths and a consistent placeholder component; do not use broken remote links.
- Any downloaded photograph must have its source, creator, license/terms, and attribution recorded in README or an asset-credit document.
- Do not imply an image is a verified photograph of a real Vespera island; Vespera is fictional.
- Ensure the selected card images are visually distinct.

Do not spend this step building the homepage to display the images. That belongs to Step 4.

## 5. Out of scope for this step

- No UI pages or interactive controls.
- No advisory engine or threshold comparison.
- No request records or operator actions.
- No database, API, Supabase, authentication, or payment.
- No real weather/tide data or third-party map service.

## 6. Acceptance criteria — Done when

- [ ] There are 3–4 fictional islands with stable IDs and distinct descriptions.
- [ ] At least 3 routes exist and every route reference resolves.
- [ ] 2–3 fictional operators exist and their route references resolve.
- [ ] Calm, Monsoon, and Storm condition profiles exist.
- [ ] A stale or incomplete condition fixture exists for Cannot assess tests.
- [ ] All measured fields include explicit units in names or metadata.
- [ ] All seed data is clearly marked simulated.
- [ ] TypeScript checks pass.
- [ ] A small validation test or script confirms no broken IDs, duplicate IDs, or invalid capacities.
- [ ] No real API, real location, real person, or real contact detail is introduced.

## 7. Manual verification

- [ ] Inspect each island entry and confirm its name, description, and highlights differ.
- [ ] Inspect each route and trace every stop ID to an existing island/harbour record.
- [ ] Inspect each operator and confirm route IDs/capacity values are valid.
- [ ] Inspect each condition profile and verify the expected ranges are intentional.
- [ ] Confirm all seed data is labelled as simulated in code/documentation.

## 8. Explain it back

1. Why should routes refer to stable IDs instead of array positions?
2. Why are `windKnots` and `waveHeightMetres` better field names than generic `wind` and `waves`?
3. How does the app distinguish demo-generated timestamps from a real live observation?

## 9. Commit suggestion

```text
step-2-vespera-seed-data
```

## 10. Agent completion report

Report the entity counts, file paths, validation approach, and the values/scenarios intended to demonstrate Favourable, Caution, Unfavourable, and Cannot assess. State explicitly that all data is fictional.

**Stop after Step 2. Do not start Step 3 until the human reviews and commits this step.**
