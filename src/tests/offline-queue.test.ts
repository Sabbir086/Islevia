import assert from "node:assert/strict";
import test from "node:test";
import { createBoatRequest, decideBoatRequest } from "../domain/requests/index";
import { processQueueItemsPure } from "../lib/offline/queue-processor";
import type { OfflineQueueItem } from "../lib/storage/indexeddb";

const T1 = new Date("2026-11-30T12:00:00.000Z");
const T2 = new Date("2026-11-30T12:05:00.000Z");
const T_SYNC = new Date("2026-11-30T12:15:00.000Z");

test("1. Offline request creation saves as queued_offline with idempotency key", () => {
  const result = createBoatRequest(
    {
      destinationId: "island-niltir",
      routeId: "route-haven-niltir",
      operatorId: "op-green-current",
      travelDate: "2026-12-02",
      groupSize: 3,
      tripType: "day",
    },
    {
      now: T1,
      minDate: "2026-11-30",
      isOnline: false,
      idGenerator: () => "req-offline-1",
    },
  );

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.request.status, "queued_offline");
    assert.equal(result.request.idempotencyKey, "idem-req-offline-1");
    assert.equal(result.request.statusHistory[0]?.status, "queued_offline");
  }
});

test("2. Reconnect processes queued items in order into pending without duplicates", () => {
  const r1 = createBoatRequest(
    {
      destinationId: "island-niltir",
      routeId: "route-haven-niltir",
      operatorId: "op-green-current",
      travelDate: "2026-12-02",
      groupSize: 2,
      tripType: "day",
    },
    { now: T1, minDate: "2026-11-30", isOnline: false, idGenerator: () => "req-1" },
  );
  const r2 = createBoatRequest(
    {
      destinationId: "island-tideglass",
      routeId: "route-haven-tideglass",
      operatorId: "op-vespera-ferry-coop",
      travelDate: "2026-12-03",
      groupSize: 4,
      tripType: "overnight",
    },
    { now: T2, minDate: "2026-11-30", isOnline: false, idGenerator: () => "req-2" },
  );
  assert.equal(r1.ok && r2.ok, true);
  if (!r1.ok || !r2.ok) return;

  const queue: OfflineQueueItem[] = [
    {
      queueId: "q-req-2",
      requestId: "req-2",
      idempotencyKey: "idem-req-2",
      createdAt: r2.request.createdAt,
      status: "queued",
      attempts: 0,
      lastError: null,
    },
    {
      queueId: "q-req-1",
      requestId: "req-1",
      idempotencyKey: "idem-req-1",
      createdAt: r1.request.createdAt,
      status: "queued",
      attempts: 0,
      lastError: null,
    },
  ];

  const firstRun = processQueueItemsPure(queue, [r1.request, r2.request], T_SYNC);
  assert.equal(firstRun.syncedCount, 2);
  assert.equal(firstRun.failedCount, 0);
  assert.ok(firstRun.nextRequests.every((r) => r.status === "pending"));
  assert.ok(firstRun.nextQueue.every((q) => q.status === "synced"));

  // Simulate repeated online event -> must not duplicate or re-process
  const secondRun = processQueueItemsPure(
    firstRun.nextQueue,
    firstRun.nextRequests,
    T_SYNC,
  );
  assert.equal(secondRun.syncedCount, 0);
  assert.equal(secondRun.failedCount, 0);
  assert.equal(secondRun.nextRequests.length, 2);
});

test("3. Already-decided request is marked synced without overwriting operator decision", () => {
  const created = createBoatRequest(
    {
      destinationId: "island-niltir",
      routeId: "route-haven-niltir",
      operatorId: "op-green-current",
      travelDate: "2026-12-02",
      groupSize: 2,
      tripType: "day",
    },
    { now: T1, minDate: "2026-11-30", isOnline: true, idGenerator: () => "req-decided" },
  );
  assert.equal(created.ok, true);
  if (!created.ok) return;

  const confirmed = decideBoatRequest(created.request, "confirm", {
    operatorId: "op-green-current",
    now: T2,
  });
  assert.equal(confirmed.ok, true);
  if (!confirmed.ok) return;

  const staleQueueItem: OfflineQueueItem = {
    queueId: "q-req-decided",
    requestId: "req-decided",
    idempotencyKey: "idem-req-decided",
    createdAt: T1.toISOString(),
    status: "queued",
    attempts: 0,
    lastError: null,
  };

  const result = processQueueItemsPure([staleQueueItem], [confirmed.request], T_SYNC);
  assert.equal(result.syncedCount, 0);
  assert.equal(result.nextRequests[0]?.status, "confirmed");
  assert.equal(result.nextQueue[0]?.status, "synced");
});

test("4. Missing or invalid request during sync transitions to sync_failed", () => {
  const missingQueueItem: OfflineQueueItem = {
    queueId: "q-missing",
    requestId: "req-nonexistent",
    idempotencyKey: "idem-missing",
    createdAt: T1.toISOString(),
    status: "queued",
    attempts: 0,
    lastError: null,
  };

  const result = processQueueItemsPure([missingQueueItem], [], T_SYNC);
  assert.equal(result.failedCount, 1);
  assert.equal(result.nextQueue[0]?.status, "failed");
  assert.ok(result.nextQueue[0]?.lastError);
});
