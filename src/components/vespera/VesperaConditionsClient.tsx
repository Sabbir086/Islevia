"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  buildIslandConditionReading,
  CONDITION_PROFILES,
  ISLANDS,
  type ConditionScenarioId,
  type IslandId,
} from "@/data";
import {
  evaluateAdvisory,
  getAdvisoryPolicySummary,
  type AdvisoryStatus,
} from "@/domain/advisory";

const BASELINE_ISO = "2026-12-01T10:00:00.000Z";

const STATUS_BADGE_STYLES: Readonly<Record<AdvisoryStatus, string>> = {
  favourable: "border-emerald/40 bg-surface-soft text-forest",
  caution: "border-amber-300 bg-amber-50 text-amber-950",
  unfavourable: "border-red-300 bg-red-50 text-red-900",
  cannot_assess: "border-slate-300 bg-slate-100 text-slate-900",
};

const PRECAUTIONS_BY_STATUS: Readonly<Record<AdvisoryStatus, string>> = {
  favourable:
    "Simulated conditions are within calm thresholds. Standard small-craft lifejackets and daylight crossing windows still apply in any real scenario.",
  caution:
    "Moderate wind, rain, or swell thresholds are reached. Sheltered inner-sound routes (Niltir) may remain calmer than exposed outer ridges (Rainhaven).",
  unfavourable:
    "Hard-stop thresholds are exceeded. Crossings would be suspended in this simulated storm scenario; wait for a calmer window.",
  cannot_assess:
    "Required readings are missing or older than the 180-minute freshness limit. Islevia refuses to guess safety when observations are incomplete or stale.",
};

export function VesperaConditionsClient() {
  const [selectedIslandId, setSelectedIslandId] =
    useState<IslandId>("island-niltir");
  const [scenarioId, setScenarioId] = useState<ConditionScenarioId>("calm");

  const now = useMemo(() => new Date(BASELINE_ISO), []);
  const policy = useMemo(() => getAdvisoryPolicySummary(), []);

  const activeProfile =
    CONDITION_PROFILES.find((p) => p.scenarioId === scenarioId) ??
    CONDITION_PROFILES[0];

  const selectedIsland =
    ISLANDS.find((i) => i.id === selectedIslandId) ?? ISLANDS[0];

  const islandEvaluations = useMemo(() => {
    return ISLANDS.map((island) => {
      const input = buildIslandConditionReading(scenarioId, island.id, now);
      const result = evaluateAdvisory(input, { now });
      return { island, input, result };
    });
  }, [now, scenarioId]);

  const activeEvaluation =
    islandEvaluations.find((e) => e.island.id === selectedIslandId) ??
    islandEvaluations[0];

  return (
    <div className="space-y-8">
      {/* Mandatory Simulated Disclaimer */}
      <div
        role="note"
        className="rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-xs leading-relaxed text-amber-950 sm:text-sm"
      >
        <strong className="font-semibold">Simulated Demonstration:</strong>{" "}
        Environmental conditions shown here are simulated demonstration data,
        not live weather forecasts or official safety guidance. This advisory
        engine is not a maritime safety clearance.
      </div>

      {/* Scenario Selector */}
      <section
        aria-labelledby="scenario-selector-heading"
        className="rounded-3xl border border-border-subtle bg-surface-soft/70 p-5 sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="scenario-selector-heading"
              className="text-base font-semibold text-foreground"
            >
              1. Select simulated condition profile
            </h2>
            <p className="mt-0.5 text-xs text-foreground/75">
              {activeProfile.summary}
            </p>
          </div>
          <span className="self-start rounded-full border border-border-subtle bg-background px-3 py-1 text-[11px] font-semibold text-forest">
            Policy v{policy.policyVersion} · Max age {policy.maxAgeMinutes} min
          </span>
        </div>

        <div
          role="group"
          aria-label="Simulated condition profiles"
          className="mt-4 grid gap-2.5 sm:grid-cols-4"
        >
          {CONDITION_PROFILES.map((profile) => {
            const active = profile.scenarioId === scenarioId;
            return (
              <button
                key={profile.scenarioId}
                type="button"
                aria-pressed={active}
                onClick={() => setScenarioId(profile.scenarioId)}
                className={`rounded-2xl border px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                  active
                    ? "border-forest bg-forest text-white shadow-xs"
                    : "border-border-subtle bg-background text-foreground hover:border-forest/40"
                }`}
              >
                <p className="text-xs font-semibold">{profile.label}</p>
                <p
                  className={`mt-0.5 text-[11px] ${
                    active ? "text-white/80" : "text-foreground/65"
                  }`}
                >
                  Simulated fixture
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Archipelago-wide 4-Island Comparison */}
      <section aria-labelledby="archipelago-status-heading">
        <h2
          id="archipelago-status-heading"
          className="text-base font-semibold text-foreground"
        >
          2. Select an island to inspect its advisory
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {islandEvaluations.map(({ island, result }) => {
            const isSelected = island.id === selectedIslandId;
            return (
              <button
                key={island.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedIslandId(island.id)}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                  isSelected
                    ? "border-forest bg-surface-soft ring-2 ring-forest/20"
                    : "border-border-subtle bg-background hover:border-forest/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-foreground">
                    {island.name}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_STYLES[result.status]}`}
                  >
                    {result.statusLabel}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-foreground/70">
                  {island.regionLabel}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Detailed Evaluation Card */}
      <section
        aria-labelledby="advisory-detail-heading"
        className="rounded-3xl border border-border-subtle bg-background p-6 shadow-xs sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-forest">
              Deterministic Advisory Result · {activeProfile.label}
            </p>
            <h2
              id="advisory-detail-heading"
              className="mt-1 text-2xl font-bold text-foreground"
            >
              {selectedIsland.name} — {activeEvaluation.result.statusLabel}
            </h2>
            <p className="mt-1 text-xs text-foreground/70">
              Source: {activeEvaluation.result.sourceLabel ?? "Simulated fixture"} ·{" "}
              {activeEvaluation.result.dataAgeMinutes !== null
                ? `Data age: ${activeEvaluation.result.dataAgeMinutes} min`
                : "Timestamp missing"}
            </p>
          </div>

          <span
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${
              STATUS_BADGE_STYLES[activeEvaluation.result.status]
            }`}
          >
            {activeEvaluation.result.statusLabel}
          </span>
        </div>

        {/* Checked Metrics */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {activeEvaluation.result.checkedMetrics.map((m) => (
            <div
              key={m.metric}
              className="rounded-2xl border border-border-subtle bg-surface-soft/60 p-4"
            >
              <p className="text-xs font-medium text-foreground/70">
                {m.label}
              </p>
              <p className="mt-1 text-xl font-bold text-foreground">
                {m.value !== null ? `${m.value} ${m.unit}` : "Missing"}
              </p>
              <p className="mt-1 text-[11px] text-foreground/65">
                Caution ≥ {m.cautionAtOrAbove} · Unfavourable ≥{" "}
                {m.unfavourableAtOrAbove} {m.unit}
              </p>
            </div>
          ))}
        </div>

        {/* Reasoning & Precautions */}
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-border-subtle bg-surface-soft/40 p-5">
            <h3 className="text-sm font-semibold text-foreground">
              Reasoning behind this outcome
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-foreground/80">
              {activeEvaluation.result.reasons.map((r) => (
                <li key={`${r.code}-${r.metric ?? "general"}`}>
                  • {r.message}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-surface-soft/40 p-5">
            <h3 className="text-sm font-semibold text-foreground">
              Recommended precautions &amp; limitations
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-foreground/80">
              {PRECAUTIONS_BY_STATUS[activeEvaluation.result.status]}
            </p>
            <p className="mt-2 text-[11px] text-foreground/65">
              {activeEvaluation.result.policyDisclaimer}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-5">
          <Link
            href={`/islands/${selectedIsland.slug}`}
            className="text-sm font-semibold text-forest hover:underline"
          >
            Explore {selectedIsland.name} →
          </Link>
          <Link
            href={`/plan?island=${selectedIsland.slug}`}
            className="rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-white hover:bg-forest/90"
          >
            Plan Journey to {selectedIsland.name} →
          </Link>
        </div>
      </section>
    </div>
  );
}
