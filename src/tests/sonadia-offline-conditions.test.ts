import assert from "node:assert/strict";
import test from "node:test";
import { evaluateAdvisory } from "../domain/advisory/index";
import { classifyInquirySyncHttpOutcome } from "../lib/storage/sonadia-inquiry-store";

const NOW = new Date("2026-12-01T10:00:00.000Z");

test("1. Live Sonadia unavailable input deterministically returns cannot_assess", () => {
  const result = evaluateAdvisory(
    {
      windKnots: null,
      gustKnots: null,
      rainfallMmPerHour: null,
      waveHeightMetres: null,
      observedAt: null,
      sourceLabel: "No verified live Sonadia weather source configured",
      isSimulated: false,
    },
    { now: NOW },
  );

  assert.equal(result.status, "cannot_assess");
  assert.equal(result.statusLabel, "Cannot assess");
  assert.ok(result.reasons.length >= 4);
});

test("2. Inquiry sync HTTP outcome classifier maps 201, 400/409, and 503 accurately", () => {
  const ok = classifyInquirySyncHttpOutcome(201, {
    ok: true,
    referenceCode: "ISL-20261201-ABCDEF123456",
  });
  assert.equal(ok.nextState, "submitted");
  assert.equal(ok.referenceCode, "ISL-20261201-ABCDEF123456");

  const dup = classifyInquirySyncHttpOutcome(409, {
    ok: false,
    message: "Duplicate idempotency key",
  });
  assert.equal(dup.nextState, "needs_attention");
  assert.equal(dup.referenceCode, null);

  const bad = classifyInquirySyncHttpOutcome(400, {
    ok: false,
    errors: ["Travel date cannot be in the past."],
  });
  assert.equal(bad.nextState, "needs_attention");

  const retryable = classifyInquirySyncHttpOutcome(503, {
    ok: false,
    message: "Service unavailable",
  });
  assert.equal(retryable.nextState, "failed");
});
