# STEP 8 — End-to-End Verification, Regression & Demo Readiness

**Goal:** Verify the complete MVP as one coherent experience, repair defects, and prepare a stable build for judging.

**Read first:** `PROJECT_BRIEF.md` in full.  
**Previous steps:** Steps 1–7 must be reviewed and committed.  
**Expected result:** Reproducible test evidence for the visitor, operator, advisory, and offline flows, plus a clean production build.

---

## 1. Agent instruction

Act as a QA lead and senior engineer. Audit the app against the Definition of Done in `PROJECT_BRIEF.md`. Do not add product features. Fix defects only when their behavior is supported by the brief and current step requirements.

Do not mark a test as passed unless it was actually executed. Distinguish automated test results from manual browser checks.

## 2. Automated verification

Run the repository's actual commands for:

- Lint.
- TypeScript type checking.
- Unit tests for advisory rules.
- Data integrity tests for seed IDs/relationships.
- Request lifecycle tests (Pending → Confirmed and Pending → Declined).
- Storage/queue tests (enqueue, persistence, idempotency, retry/failure where possible).
- Production build.

If a check is not implemented, report it as **NOT IMPLEMENTED**, not Passed. Add only high-value missing tests required by the project brief.

## 3. Required end-to-end demo flow

### Flow A — Calm → request → operator confirms

1. Start the app online.
2. Select a seeded island.
3. Choose date, group size, and Day trip.
4. Select the Calm profile.
5. Verify source, timestamp, simulated label, values, and Favourable advisory.
6. Open “Why this result?” and inspect the threshold explanation.
7. Select a seeded operator and submit a request.
8. Verify status is Pending.
9. Switch to Boat Operator mode.
10. Confirm the request.
11. Switch back to Visitor mode.
12. Verify the same request is Confirmed and history is accurate.

### Flow B — Monsoon / Storm → advisory changes

1. Select the same island/route.
2. Switch to Monsoon.
3. Verify the advisory changes to the expected result from the rule engine.
4. Confirm the explanation names the metric(s) and the relevant demo threshold(s).
5. Switch to Storm.
6. Verify Unfavourable when the fixture is fresh and a hard-stop threshold is met.
7. Verify the UI does not say the route is safe or guarantee a travel outcome.
8. Switch to stale/missing data.
9. Verify Cannot assess and the timestamp/missing-data reason.
10. Confirm previously created request status was not silently changed by the weather scenario.

### Flow C — Offline queue → local demo operator inbox

1. Load the app online and ensure shell/data are cached.
2. Switch browser network to Offline.
3. Reopen/navigate to the core experience.
4. Verify Offline indicator and cached-data notice.
5. Submit a valid request.
6. Verify Queued offline state.
7. Refresh while offline and verify it persists.
8. Restore network.
9. Verify local processing moves the request into the same-device operator inbox as Pending exactly once.
10. Switch role and Confirm/Decline.
11. Switch back and verify visitor status.
12. Verify no wording claims server or cross-device sync.

### Flow D — Invalid and empty states

- Invalid party size.
- Group size above operator capacity.
- No matching route/operator.
- No visitor requests.
- Empty operator inbox.
- Invalid/missing/stale condition values.
- IndexedDB unavailable or queue processing failure, where testable.

## 4. Cross-browser and responsive checks

At minimum:

- Chrome/Chromium desktop (primary judging browser).
- One additional browser if available (Safari or Firefox).
- Small mobile viewport, typical mobile viewport, tablet, and desktop.

Verify the PWA/service-worker behavior in a supported browser. Document unsupported browser features honestly.

## 5. Accessibility and content verification

- Keyboard navigation across primary flows.
- Visible focus indicators.
- Form labels and validation.
- Status icon/label/explanation.
- Image alt text.
- Contrast and readable type.
- Clear simulated-data labels.
- Clear local-only sync disclaimer.
- No “safe to travel” guarantee.
- No false claim of live data or real operator contact.

## 6. Deployment readiness

- Verify environment variables; there should be no required secret for this local demo MVP.
- Confirm no credentials or `.env` files are committed.
- Run a production build.
- Deploy only when explicitly authorized and the account/project is connected.
- If deployed, open the exact deployment URL in a clean browser session and test the public build.
- Confirm the service worker and static asset paths work under the deployment base URL.
- Do not claim deployment succeeded without visiting/verifying the resulting URL.

## 7. Defect triage

Classify issues:

- **P0:** app cannot start/build; data loss; duplicate requests; false claim of safety/live booking; core offline flow corrupts requests.
- **P1:** core visitor or operator workflow blocked; advisory wrong; cached app cannot load after a successful initial load.
- **P2:** significant mobile/accessibility/usability issue.
- **P3:** minor visual polish.

Fix P0/P1 first, then P2. P3 only if time remains. Do not add new features as “polish”.

## 8. Acceptance criteria — Done when

- [ ] All required automated checks have actual recorded results.
- [ ] Flow A passes end-to-end.
- [ ] Flow B passes end-to-end.
- [ ] Flow C passes end-to-end in a real browser offline simulation.
- [ ] Flow D empty/error/validation cases are checked.
- [ ] No duplicate requests are created by reconnect events.
- [ ] Weather changes do not silently rewrite request statuses.
- [ ] All demo data and sync limitations are disclosed.
- [ ] Main viewports have no blocking layout defects.
- [ ] Production build passes.
- [ ] Public deployment is verified if one exists; otherwise deployment is marked not performed.
- [ ] Known limitations are documented for the README/video.

## 9. QA evidence template

Fill this table with actual results:

| Check | Command / browser setup | Result | Evidence / notes |
|---|---|---|---|
| Lint |  | NOT RUN |  |
| TypeScript |  | NOT RUN |  |
| Unit tests |  | NOT RUN |  |
| Data integrity |  | NOT RUN |  |
| Request workflow |  | NOT RUN |  |
| Offline queue | Browser DevTools → Offline | NOT RUN |  |
| Production build |  | NOT RUN |  |
| Mobile responsive | 390px viewport | NOT RUN |  |
| Deployment | Exact deployed URL | NOT RUN |  |

## 10. Explain it back

1. Which test proves the advisory is deterministic?
2. Which test proves offline requests survive a reload?
3. What is the exact limitation of the local demo synchronization behavior?

## 11. Commit suggestion

```text
step-8-end-to-end-qa
```

## 12. Agent completion report

Provide the completed QA evidence table, unresolved defects by priority, production build result, deployment verification, and a go/no-go recommendation for the demo. Do not hide failed tests.

**Stop after Step 8. Do not start submission authoring until the human reviews the QA evidence.**
