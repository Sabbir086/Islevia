import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  buildIslandConditionReading,
  CONDITION_PROFILES,
  HARBOURS,
  ISLANDS,
  OPERATORS,
  ROUTES,
} from "../data/index";

test("islands dataset has 3-4 distinct fictional islands with valid local image paths", () => {
  assert.ok(ISLANDS.length >= 3 && ISLANDS.length <= 4);

  const ids = new Set<string>();
  const slugs = new Set<string>();
  const descriptions = new Set<string>();
  const images = new Set<string>();

  for (const island of ISLANDS) {
    assert.equal(island.isFictional, true);
    assert.ok(!ids.has(island.id), `Duplicate island id: ${island.id}`);
    assert.ok(!slugs.has(island.slug), `Duplicate island slug: ${island.slug}`);
    assert.ok(
      !descriptions.has(island.shortDescription),
      `Duplicate island description for ${island.id}`,
    );
    assert.ok(
      !images.has(island.heroImage),
      `Duplicate island heroImage for ${island.id}`,
    );
    assert.ok(island.naturalHighlights.length >= 2);
    assert.ok(island.imageAlt.trim().length > 0);

    const publicImagePath = path.join(process.cwd(), "public", island.heroImage);
    assert.ok(
      fs.existsSync(publicImagePath),
      `Missing local image asset: ${publicImagePath}`,
    );

    ids.add(island.id);
    slugs.add(island.slug);
    descriptions.add(island.shortDescription);
    images.add(island.heroImage);
  }
});

test("routes dataset has at least 3 valid routes whose stops and endpoints resolve", () => {
  assert.ok(ROUTES.length >= 3);

  const routeIds = new Set<string>();
  const validStopIds = new Set<string>([
    ...HARBOURS.map((h) => h.id),
    ...ISLANDS.map((i) => i.id),
  ]);
  const islandIds = new Set<string>(ISLANDS.map((i) => i.id));

  for (const route of ROUTES) {
    assert.equal(route.isFictional, true);
    assert.ok(!routeIds.has(route.id), `Duplicate route id: ${route.id}`);
    assert.ok(validStopIds.has(route.originId), `Invalid originId: ${route.originId}`);
    assert.ok(
      islandIds.has(route.destinationId),
      `Invalid destinationId: ${route.destinationId}`,
    );
    assert.ok(route.stops.length >= 2);
    assert.equal(route.stops[0], route.originId);
    assert.equal(route.stops[route.stops.length - 1], route.destinationId);
    assert.ok(route.durationMinutes > 0);

    for (const stopId of route.stops) {
      assert.ok(validStopIds.has(stopId), `Invalid stopId ${stopId} in ${route.id}`);
    }

    routeIds.add(route.id);
  }
});

test("operators dataset has 2-3 fictional operators with valid routeIds and capacities", () => {
  assert.ok(OPERATORS.length >= 2 && OPERATORS.length <= 3);

  const operatorIds = new Set<string>();
  const validRouteIds = new Set<string>(ROUTES.map((r) => r.id));

  for (const operator of OPERATORS) {
    assert.equal(operator.isDemoOperator, true);
    assert.ok(!operatorIds.has(operator.id), `Duplicate operator id: ${operator.id}`);
    assert.ok(operator.capacity > 0 && operator.capacity <= 50);
    assert.ok(operator.routeIds.length >= 1);
    assert.ok(operator.availableSlots.length >= 1);

    for (const routeId of operator.routeIds) {
      assert.ok(
        validRouteIds.has(routeId),
        `Invalid routeId ${routeId} in operator ${operator.id}`,
      );
    }

    for (const slot of operator.availableSlots) {
      assert.ok(slot.seatsRemaining >= 0 && slot.seatsRemaining <= operator.capacity);
    }

    operatorIds.add(operator.id);
  }
});

test("condition profiles cover calm, monsoon, storm, and stale-incomplete deterministically", () => {
  const scenarioIds = new Set(CONDITION_PROFILES.map((p) => p.scenarioId));
  assert.ok(scenarioIds.has("calm"));
  assert.ok(scenarioIds.has("monsoon"));
  assert.ok(scenarioIds.has("storm"));
  assert.ok(scenarioIds.has("stale-incomplete"));

  const fixedNow = new Date("2026-11-30T12:00:00.000Z");

  for (const profile of CONDITION_PROFILES) {
    assert.equal(profile.isSimulated, true);
    for (const island of ISLANDS) {
      const reading = buildIslandConditionReading(
        profile.scenarioId,
        island.id,
        fixedNow,
      );
      assert.equal(reading.isSimulated, true);
      assert.equal(reading.islandId, island.id);
      assert.equal(reading.scenarioId, profile.scenarioId);
      assert.ok(reading.sourceLabel.includes("simulation"));
      if (reading.observedAt !== null) {
        assert.equal(
          Number.isNaN(Date.parse(reading.observedAt)),
          false,
          `Invalid ISO timestamp for ${profile.scenarioId}/${island.id}`,
        );
      }
    }
  }

  // Verify stale-incomplete fixture exercises both >3h stale and missing fields
  const niltirStale = buildIslandConditionReading(
    "stale-incomplete",
    "island-niltir",
    fixedNow,
  );
  assert.ok(niltirStale.observedAt !== null);
  const ageMs = fixedNow.getTime() - Date.parse(niltirStale.observedAt);
  assert.ok(ageMs > 3 * 60 * 60 * 1000);

  const mossreachIncomplete = buildIslandConditionReading(
    "stale-incomplete",
    "island-mossreach",
    fixedNow,
  );
  assert.equal(mossreachIncomplete.waveHeightMetres, null);

  const rainhavenNoTimestamp = buildIslandConditionReading(
    "stale-incomplete",
    "island-rainhaven",
    fixedNow,
  );
  assert.equal(rainhavenNoTimestamp.observedAt, null);
});
