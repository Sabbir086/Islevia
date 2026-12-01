import assert from "node:assert/strict";
import test from "node:test";
import {
  createBoatRequest,
  decideBoatRequest,
  REQUEST_STATUS_META,
} from "../domain/requests/index";

const NOW = new Date("2026-11-30T12:00:00.000Z");
const LATER = new Date("2026-11-30T12:10:00.000Z");

test("1. Visitor creates a valid online request and it starts as pending", () => {
  const result = createBoatRequest(
    {
      destinationId: "island-niltir",
      routeId: "route-haven-niltir",
      operatorId: "op-green-current",
      travelDate: "2026-12-02",
      groupSize: 4,
      tripType: "day",
    },
    {
      now: NOW,
      minDate: "2026-11-30",
      isOnline: true,
      idGenerator: () => "req-test-1",
    },
  );

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.request.id, "req-test-1");
    assert.equal(result.request.status, "pending");
    assert.equal(result.request.statusHistory.length, 1);
    assert.equal(result.request.statusHistory[0]?.status, "pending");
    assert.equal(
      REQUEST_STATUS_META[result.request.status].description,
      "Waiting for the demo boat operator to respond.",
    );
  }
});

test("2. Assigned operator confirms a pending request and records history", () => {
  const created = createBoatRequest(
    {
      destinationId: "island-niltir",
      routeId: "route-haven-niltir",
      operatorId: "op-green-current",
      travelDate: "2026-12-02",
      groupSize: 4,
      tripType: "day",
    },
    { now: NOW, minDate: "2026-11-30", idGenerator: () => "req-confirm-1" },
  );
  assert.equal(created.ok, true);
  if (!created.ok) return;

  const confirmed = decideBoatRequest(created.request, "confirm", {
    operatorId: "op-green-current",
    now: LATER,
  });

  assert.equal(confirmed.ok, true);
  if (confirmed.ok) {
    assert.equal(confirmed.request.status, "confirmed");
    assert.equal(confirmed.request.statusHistory.length, 2);
    assert.equal(confirmed.request.statusHistory[1]?.status, "confirmed");
    assert.equal(confirmed.request.updatedAt, LATER.toISOString());
  }
});

test("3. Assigned operator declines a separate pending request", () => {
  const created = createBoatRequest(
    {
      destinationId: "island-mossreach",
      routeId: "route-haven-mossreach",
      operatorId: "op-tideglass-skiff",
      travelDate: "2026-12-03",
      groupSize: 3,
      tripType: "overnight",
    },
    { now: NOW, minDate: "2026-11-30", idGenerator: () => "req-decline-1" },
  );
  assert.equal(created.ok, true);
  if (!created.ok) return;

  const declined = decideBoatRequest(created.request, "decline", {
    operatorId: "op-tideglass-skiff",
    now: LATER,
  });

  assert.equal(declined.ok, true);
  if (declined.ok) {
    assert.equal(declined.request.status, "declined");
    assert.equal(declined.request.statusHistory.length, 2);
    assert.equal(declined.request.statusHistory[1]?.status, "declined");
  }
});

test("4. Duplicate or conflicting operator decisions are prevented", () => {
  const created = createBoatRequest(
    {
      destinationId: "island-niltir",
      routeId: "route-haven-niltir",
      operatorId: "op-green-current",
      travelDate: "2026-12-02",
      groupSize: 2,
      tripType: "day",
    },
    { now: NOW, minDate: "2026-11-30" },
  );
  assert.equal(created.ok, true);
  if (!created.ok) return;

  const confirmed = decideBoatRequest(created.request, "confirm", {
    operatorId: "op-green-current",
    now: LATER,
  });
  assert.equal(confirmed.ok, true);
  if (!confirmed.ok) return;

  const secondDecision = decideBoatRequest(confirmed.request, "decline", {
    operatorId: "op-green-current",
    now: LATER,
  });
  assert.equal(secondDecision.ok, false);
  if (!secondDecision.ok) {
    assert.equal(secondDecision.errorCode, "INVALID_STATUS_TRANSITION");
  }
});

test("5. Different operator cannot act on another operator's request", () => {
  const created = createBoatRequest(
    {
      destinationId: "island-niltir",
      routeId: "route-haven-niltir",
      operatorId: "op-green-current",
      travelDate: "2026-12-02",
      groupSize: 2,
      tripType: "day",
    },
    { now: NOW, minDate: "2026-11-30" },
  );
  assert.equal(created.ok, true);
  if (!created.ok) return;

  const unauthorized = decideBoatRequest(created.request, "confirm", {
    operatorId: "op-vespera-ferry-coop",
    now: LATER,
  });
  assert.equal(unauthorized.ok, false);
  if (!unauthorized.ok) {
    assert.equal(unauthorized.errorCode, "UNAUTHORIZED_DEMO_OPERATOR");
  }
});

test("6. Invalid capacity, route mismatch, and past date are rejected; offline queues locally", () => {
  const overCapacity = createBoatRequest(
    {
      destinationId: "island-tideglass",
      routeId: "route-haven-tideglass",
      operatorId: "op-tideglass-skiff", // capacity 8
      travelDate: "2026-12-02",
      groupSize: 12,
      tripType: "day",
    },
    { now: NOW, minDate: "2026-11-30" },
  );
  assert.equal(overCapacity.ok, false);
  if (!overCapacity.ok) {
    assert.equal(overCapacity.errorCode, "CAPACITY_EXCEEDED");
  }

  const routeMismatch = createBoatRequest(
    {
      destinationId: "island-rainhaven",
      routeId: "route-outer-loop-rainhaven",
      operatorId: "op-green-current", // does not serve rainhaven
      travelDate: "2026-12-02",
      groupSize: 2,
      tripType: "day",
    },
    { now: NOW, minDate: "2026-11-30" },
  );
  assert.equal(routeMismatch.ok, false);
  if (!routeMismatch.ok) {
    assert.equal(routeMismatch.errorCode, "OPERATOR_ROUTE_MISMATCH");
  }

  const pastDate = createBoatRequest(
    {
      destinationId: "island-niltir",
      routeId: "route-haven-niltir",
      operatorId: "op-green-current",
      travelDate: "2026-11-20",
      groupSize: 2,
      tripType: "day",
    },
    { now: NOW, minDate: "2026-11-30" },
  );
  assert.equal(pastDate.ok, false);
  if (!pastDate.ok) {
    assert.equal(pastDate.errorCode, "INVALID_DATE");
  }

  const offlineAttempt = createBoatRequest(
    {
      destinationId: "island-niltir",
      routeId: "route-haven-niltir",
      operatorId: "op-green-current",
      travelDate: "2026-12-02",
      groupSize: 2,
      tripType: "day",
    },
    { now: NOW, minDate: "2026-11-30", isOnline: false },
  );
  assert.equal(offlineAttempt.ok, true);
  if (offlineAttempt.ok) {
    assert.equal(offlineAttempt.request.status, "queued_offline");
  }
});
