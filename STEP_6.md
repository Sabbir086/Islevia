# STEP 6 — PWA, Offline Cache, Stale Data & Request Queue

**Goal:** Make the application useful and honest during connectivity loss: app shell remains available, cached data is labelled stale when needed, offline requests are queued durably, and queued requests are processed when connectivity returns.

**Read first:** `PROJECT_BRIEF.md` in full.  
**Previous steps:** Steps 1–5 must be reviewed and committed.  
**Expected result:** Installable PWA behavior with offline cache, visible connectivity state, IndexedDB queue, reconnect processing, and no false claim of server sync.

---

## 1. Agent instruction

This is a high-risk step. Inspect current caching, persistence, and service-worker behavior before changing anything. Do not install a large PWA framework unless the current implementation proves it is necessary.

Implement the smallest robust solution compatible with the current Next.js project. Test both first-load-online and repeat-load-offline behavior.

**Critical limitation:** There is no real backend. Offline queue processing can move requests into the same browser's local demo operator inbox only. It is not a network request to a boat operator and does not synchronize across devices. The UI must state this plainly.

## 2. PWA requirements

- Provide a valid web app manifest with name, short name, start URL, display mode, theme/background colors, and available icon assets.
- Register a service worker safely on the client.
- Cache the app shell and a controlled set of static assets.
- Cache the local island/route/condition data needed by the last successful visit.
- Support offline navigation to the core visitor experience after at least one successful online load.
- Use versioned cache names and remove obsolete caches on activation.
- Do not cache sensitive form data or arbitrary third-party content.
- Provide a visible update strategy if a new service-worker version is waiting; avoid forcing an unexpected reload while a user is submitting a request.

## 3. Caching strategy

Choose and document a simple strategy:

- **App shell/static assets:** cache-first or precache with versioning.
- **Navigation/document request:** network-first with cached fallback, where supported by the app architecture.
- **Seeded local data/assets:** cache-first because it is part of the demo package.
- **Live network data:** none exists in this MVP; do not pretend there is a live API.

Ensure the offline fallback is usable, branded, and explains that the displayed data may be outdated.

## 4. Connectivity and freshness UX

- Listen for `online` and `offline` browser events.
- Show a persistent, accessible status indicator: Online / Offline.
- When offline, display a clear notice such as: “You’re offline. Showing information saved on this device.”
- Show the last-updated timestamp wherever cached condition information appears.
- If condition data exceeds the configured freshness window, show a stale warning and ensure advisory output is Cannot assess.
- Do not hide stale warnings after dismissing them if the underlying data remains stale; a dismissal may hide only the expanded explanation, not the essential status.
- The online event does not prove a backend is reachable. Label local queue processing as local demo processing.

## 5. IndexedDB request queue

Use IndexedDB or a very small helper around it. Do not rely solely on in-memory state. Implement a versioned database/store for:

- Request records.
- Queue records or a queue status field.
- A processed/idempotency key to prevent duplicate insertion.
- Necessary timestamps and error state.

Requirements:

- An offline visitor can submit a valid request.
- The request is saved locally as **Queued offline**.
- The request survives page refresh and browser restart within the same browser profile.
- On reconnect, queued requests are processed in deterministic order.
- Processing creates/updates the corresponding local demo request and inserts it into the local operator inbox as **Pending**.
- Do not create duplicates if the online event fires multiple times or the page reloads during processing.
- If local processing fails, preserve the record and show **Sync failed** with a retry action.
- If Background Sync API is used, it must be an enhancement only; the app must still process the queue on app launch and `online` events because Background Sync support is not universal.

## 6. Sync wording — mandatory

Because no server or API exists, use wording like:

- “Saved on this device while offline.”
- “Local demo sync complete — added to this device’s operator inbox.”
- “This prototype does not send requests to real boat operators or sync between devices.”

Never use wording like:

- “Sent to the boat operator” without the explicit “local demo inbox” qualification.
- “Reservation confirmed” when only a request was queued.
- “Server synced” or “cloud synced”.

## 7. Failure and edge cases

Handle at least:

- IndexedDB unavailable or blocked.
- Quota/storage error.
- Corrupted stored record.
- Multiple online events.
- Reload during queue processing.
- Service worker registration failure.
- Offline first visit with no cached shell.
- A queued request with an invalid operator/route reference.
- A request already processed before an app reload.

When offline first-load cannot work because no app shell was cached, show a native browser failure gracefully where possible; do not claim full first-visit offline availability.

## 8. Security and privacy

- Store only the minimum demo request data needed.
- Do not store passwords, secrets, identity documents, or sensitive personal information.
- Validate records read back from IndexedDB.
- Do not trust `navigator.onLine` as proof of backend availability; it only indicates browser-reported network connectivity.

## 9. Out of scope for this step

- No real backend/API sync.
- No cross-device synchronization.
- No push notifications, email/SMS delivery, or real operator alerts.
- No production account system.
- No background location tracking.
- No new product features unrelated to offline continuity.

## 10. Acceptance criteria — Done when

- [ ] Manifest is valid and PWA install metadata is available.
- [ ] Service worker registers without breaking the Next.js app.
- [ ] A previously loaded app can reopen the core experience offline.
- [ ] Cached local imagery and seed data remain available offline.
- [ ] Online/offline status is visible and accessible.
- [ ] Stale data is explicitly labelled with its last-updated time.
- [ ] Stale/missing conditions produce Cannot assess through the rule engine.
- [ ] Offline request is durably saved as Queued offline.
- [ ] Queue survives refresh/reopen.
- [ ] Reconnect moves the queued request into the same-device local operator inbox as Pending.
- [ ] Repeated events do not duplicate the request.
- [ ] Processing failure is visible and retryable.
- [ ] UI and README explicitly disclose that no real server/cross-device sync exists.
- [ ] TypeScript, lint, automated tests, and production build pass.

## 11. Manual offline test protocol

Use browser DevTools or the browser's network controls:

1. [ ] Start the app online and wait for the app shell/assets to load.
2. [ ] Open a destination and note its condition timestamp.
3. [ ] Switch network to Offline.
4. [ ] Navigate or reload the app; confirm the cached core experience remains available.
5. [ ] Confirm the Offline indicator and cached/stale warning are visible.
6. [ ] Submit a valid request; confirm it says Queued offline.
7. [ ] Reload while still offline; confirm the queued request remains.
8. [ ] Switch network back to Online.
9. [ ] Confirm the request enters the local demo operator inbox as Pending, exactly once.
10. [ ] Switch to Operator mode and Confirm or Decline it.
11. [ ] Switch to Visitor mode and verify the final status.
12. [ ] Repeat the online event or reload; confirm no duplicate appears.
13. [ ] Test stale/missing condition fixture; status is Cannot assess.

Record the browser, viewport, and test results. Do not report “offline works” based only on a static screenshot.

## 12. Explain it back

1. What is the difference between a service worker cache and an IndexedDB request queue?
2. Why does a queued offline request remain different from a Pending operator request?
3. Why is the current reconnect behavior called local demo sync rather than server sync?

## 13. Commit suggestion

```text
step-6-pwa-offline-queue
```

## 14. Agent completion report

Include caching strategy, manifest/service-worker paths, IndexedDB schema, duplicate-prevention method, exact offline test results, known browser limitations, and the local-only sync disclosure.

**Stop after Step 6. Do not add unrelated features. The next step is visual and usability polish.**
