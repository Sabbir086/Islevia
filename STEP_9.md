# STEP 9 — README, Demo Video, Devpost Submission & Disclosure

**Goal:** Package DwipPath for judging with accurate documentation, a concise demo, an honest technical explanation, and verified submission details.

**Read first:** `PROJECT_BRIEF.md` in full.  
**Previous steps:** Steps 1–8 must be reviewed and committed.  
**Expected result:** A complete README, demo-video script, submission text draft, AI/tool disclosure, and final pre-submit checklist.

---

## 1. Agent instruction

Act as a technical writer and hackathon submission editor. Base every statement on implemented and tested behavior. Inspect the repository and QA evidence before writing. Do not invent metrics, users, results, integrations, official scenario wording, or deployment URLs.

The complete official Vespera scenario and deadline were not present in the supplied project notes. Keep those items marked **TO VERIFY** until the user supplies/records the original Devpost text.

## 2. README requirements

Create/update `README.md` with these sections:

1. Project name: **DwipPath — Vespera Edition**.
2. One-sentence pitch.
3. Problem being addressed.
4. What DwipPath does (the five MVP capability groups).
5. Key user journeys: Visitor and Boat Operator.
6. Screenshots (only real screenshots from the implemented app).
7. Tech stack, based on actual `package.json` and code.
8. Local setup and run commands, verified against the repository.
9. Test commands and actual results or instructions.
10. Architecture overview: seed data, deterministic advisory engine, local request workflow, PWA/offline queue.
11. Simulated-data disclosure and demo-only thresholds warning.
12. Offline limitation: local demo inbox only; no server/cross-device sync.
13. AI/tool disclosure, naming only tools actually used in development.
14. Third-party library and image credits, including image source, creator, and license/terms where available.
15. Known limitations and future work.
16. Verified repository and deployment links, only if real URLs exist.

Do not claim real-time weather, real boat operators, live bookings, production authentication, server sync, or certified safety guidance.

## 3. Demo video — target length 2–3 minutes

Use an uninterrupted, readable screen recording. Keep the cursor purposeful and use captions/voiceover only where they improve clarity.

### Suggested script and timing

**0:00–0:20 — Problem and setting**

“DwipPath is a nature-first trip planner for Vespera, a fictional island setting. The prototype focuses on three challenges recorded in our project brief: weather-related island travel risk, seasonal monsoon conditions, and unreliable connectivity. These scenario details must be checked against the official Devpost wording before submission.”

**0:20–0:45 — Explore and plan**

Show the cinematic hero, island cards, and a visitor selecting an island, date, party size, and trip type.

**0:45–1:15 — Conditions and deterministic advisory**

Show the simulated source/time, Calm profile, then Monsoon/Storm. Open “Why this result?” and point to the threshold/reason. Show Cannot assess for stale or missing data. Say explicitly that the rules are deterministic demo rules, not real maritime advice.

**1:15–1:45 — Request and operator workflow**

Submit a request, show Pending, switch to Boat Operator, Confirm or Decline, then return to Visitor and show the resulting status.

**1:45–2:25 — Offline behavior**

Switch browser to Offline. Show cached content and offline/stale notice. Create a request and show Queued offline. Restore connectivity and show it enter the same-device demo operator inbox. State clearly that this is local demo processing, not a real server or operator transmission.

**2:25–2:45 — Technology and disclosure**

Name the actual stack and explain the simulated data, local-only workflow, and AI tools used. Mention Sonadia only as an inspiration/reference if that is accurate and permitted by the official rules.

Adjust timing to fit the official Devpost video duration requirements after verification.

## 4. Devpost project description draft

Use this as a structure, not as an assertion that all official requirements are known:

### Project summary

**DwipPath** is a nature-first, offline-capable trip-planning prototype for Vespera’s fictional islands. It helps visitors explore destinations, review simulated travel conditions, understand transparent rule-based advisories, and send boat requests to a local demo operator workflow.

### What it does

- Presents 3–4 fictional island destinations and seeded routes.
- Shows simulated wind, gust, rainfall, and wave-height values with source and update time.
- Evaluates conditions using a deterministic rule engine with four outcomes: Favourable, Caution, Unfavourable, and Cannot assess.
- Lets visitors create boat requests and lets a demo operator confirm or decline them.
- Caches the app experience and preserves requests in a local offline queue.

### How it was built

Describe only the technologies actually present in the repository. Explain that the advisory engine is a pure rule-based function and does not use an LLM or live weather API. Explain that the offline queue processes into the same browser's local operator inbox because the MVP has no backend.

### Scenario connection

Insert exact official Devpost scenario wording and explain precisely which implemented feature addresses each verified constraint. Do not paraphrase or quote from memory when the official text has not been checked.

### Limitations

All Vespera entities and conditions are fictional and simulated. Advisory thresholds are illustrative demo values, not a maritime standard or safety clearance. Boat requests are local demonstrations, not real reservations, and do not sync across devices.

## 5. AI and third-party disclosure

- List only AI assistants/coding agents actually used (for example, Antigravity/Gemini, ChatGPT, or another tool only if it was genuinely used).
- Describe what each tool assisted with: planning, code generation, debugging, copy, design iteration, or review—as applicable.
- Do not claim the app itself uses AI; the MVP explicitly has no LLM-powered decisions.
- List significant third-party libraries from the actual dependency file.
- List image sources and licenses/attributions.
- Follow the official hackathon's AI disclosure format exactly after verifying the rules.

## 6. Sonadia reference

The project notes say Sonadia is an inspiration/reference and that the Vespera data is fictional. Preserve this distinction. Do not claim Vespera is Sonadia, do not represent simulated data as Sonadia data, and do not use real-world location facts as though they describe Vespera. Verify whether and how the official submission rules expect this inspiration to be acknowledged.

## 7. Final submission checklist

### Project identity and content

- [ ] Project name and one-line description are final.
- [ ] Correct official theme is selected.
- [ ] Problem, approach, and technical implementation are described accurately.
- [ ] Official Vespera setting/country description is verified.
- [ ] At least two official scenario constraints are mapped to specific implemented evidence.
- [ ] Any scenario quote is copied from the official source and accurately attributed.

### Build and demo

- [ ] Repository link opens for judges.
- [ ] README setup instructions work from a clean clone.
- [ ] Production build passes.
- [ ] Demo video is within the official duration limit and publicly accessible to judges.
- [ ] Video demonstrates Calm, Storm/Monsoon, request lifecycle, and offline queue.
- [ ] The video does not call simulated data live or local demo sync a server sync.

### Disclosure and compliance

- [ ] AI tools are disclosed accurately.
- [ ] Third-party libraries are disclosed as required.
- [ ] Images have appropriate rights/attribution.
- [ ] Sonadia inspiration is described accurately.
- [ ] No secret/API key appears in screenshots, repository, or video.
- [ ] Official deadline, timezone, and submission form are verified.
- [ ] All required links remain accessible through judging.

## 8. Deadline handling

The deadline date/time was not included in the source material. Do not generate a calendar schedule or claim the deadline is known. Copy the exact date, time, and timezone from Devpost into the project README or a submission checklist once verified. Keep a buffer for upload/processing and link verification.

## 9. Final human review

Before submission, the project owner must be able to explain:

1. How the advisory engine reaches each of its four outcomes.
2. What the app does when information is old or missing.
3. What happens to a request while offline and what “sync” means in this prototype.
4. Which parts of the project are simulated and why.
5. Which tools and libraries were used and where they were used.

Do not submit until the owner can explain the implementation and the official scenario mapping without relying only on generated text.

## 10. Acceptance criteria — Done when

- [ ] README is complete and matches the actual code.
- [ ] Setup commands are tested from a clean environment/clone where practical.
- [ ] Screenshots show the real current app.
- [ ] Video script matches the implemented demo flow.
- [ ] Recorded video is within the verified official duration range.
- [ ] AI and third-party disclosure is accurate and compliant.
- [ ] Simulated data, demo-only thresholds, and local-only sync are disclosed.
- [ ] Official Vespera scenario constraints are verified and mapped to evidence.
- [ ] Official deadline and timezone are verified.
- [ ] Repository/video/deployment links are checked from a signed-out or clean browser session.
- [ ] No unsupported claim remains in README, Devpost text, or video.

## 11. Commit suggestion

```text
step-9-submission-package
```

## 12. Agent completion report

List files updated, exact final test/build status, verified links, video status, disclosure details, and every remaining **TO VERIFY** item. Never submit the Devpost entry automatically unless the user explicitly performs/authorizes that action.

**This is the final implementation step. Keep the product scope frozen.**
