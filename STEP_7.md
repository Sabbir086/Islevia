# STEP 7 — UX Polish, Responsive Quality & Accessibility

**Goal:** Refine the existing product so first-time visitors can understand and use it confidently on mobile and desktop. Improve visual quality without expanding scope.

**Read first:** `PROJECT_BRIEF.md` in full.  
**Previous steps:** Steps 1–6 must be reviewed and committed.  
**Expected result:** A coherent, polished, accessible, nature-first interface with complete states and no obvious responsive defects.

---

## 1. Agent instruction

Act as a product designer and accessibility-minded frontend engineer. Audit the implemented flows before editing. Prioritize usability defects, visual inconsistency, unclear copy, broken states, and mobile problems.

**Do not add features.** After Step 5, feature scope is frozen. Step 7 is for refinement only.

## 2. Visual design audit

Evaluate and fix:

- The landscape hero remains the dominant first-screen visual.
- The homepage hierarchy is clear and not overloaded.
- Island cards use distinct images and concise descriptions.
- Typography is readable and consistent.
- Spacing, alignment, border radius, shadows, and button styles are consistent.
- The approved palette is used consistently.
- Lime accent is used sparingly.
- Status colours are distinct but always paired with an icon and text.
- The app does not look like a generic admin template.
- Demo controls are visually secondary but easy for judges to find.
- Simulated-data and offline notices are visible but not alarmist.

Remove decorative content that competes with the trip-planning task.

## 3. Plain-language UX audit

Use concise, non-technical copy for visitors. Examples:

- “You’re offline. Showing information saved on this device.”
- “This information may be outdated. Last updated: …”
- “We can’t assess the conditions because some information is missing or too old.”
- “Your request is waiting for the demo boat operator.”
- “Saved on this device. It has not reached an operator yet.”
- “The demo operator confirmed this request.”

Avoid:

- “Safe to sail.”
- “Guaranteed safe.”
- “Live weather” when data is simulated.
- “Booked” when only a request has been created.
- “Synced to the cloud” when processing is local only.

## 4. Form and interaction audit

- Ensure every input has a persistent label.
- Provide appropriate date and numeric constraints.
- Explain capacity validation inline.
- Avoid asking for unnecessary details.
- Keep the selected island and trip summary visible at the point of request.
- Provide clear submit feedback and prevent accidental double submission.
- Confirm/Decline actions should be easy to distinguish and hard to trigger accidentally.
- Provide focus states and keyboard access.
- Do not rely on hover-only interactions.

## 5. State completeness

Audit and polish all relevant states:

- Initial loading.
- No island/route selection.
- No available operator for a selected route/date.
- Invalid form input.
- Empty visitor request list.
- Empty operator inbox.
- Pending request.
- Confirmed request.
- Declined request.
- Offline mode.
- Queued offline request.
- Local sync complete.
- Sync failed/retry.
- Stale conditions.
- Missing condition data / Cannot assess.
- Service worker registration or storage failure where surfaced.

Every state should tell the user what happened and what they can do next, without implying a real booking or safety clearance.

## 6. Responsive test matrix

At minimum, inspect these widths:

| Device class | Approximate viewport |
|---|---:|
| Small phone | 360 × 800 |
| Typical phone | 390 × 844 |
| Large phone | 430 × 932 |
| Tablet | 768 × 1024 |
| Laptop | 1366 × 768 |
| Desktop | 1440 × 900 |

Check:

- No horizontal page overflow.
- Header/menu works at every breakpoint.
- Hero subject and headline remain visible.
- Cards do not become too narrow to read.
- Forms use appropriate field widths.
- Advisory card is readable without dense side-by-side metrics on small screens.
- Route sequence is understandable on a narrow screen.
- Operator request actions remain reachable.
- Offline banner does not cover important controls.

Do not simply scale down the desktop layout; adapt the composition for mobile.

## 7. Accessibility checks

- Use semantic landmarks and heading order.
- Use buttons for actions and links for navigation.
- Ensure all form controls have labels and accessible error messaging.
- Keep visible keyboard focus.
- Ensure adequate colour contrast.
- Pair status colour with icon and text.
- Give informative images meaningful alt text.
- Mark decorative images appropriately.
- Respect reduced-motion preferences if any non-essential animation exists.
- Ensure touch targets are comfortably sized.

## 8. Performance and asset checks

- Use optimized local images and responsive image sizes.
- Avoid loading every large island image at full size above the fold.
- Lazy-load below-the-fold imagery where appropriate.
- Remove unused dependencies and dead code introduced during earlier steps.
- Avoid layout shift from images without dimensions/aspect ratios.
- Check that local cached assets remain available offline.

## 9. Out of scope for this step

- No new destination categories or islands.
- No new booking/marketplace capabilities.
- No real data integrations.
- No new accounts, payments, reviews, chat, hotel discovery, or admin tools.
- No large redesign that discards the agreed visual hierarchy without a clear usability issue.

## 10. Acceptance criteria — Done when

- [ ] Nature-first visual identity is consistent across the app.
- [ ] Homepage hierarchy is clear on first visit.
- [ ] Every major workflow has designed loading/empty/error/success states.
- [ ] Copy is plain, truthful, and consistent with simulation/local-only behavior.
- [ ] All six viewport sizes have been checked.
- [ ] No horizontal overflow or clipped primary controls remain.
- [ ] Keyboard navigation works across core flows.
- [ ] Status is communicated with icon + label + explanation, not colour alone.
- [ ] Images have alt text and do not cause visible layout shift.
- [ ] Offline and stale notices remain understandable and visible.
- [ ] Automated tests, lint, type check, and production build pass.

## 11. Manual usability walkthrough

Ask someone who has not seen the project to complete these tasks without verbal instructions:

1. Find an island and choose it.
2. Build a day trip for two people.
3. Explain whether the displayed conditions are simulated or live.
4. Explain why the advisory has its current status.
5. Submit a boat request and locate its status.
6. Switch to operator mode and confirm or decline a request.
7. Turn off connectivity and explain what happens to a new request.

Record where the tester hesitates or misunderstands. Fix the largest blockers first.

## 12. Explain it back

1. What is the difference between visual polish and adding a new product feature?
2. Why should a status not rely on colour alone?
3. Which mobile layout decisions are different from simply shrinking the desktop view?

## 13. Commit suggestion

```text
step-7-ux-responsive-polish
```

## 14. Agent completion report

List the usability issues found, fixes made, responsive viewport results, accessibility checks, and any known remaining defects.

**Stop after Step 7. Do not introduce new functionality.**
