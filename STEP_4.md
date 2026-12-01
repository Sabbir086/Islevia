# STEP 4 — Nature-First Visitor Discovery & Trip Planner UI

**Goal:** Build the visitor-facing experience with premium nature-first visual storytelling, destination discovery, trip inputs, conditions, advisory explanations, and route preview.

**Read first:** `PROJECT_BRIEF.md` in full.  
**Previous steps:** Steps 1–3 must be reviewed and committed.  
**Expected result:** A responsive visitor homepage where a person can explore an island, build a trip plan, understand simulated conditions, and view an available route.

---

## 1. Agent instruction

Act as a senior tourism product designer and frontend architect. First evaluate the visual hierarchy and page information architecture. Then implement the visitor UI using the existing project stack and domain/data contracts.

The supplied design direction is the visual standard: premium, immersive, modern, easy to use, and nature-first. **Natural scenery must be the visual hero.** Do not produce a generic admin dashboard or a cluttered travel marketplace.

Implement only the visitor discovery/planning experience. The operator workflow belongs to Step 5; full offline queue behavior belongs to Step 6.

## 2. Before coding — provide a compact design evaluation

In the agent's completion report, explain:

- What content is most important on the first screen and why.
- The proposed order of homepage sections.
- How the hero and island photography establish the destination's identity.
- How the trip form avoids cognitive overload.
- How advisory status, reasons, and stale/simulated data are made unmistakable.

Use the recommended hierarchy from `PROJECT_BRIEF.md` unless a concrete usability reason justifies a small change.

## 3. Homepage structure

### A. Navigation

Use a simple responsive header containing:

- DwipPath logo/wordmark.
- Explore.
- Plan a Trip.
- Conditions.
- My Requests placeholder/link (may become functional in Step 5).
- Visible Demo Role control, if already appropriate; it may remain a nonfunctional placeholder until Step 5, but do not show an inert control that looks interactive.

On mobile, use a compact menu with accessible keyboard and touch behavior.

### B. Hero section — visual priority #1

- Use one cinematic, high-quality landscape image from a local asset.
- Keep the image composition spacious and legible.
- Include a headline such as **“Find your way to Vespera’s wild islands.”**
- Add one short supporting line describing island exploration and responsible trip planning.
- Include a prominent CTA such as “Explore islands” or “Plan a trip”.
- Add a compact search/planning entry point only if it remains readable on mobile.
- Apply a subtle overlay only as needed for contrast.

Do not place multiple competing headlines, carousels, or decorative stats in the hero.

### C. Featured island cards

- Render the 3–4 seeded islands from data; do not duplicate content in JSX.
- Use large, distinct local photographs where available.
- Show island name, short natural highlight, and a clear “Explore” action.
- Do not imply photographs are verified photographs of actual Vespera places; the destination is fictional.
- Use a graceful local fallback if an asset is missing.

### D. Trip planner

The visitor must be able to select:

- Island/destination.
- Travel date.
- Group size.
- Trip type: Day trip / Overnight.

Use a staged or visually grouped form. Validate required values and capacity constraints. Provide helpful field labels and concise error text. Do not ask for unnecessary personal information.

### E. Conditions dashboard

Display the selected island/route's simulated values:

- Sustained wind (knots).
- Gusts (knots).
- Rainfall (mm/hour).
- Wave height (metres).
- Source label.
- Last-updated time and freshness.

Clearly label the data **SIMULATED**. Show the current advisory output from Step 3 without reimplementing any rules.

### F. Advisory presentation

For all four statuses, show:

- Status label.
- A meaningful icon.
- A distinct but accessible visual treatment.
- One or more reasons from the rule engine.
- A clear “Why this result?” disclosure/section.
- A note that thresholds are illustrative demo rules, not marine safety standards.
- A short disclaimer that the advisory is not a safety clearance.

Never communicate status by color alone. Never use the word “safe” as a status or promise.

### G. Route preview

- Display ordered stops from the selected seeded route.
- A simple line/stepper/map-like local illustration is sufficient.
- Clearly mark origin, stopovers, and destination.
- Show duration only if it exists in seeded data and is clearly identified as a demo estimate.
- Do not call a route a safe route or show real navigation directions.

### H. Request entry point

Add a clearly labelled next action that can hand the selected plan to Step 5's request workflow. If the request service does not exist yet, do not create a fake success interaction. A disabled “Request workflow coming in the next build step” placeholder is acceptable temporarily, or keep the planning result ready for Step 5 without showing an inert button.

## 4. Scenario demo controls

Provide a small, clearly labelled **Demo controls** area (not confused with production visitor UI) to switch Calm / Monsoon / Storm / Stale-or-missing fixtures. It must use the supplied data and advisory engine. Make the control discoverable for judging without letting it dominate the visual design.

If this control is not appropriate for the main visitor surface, place it in a compact “Demo mode” panel. Never label simulated values as live weather.

## 5. Visual system

Use the palette from `PROJECT_BRIEF.md`:

- Forest Green `#14532D`
- Emerald Green `#16A34A`
- Fresh Lime `#84CC16` (sparingly)
- Natural White `#FAFCF8`
- Soft Green `#F0F7EF`
- Deep Charcoal `#17251D`

Design rules:

- Strong visual hierarchy and generous whitespace.
- Editorial typography with clear heading/body contrast.
- Consistent radii and spacing.
- Subtle shadows/borders only where helpful.
- One dominant CTA per section.
- No excessive gradients or animation.
- Avoid dense tables on mobile.
- Use meaningful icons and labels.
- Use a polished, restrained footer with prototype/simulation notices.

## 6. Responsive requirements

### Mobile

- Hero image crops around the subject, not the text.
- Header collapses cleanly.
- Cards stack or use a compact horizontal pattern with no overflow.
- Trip form fields are easy to tap and read.
- Advisory status and stale warning appear before secondary detail.
- Route preview is understandable vertically.

### Tablet/Desktop

- Use balanced text/image compositions.
- Avoid overly wide paragraphs and cards.
- Use 2–4 column layouts only when content supports them.
- Keep hero copy readable over the image.

## 7. Photography and asset handling

- Prefer committed local assets under `public/images/`.
- Each island uses distinct, relevant scenery.
- Verify and record license/attribution for external photography.
- Do not use unstable hotlinked images as the only image source.
- Include alt text and a visual fallback.
- Do not use the same landscape repeatedly just to fill the page.

## 8. Out of scope for this step

- No operator inbox, confirm/decline actions, or final request lifecycle.
- No real user accounts or production authentication.
- No live APIs, live weather, map SDK, or payments.
- No hotel/accommodation booking, reviews, guide directory, chat, or social features.
- No full offline queue yet.

## 9. Acceptance criteria — Done when

- [ ] The first screen communicates DwipPath and Vespera visually and clearly.
- [ ] Natural landscape photography is the dominant visual element.
- [ ] All seeded islands are displayed without duplicated hardcoded card data.
- [ ] Visitor can select destination, date, group size, and trip type.
- [ ] Invalid inputs show clear validation.
- [ ] Conditions show all required metrics, units, source, timestamp, and simulated label.
- [ ] Advisory status/reasons come from Step 3's engine.
- [ ] “Why this result?” and demo-only/safety disclaimers are visible.
- [ ] Route stops display in the correct order.
- [ ] Desktop, tablet, and mobile layouts work without horizontal overflow.
- [ ] Keyboard focus, form labels, alt text, and status icon/labels are present.
- [ ] No inert action is presented as if it works.
- [ ] TypeScript, lint, tests, and production build pass.

## 10. Manual verification

- [ ] Browse every island card; each image and description is distinct.
- [ ] Select each island and verify the planner selection updates.
- [ ] Change the date, group size, and trip type; the summary reflects the values.
- [ ] Switch Calm → Monsoon → Storm; advisory changes from the same shared rule engine.
- [ ] Switch to stale/missing data; Cannot assess and a clear freshness explanation appear.
- [ ] Check route stop order for each route.
- [ ] Test at approximately 390px mobile width and a desktop viewport.
- [ ] Navigate the main form using only the keyboard.

## 11. Explain it back

1. Which data is rendered from seed files, and which state is controlled by the visitor?
2. How does the UI consume the advisory engine without duplicating its rules?
3. Why must a fictional destination's illustrative photograph not be presented as verified location photography?

## 12. Commit suggestion

```text
step-4-visitor-discovery-ui
```

## 13. Agent completion report

Include the design hierarchy, changed files, screen/viewport checks, image sources and license notes, advisory integration details, and exact test/build results.

**Stop after Step 4. Do not implement Step 5 or Step 6 early.**
