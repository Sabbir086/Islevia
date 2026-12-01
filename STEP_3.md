# STEP 3 — Deterministic Advisory Engine & Automated Tests

**Goal:** Implement a pure, explainable rule engine that classifies simulated conditions as Favourable, Caution, Unfavourable, or Cannot assess.

**Read first:** `PROJECT_BRIEF.md` in full.  
**Previous step:** Step 2 must be reviewed and committed.  
**Expected result:** A standalone TypeScript rule engine, visible policy configuration, readable reason messages, and automated tests.

---

## 1. Agent instruction

Implement the advisory logic as domain code independent from React/UI. The result must be deterministic: identical inputs, policy, and evaluation time produce identical outputs. Do not use an LLM, network service, random values, or hidden heuristic.

Do not build the visitor dashboard in this step. Provide tests and a small readable explanation of the policy so the UI can consume it in Step 4.

## 2. Required statuses

Use a constrained union/enum:

```ts
type AdvisoryStatus =
  | "favourable"
  | "caution"
  | "unfavourable"
  | "cannot_assess";
```

The UI label may use title case:

- Favourable
- Caution
- Unfavourable
- Cannot assess

Do not create additional status variants in this step.

## 3. Required policy configuration

Create one named policy module (for example, `src/domain/advisory/policy.ts`). Start with the provisional demo-only thresholds in `PROJECT_BRIEF.md`:

| Metric | Caution threshold | Unfavourable threshold |
|---|---:|---:|
| Sustained wind | >= 15 knots | >= 25 knots |
| Gusts | >= 20 knots | >= 32 knots |
| Rainfall | >= 5 mm/hour | >= 20 mm/hour |
| Wave height | >= 1.2 metres | >= 2.5 metres |
| Freshness | Older than 3 hours → Cannot assess | Older than 3 hours → Cannot assess |

The policy must include:

- A clear `policyVersion`.
- Units in field names or comments.
- A maximum age value and unit.
- A clear note: **illustrative demo thresholds only; not a maritime safety standard**.

Do not add thresholds for metrics that the data model does not contain.

## 4. Evaluation algorithm

Create a pure function, for example:

```ts
evaluateAdvisory(conditions, { now, policy })
```

It must return:

- `status`
- `reasons` (stable reason codes and human-readable messages)
- `checkedMetrics` or equivalent diagnostic details
- `policyVersion`
- `dataAgeMinutes` when calculable
- `sourceLabel`
- `isSimulated`

### Required order of evaluation

1. **Validate required values.** Check that every required metric exists, is finite, and is within a sensible non-negative numeric domain. Validate the timestamp and source label.
2. **Check freshness.** If required data is missing/invalid or older than the configured maximum age, return Cannot assess. Do not replace a missing number with zero. Do not treat stale values as current.
3. **Check hard-stop thresholds.** If any fresh metric reaches or exceeds an Unfavourable threshold, return Unfavourable and list every triggered hard-stop reason.
4. **Check caution thresholds.** If no hard-stop is triggered but one or more caution thresholds are reached, return Caution and list all triggered caution reasons.
5. **Otherwise return Favourable.** Include a reason that all required values are present, fresh, and below the configured caution thresholds.

If the input is stale, the result must be Cannot assess even when an old value crossed a threshold. The UI can show last-known figures separately with a stale label; do not present them as current hazard determinations.

### Human-readable reason examples

- “Sustained wind is at or above the demo caution threshold (15 knots).”
- “Wave height is at or above the demo unfavourable threshold (2.5 metres).”
- “The conditions snapshot is older than 3 hours, so the app cannot assess it.”
- “Rainfall data is missing, so the app cannot assess the conditions.”

Avoid wording such as “safe to travel” or “the route is safe”.

## 5. Required automated test cases

Write unit tests for at least:

1. Fresh, complete values below all caution thresholds → Favourable.
2. Sustained wind at exactly the caution threshold → Caution.
3. Gusts at exactly the unfavourable threshold → Unfavourable.
4. Rainfall at exactly the unfavourable threshold → Unfavourable.
5. Wave height at exactly the caution threshold → Caution.
6. Multiple caution triggers → Caution with all reasons included.
7. Multiple hard-stop triggers → Unfavourable with all reasons included.
8. Missing required metric → Cannot assess.
9. `NaN`, Infinity, negative, or otherwise invalid metric → Cannot assess.
10. Timestamp older than maximum age → Cannot assess.
11. Timestamp exactly at the maximum-age boundary → documented, deterministic boundary behavior.
12. Future timestamp beyond a small allowed clock-skew tolerance → Cannot assess (or explicitly reject as invalid; choose and test one policy).
13. Same input and injected `now` → identical output.
14. A stale dataset that previously had a storm value → Cannot assess, not Unfavourable.

Use the repository's existing test framework. If no test framework exists, add the smallest suitable TypeScript-compatible test tool and explain why. Do not add a large testing stack.

## 6. UI handoff contract

Export typed values that Step 4 can render without re-implementing rules. Provide a small policy summary object or formatter so the interface can display:

- Which metrics are checked.
- Caution and Unfavourable thresholds.
- Maximum data age.
- Demo-only disclaimer.

The UI must not duplicate numeric threshold checks in JSX.

## 7. Out of scope for this step

- No React components, page layout, advisory cards, or weather dashboard.
- No live weather/tide API or external forecast.
- No LLM-based decision logic.
- No route re-routing or booking restriction logic unless already explicitly required by the domain contract.
- No production maritime risk model or claim of certification.

## 8. Acceptance criteria — Done when

- [ ] Advisory is implemented in a pure function independent of UI.
- [ ] Thresholds live in one named policy file.
- [ ] The policy carries a version and demo-only disclaimer.
- [ ] All four statuses can be produced by test fixtures.
- [ ] Missing, invalid, and stale data return Cannot assess.
- [ ] Reasons are stable, human-readable, and include the relevant metric/threshold.
- [ ] Boundary conditions are tested.
- [ ] Automated tests pass.
- [ ] TypeScript and production build pass.
- [ ] No LLM/API dependency or duplicated UI rule logic is introduced.

## 9. Manual verification

- [ ] Run the unit test command and confirm all cases pass.
- [ ] Read the policy file and confirm the thresholds are understandable.
- [ ] Trace one Calm fixture, one Monsoon fixture, one Storm fixture, and one stale fixture through the evaluation function.
- [ ] Confirm the output never says a route is “safe”.

## 10. Human review gate — mandatory

Before Step 4, review the policy thresholds and test cases. The thresholds are illustrative demo values, not official Vespera rules. Replace them only after the official scenario or a qualified source provides relevant requirements. Do not present the prototype rule set as real-world marine guidance.

## 11. Explain it back

1. Why does data freshness get checked before threshold classification?
2. What is the difference between Caution and Cannot assess?
3. Why is the advisory function easier to test when it receives `now` as an input?

## 12. Commit suggestion

```text
step-3-advisory-engine
```

## 13. Agent completion report

List the policy thresholds, test count, test command/result, all status fixtures, and any boundary decisions. Include one example input and output for each status.

**Stop after Step 3. Ask for human review of the advisory rules before starting Step 4.**
