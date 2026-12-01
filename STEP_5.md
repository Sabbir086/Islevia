# STEP 5 — Boat Requests & Operator Workflow

**Goal:** Complete the local demo request lifecycle: visitor submits a request, it starts as Pending, an operator confirms or declines it, and the visitor sees the updated status.

**Read first:** `PROJECT_BRIEF.md` in full.  
**Previous steps:** Steps 1–4 must be reviewed and committed.  
**Expected result:** A working Visitor ↔ Boat Operator workflow using seeded demo data and shared local persistence.

---

## 1. Agent instruction

Implement the smallest reliable request workflow using the existing data model and app structure. Use the visible demo role switcher instead of production authentication. The same browser/device must show the same local requests when switching roles.

Do not add Supabase, a database server, API service, real authentication, payments, chat, or external integrations. The project has no real backend.

## 2. Request data model

Create a typed request entity with at least:

- `id: string` (stable unique identifier)
- `destinationId: string`
- `routeId: string`
- `operatorId: string`
- `travelDate: string` (date-only format where appropriate)
- `groupSize: number`
- `tripType: "day" | "overnight"`
- `createdAt: string` (ISO timestamp)
- `updatedAt: string` (ISO timestamp)
- `status: "pending" | "confirmed" | "declined" | "queued_offline" | "sync_failed"`
- `statusHistory` (small ordered audit list: status, timestamp, actor label)
- Optional short `visitorNote` only if the UI genuinely needs it; do not collect personal data unnecessarily.

Keep status transitions explicit and validate IDs/capacity before accepting a request.

## 3. Visitor workflow

- Visitor selects a destination, route, date, party size, and trip type.
- Visitor selects an eligible seeded boat operator.
- The form shows a concise summary before submit.
- Submission while online creates a local request with status **Pending** and adds it to the local operator inbox.
- Submission while offline must be routed to the offline queue implementation in Step 6. Until Step 6 exists, do not fake a successful online submission while the browser is offline.
- Show a success confirmation that says the request was added to the **demo operator inbox**, not that a real boat was booked.
- Display request history/status on the visitor's My Requests screen.

Use clear labels:

- Pending — “Waiting for the demo boat operator to respond.”
- Confirmed — “The demo operator confirmed this request.”
- Declined — “The demo operator declined this request.”
- Queued offline — “Saved on this device. It has not reached an operator yet.”

## 4. Operator workflow

Provide an operator area with:

- Visible active operator identity (fictional demo identity).
- Route availability and capacity from seed data.
- Incoming request list with destination, route, date, group size, trip type, created time, and current status.
- Confirm and Decline actions for Pending requests only.
- A confirmation/feedback state after action.
- Empty state when there are no incoming requests.
- Clear disabled/loading behavior where appropriate.

When confirmed, update the request status and append a status-history entry. When declined, do the same. Do not allow a second conflicting decision after the request is no longer Pending.

## 5. Demo role switcher

- Add a persistent, clearly labelled Visitor / Boat Operator switcher.
- Keep it visually recognizable as a demo control.
- Do not call it Sign in / Sign out unless actual authentication exists.
- Allow selection of one of the seeded fictional operators where applicable.
- Preserve local request records across role switches and page reloads.

## 6. Persistence

Use a small storage abstraction so UI components do not write directly to `localStorage` everywhere. For this step, a local persistence implementation is sufficient; Step 6 will harden offline storage/queue behavior.

Requirements:

- Stable IDs.
- Safe parsing and validation of stored data.
- A fallback if browser storage is unavailable or corrupted.
- Avoid storing sensitive personal data.
- Keep the request list consistent between Visitor and Operator views.

If localStorage is used temporarily, document its limitations and plan migration to IndexedDB in Step 6.

## 7. Advisory relationship

The advisory and request status are separate concepts:

- A weather/advisory scenario change must update the condition panel.
- It must not silently rewrite a request's existing Pending/Confirmed/Declined status.
- The UI may display a current condition notice alongside a request.
- Do not describe operator confirmation as a safety approval.
- Do not fabricate a “safe to travel” message.

Do not add an unapproved hard rule that changes the request state based on weather. Keep the advisory visible and honest; the demo operator remains the request decision-maker in this prototype.

## 8. Out of scope for this step

- No real account system or secure operator permissions.
- No real server, API, email, SMS, push notification, or cross-device sync.
- No payment or actual boat booking.
- No chat, reviews, or operator directory beyond seeded demo operators.
- No full offline queue/reconnect processing yet; that is Step 6.

## 9. Acceptance criteria — Done when

- [ ] Visitor can submit a valid online demo request.
- [ ] The request begins as Pending.
- [ ] The same request appears in the correct local operator inbox.
- [ ] Operator can Confirm a Pending request.
- [ ] Operator can Decline a Pending request.
- [ ] A completed request cannot be decided again.
- [ ] Visitor sees the updated status after switching back.
- [ ] Status history is recorded.
- [ ] Data persists after page reload in the same browser.
- [ ] Capacity, date, group size, and entity IDs are validated.
- [ ] UI never claims a real booking or real operator communication.
- [ ] TypeScript, lint, automated tests, and production build pass.

## 10. Manual verification

- [ ] In Visitor mode, create a request for a seeded route/operator.
- [ ] Confirm the new request status is Pending.
- [ ] Switch to Boat Operator mode and locate that request.
- [ ] Confirm it; switch back and verify Visitor shows Confirmed.
- [ ] Create a second request and decline it; verify Visitor shows Declined.
- [ ] Refresh the browser; both records and their statuses remain.
- [ ] Try to decide an already confirmed/declined request; action is unavailable.
- [ ] Try an invalid group size/capacity; the form explains the issue.
- [ ] Verify there is no “real booking completed” or equivalent misleading language.

## 11. Explain it back

1. Why is a request status different from a weather advisory status?
2. Why is a role switcher not the same as authentication?
3. What makes the local request record visible to both demo roles?

## 12. Commit suggestion

```text
step-5-operator-request-workflow
```

## 13. Agent completion report

Report the request type, allowed state transitions, persistence method, manual workflow results, and the exact local-only limitations.

**Stop after Step 5. Do not start Step 7 polish or add new features. Step 6 is the next required step.**
