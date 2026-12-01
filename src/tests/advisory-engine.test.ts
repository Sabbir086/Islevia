import assert from "node:assert/strict";
import test from "node:test";
import { buildIslandConditionReading } from "../data/index";
import {
  DEMO_ADVISORY_POLICY,
  evaluateAdvisory,
  getAdvisoryPolicySummary,
  type AdvisoryInput,
} from "../domain/advisory/index";

const NOW = new Date("2026-11-30T12:00:00.000Z");

function freshCalmBase(overrides: Partial<AdvisoryInput> = {}): AdvisoryInput {
  return {
    windKnots: 8,
    gustKnots: 12,
    rainfallMmPerHour: 0,
    waveHeightMetres: 0.4,
    observedAt: new Date(NOW.getTime() - 15 * 60_000).toISOString(),
    sourceLabel: "Vespera demo simulation — Unit test",
    isSimulated: true,
    ...overrides,
  };
}

test("1. Fresh complete values below all caution thresholds return favourable", () => {
  const result = evaluateAdvisory(freshCalmBase(), { now: NOW });
  assert.equal(result.status, "favourable");
  assert.equal(result.statusLabel, "Favourable");
  assert.equal(result.reasons[0]?.code, "ALL_METRICS_FAVOURABLE");
  assert.equal(result.policyVersion, DEMO_ADVISORY_POLICY.policyVersion);
  assert.equal(result.dataAgeMinutes, 15);
  assert.equal(result.isSimulated, true);
});

test("2. Sustained wind at exact caution threshold (15 kt) returns caution", () => {
  const result = evaluateAdvisory(freshCalmBase({ windKnots: 15 }), { now: NOW });
  assert.equal(result.status, "caution");
  assert.equal(result.statusLabel, "Caution");
  assert.deepEqual(
    result.reasons.map((r) => r.code),
    ["WIND_CAUTION"],
  );
});

test("3. Gusts at exact unfavourable threshold (32 kt) returns unfavourable", () => {
  const result = evaluateAdvisory(freshCalmBase({ gustKnots: 32 }), { now: NOW });
  assert.equal(result.status, "unfavourable");
  assert.equal(result.statusLabel, "Unfavourable");
  assert.deepEqual(
    result.reasons.map((r) => r.code),
    ["GUST_UNFAVOURABLE"],
  );
});

test("4. Rainfall at exact unfavourable threshold (20 mm/hr) returns unfavourable", () => {
  const result = evaluateAdvisory(
    freshCalmBase({ rainfallMmPerHour: 20 }),
    { now: NOW },
  );
  assert.equal(result.status, "unfavourable");
  assert.deepEqual(
    result.reasons.map((r) => r.code),
    ["RAINFALL_UNFAVOURABLE"],
  );
});

test("5. Wave height at exact caution threshold (1.2 m) returns caution", () => {
  const result = evaluateAdvisory(
    freshCalmBase({ waveHeightMetres: 1.2 }),
    { now: NOW },
  );
  assert.equal(result.status, "caution");
  assert.deepEqual(
    result.reasons.map((r) => r.code),
    ["WAVE_CAUTION"],
  );
});

test("6. Multiple caution triggers return caution with all reasons listed", () => {
  const result = evaluateAdvisory(
    freshCalmBase({
      windKnots: 16,
      gustKnots: 22,
      rainfallMmPerHour: 7,
      waveHeightMetres: 1.5,
    }),
    { now: NOW },
  );
  assert.equal(result.status, "caution");
  assert.deepEqual(
    result.reasons.map((r) => r.code),
    ["WIND_CAUTION", "GUST_CAUTION", "RAINFALL_CAUTION", "WAVE_CAUTION"],
  );
});

test("7. Multiple hard-stop triggers return unfavourable with all hard-stop reasons", () => {
  const result = evaluateAdvisory(
    freshCalmBase({
      windKnots: 25,
      gustKnots: 35,
      rainfallMmPerHour: 22,
      waveHeightMetres: 2.5,
    }),
    { now: NOW },
  );
  assert.equal(result.status, "unfavourable");
  assert.deepEqual(
    result.reasons.map((r) => r.code),
    [
      "WIND_UNFAVOURABLE",
      "GUST_UNFAVOURABLE",
      "RAINFALL_UNFAVOURABLE",
      "WAVE_UNFAVOURABLE",
    ],
  );
});

test("8. Missing required metric returns cannot_assess without substituting zero", () => {
  const result = evaluateAdvisory(
    freshCalmBase({ rainfallMmPerHour: null }),
    { now: NOW },
  );
  assert.equal(result.status, "cannot_assess");
  assert.equal(result.statusLabel, "Cannot assess");
  assert.ok(result.reasons.some((r) => r.code === "METRIC_MISSING"));
});

test("9. NaN, Infinity, negative, or non-numeric metrics return cannot_assess", () => {
  for (const invalidVal of [Number.NaN, Number.POSITIVE_INFINITY, -1]) {
    const result = evaluateAdvisory(
      freshCalmBase({ windKnots: invalidVal }),
      { now: NOW },
    );
    assert.equal(result.status, "cannot_assess");
    assert.ok(result.reasons.some((r) => r.code === "METRIC_INVALID"));
  }
});

test("10. Timestamp older than maximum age (181 min > 180 min) returns cannot_assess", () => {
  const result = evaluateAdvisory(
    freshCalmBase({
      observedAt: new Date(NOW.getTime() - 181 * 60_000).toISOString(),
    }),
    { now: NOW },
  );
  assert.equal(result.status, "cannot_assess");
  assert.equal(result.dataAgeMinutes, 181);
  assert.ok(result.reasons.some((r) => r.code === "DATA_STALE"));
});

test("11. Timestamp exactly at maximum-age boundary (180 min) is still fresh and deterministic", () => {
  const result = evaluateAdvisory(
    freshCalmBase({
      observedAt: new Date(NOW.getTime() - 180 * 60_000).toISOString(),
    }),
    { now: NOW },
  );
  assert.equal(result.dataAgeMinutes, 180);
  assert.equal(result.status, "favourable");
});

test("12. Future timestamp beyond clock-skew tolerance (> 5 min) returns cannot_assess", () => {
  const slightlyAhead = evaluateAdvisory(
    freshCalmBase({
      observedAt: new Date(NOW.getTime() + 4 * 60_000).toISOString(),
    }),
    { now: NOW },
  );
  assert.equal(slightlyAhead.status, "favourable");

  const tooFarAhead = evaluateAdvisory(
    freshCalmBase({
      observedAt: new Date(NOW.getTime() + 6 * 60_000).toISOString(),
    }),
    { now: NOW },
  );
  assert.equal(tooFarAhead.status, "cannot_assess");
  assert.ok(tooFarAhead.reasons.some((r) => r.code === "TIMESTAMP_FUTURE"));
});

test("13. Identical input and injected now always produce identical output", () => {
  const input = freshCalmBase({ windKnots: 17, waveHeightMetres: 1.4 });
  const first = evaluateAdvisory(input, { now: NOW });
  const second = evaluateAdvisory(input, { now: NOW });
  assert.deepEqual(first, second);
});

test("14. Stale dataset with storm values returns cannot_assess, not unfavourable", () => {
  const result = evaluateAdvisory(
    freshCalmBase({
      windKnots: 35,
      gustKnots: 45,
      rainfallMmPerHour: 30,
      waveHeightMetres: 3.5,
      observedAt: new Date(NOW.getTime() - 240 * 60_000).toISOString(),
    }),
    { now: NOW },
  );
  assert.equal(result.status, "cannot_assess");
  assert.ok(result.reasons.some((r) => r.code === "DATA_STALE"));
  assert.ok(!result.reasons.some((r) => r.code.endsWith("_UNFAVOURABLE")));
});

test("15. Step 2 seeded condition profiles evaluate to expected statuses", () => {
  const calmReading = buildIslandConditionReading("calm", "island-niltir", NOW);
  assert.equal(evaluateAdvisory(calmReading, { now: NOW }).status, "favourable");

  const monsoonReading = buildIslandConditionReading("monsoon", "island-niltir", NOW);
  assert.equal(evaluateAdvisory(monsoonReading, { now: NOW }).status, "caution");

  const stormReading = buildIslandConditionReading("storm", "island-niltir", NOW);
  assert.equal(evaluateAdvisory(stormReading, { now: NOW }).status, "unfavourable");

  const staleReading = buildIslandConditionReading(
    "stale-incomplete",
    "island-niltir",
    NOW,
  );
  assert.equal(evaluateAdvisory(staleReading, { now: NOW }).status, "cannot_assess");

  const incompleteReading = buildIslandConditionReading(
    "stale-incomplete",
    "island-mossreach",
    NOW,
  );
  assert.equal(
    evaluateAdvisory(incompleteReading, { now: NOW }).status,
    "cannot_assess",
  );
});

test("16. Policy summary exposes UI handoff metadata and avoids unsafe guarantee claims", () => {
  const summary = getAdvisoryPolicySummary();
  assert.equal(summary.policyVersion, "demo-vespera-v1");
  assert.equal(summary.maxAgeHours, 3);
  assert.equal(summary.metrics.length, 4);
  assert.ok(summary.disclaimer.toLowerCase().includes("illustrative demo"));

  const calmResult = evaluateAdvisory(freshCalmBase(), { now: NOW });
  for (const reason of calmResult.reasons) {
    assert.equal(/\bsafe\b/i.test(reason.message), false);
  }
});
