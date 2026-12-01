import assert from "node:assert/strict";
import test from "node:test";
import {
  buildIslandConditionReading,
  ISLANDS,
  OPERATORS,
  ROUTES,
} from "../data/index";
import { evaluateAdvisory } from "../domain/advisory/index";
import {
  createBoatRequest,
  decideBoatRequest,
} from "../domain/requests/index";
import { processQueueItemsPure } from "../lib/offline/queue-processor";
import { loadDurableRequests } from "../lib/storage/indexeddb";
import { loadStoredRequests } from "../lib/storage/request-storage";
import type { OfflineQueueItem } from "../lib/storage/indexeddb";

const NOW = new Date("2026-11-30T12:00:00.000Z");
const LATER = new Date("2026-11-30T12:15:00.000Z");

test("Flow A: Calm -> Visitor creates Pending request -> Operator confirms -> Confirmed", () => {
  const island = ISLANDS[0];
  const route = ROUTES.find((r) => r.destinationId === island.id)!;
  const operator = OPERATORS.find((o) => o.routeIds.includes(route.id))!;

  const reading = buildIslandConditionReading("calm", island.id, NOW);
  const advisory = evaluateAdvisory(reading, { now: NOW });
  assert.equal(advisory.status, "favourable");

  const created = createBoatRequest(
    {
      destinationId: island.id,
      routeId: route.id,
      operatorId: operator.id,
      travelDate: "2026-12-05",
      groupSize: 2,
      tripType: "day",
    },
    { now: NOW, minDate: "2026-11-30", isOnline: true, idGenerator: () => "e2e-a1" },
  );
  assert.equal(created.ok, true);
  if (!created.ok) return;
  assert.equal(created.request.status, "pending");

  const confirmed = decideBoatRequest(created.request, "confirm", {
    operatorId: operator.id,
    now: LATER,
  });
  assert.equal(confirmed.ok, true);
  if (!confirmed.ok) return;
  assert.equal(confirmed.request.status, "confirmed");
  assert.equal(confirmed.request.statusHistory.length, 2);
});

test("Flow B: All 4 islands evaluate deterministically across Calm, Monsoon, Storm, Stale without mutating requests", () => {
  for (const island of ISLANDS) {
    const calm = evaluateAdvisory(
      buildIslandConditionReading("calm", island.id, NOW),
      { now: NOW },
    );
    assert.equal(calm.status, "favourable", `${island.id} calm should be favourable`);

    const monsoon = evaluateAdvisory(
      buildIslandConditionReading("monsoon", island.id, NOW),
      { now: NOW },
    );
    assert.equal(monsoon.status, "caution", `${island.id} monsoon should be caution`);

    const storm = evaluateAdvisory(
      buildIslandConditionReading("storm", island.id, NOW),
      { now: NOW },
    );
    assert.equal(storm.status, "unfavourable", `${island.id} storm should be unfavourable`);

    const stale = evaluateAdvisory(
      buildIslandConditionReading("stale-incomplete", island.id, NOW),
      { now: NOW },
    );
    assert.equal(stale.status, "cannot_assess", `${island.id} stale should be cannot_assess`);
  }
});

test("Flow C: Offline -> Queued offline -> Reconnect sync -> Pending -> Operator declines -> Declined", () => {
  const created = createBoatRequest(
    {
      destinationId: "island-rainhaven",
      routeId: "route-outer-loop-rainhaven",
      operatorId: "op-vespera-ferry-coop",
      travelDate: "2026-12-06",
      groupSize: 5,
      tripType: "overnight",
    },
    { now: NOW, minDate: "2026-11-30", isOnline: false, idGenerator: () => "e2e-c1" },
  );
  assert.equal(created.ok, true);
  if (!created.ok) return;
  assert.equal(created.request.status, "queued_offline");

  const queue: OfflineQueueItem[] = [
    {
      queueId: "q-e2e-c1",
      requestId: created.request.id,
      idempotencyKey: created.request.idempotencyKey!,
      createdAt: created.request.createdAt,
      status: "queued",
      attempts: 0,
      lastError: null,
    },
  ];

  const synced = processQueueItemsPure(queue, [created.request], LATER);
  assert.equal(synced.syncedCount, 1);
  assert.equal(synced.nextRequests[0]?.status, "pending");

  // Re-running sync on reconnect does not duplicate
  const duplicateRun = processQueueItemsPure(
    synced.nextQueue,
    synced.nextRequests,
    LATER,
  );
  assert.equal(duplicateRun.syncedCount, 0);
  assert.equal(duplicateRun.nextRequests.length, 1);

  const declined = decideBoatRequest(synced.nextRequests[0]!, "decline", {
    operatorId: "op-vespera-ferry-coop",
    now: new Date("2026-11-30T12:20:00.000Z"),
  });
  assert.equal(declined.ok, true);
  if (!declined.ok) return;
  assert.equal(declined.request.status, "declined");
  assert.equal(declined.request.statusHistory.length, 3);
});

test("Flow D: Storage helpers fall back gracefully when browser storage/IndexedDB is unavailable", async () => {
  const syncFallback = loadStoredRequests();
  assert.deepEqual(syncFallback, []);

  const durableFallback = await loadDurableRequests();
  assert.deepEqual(durableFallback, []);
});
