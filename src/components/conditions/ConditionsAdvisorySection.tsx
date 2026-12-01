"use client";

import type { ReactNode } from "react";
import {
  CONDITION_PROFILES,
  type ConditionScenarioId,
  type Island,
  type IslandConditionReading,
} from "@/data";
import {
  getAdvisoryPolicySummary,
  type AdvisoryResult,
  type AdvisoryStatus,
} from "@/domain/advisory";

interface ConditionsAdvisorySectionProps {
  selectedIsland: Island;
  scenarioId: ConditionScenarioId;
  reading: IslandConditionReading;
  advisory: AdvisoryResult;
  isOnline: boolean;
  lastCachedAt: string | null;
  onSelectScenario: (id: ConditionScenarioId) => void;
}

const STATUS_STYLES: Readonly<
  Record<
    AdvisoryStatus,
    {
      container: string;
      badge: string;
      icon: ReactNode;
    }
  >
> = {
  favourable: {
    container: "border-emerald/40 bg-surface-soft",
    badge: "bg-forest text-background",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
        />
      </svg>
    ),
  },
  caution: {
    container: "border-amber-500/50 bg-amber-50/90",
    badge: "bg-amber-800 text-white",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
        />
      </svg>
    ),
  },
  unfavourable: {
    container: "border-red-500/50 bg-red-50/90",
    badge: "bg-red-800 text-white",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9.75 9.75l4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
        />
      </svg>
    ),
  },
  cannot_assess: {
    container: "border-slate-400/60 bg-slate-100/90",
    badge: "bg-slate-800 text-white",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z"
        />
      </svg>
    ),
  },
};

export function ConditionsAdvisorySection({
  selectedIsland,
  scenarioId,
  reading,
  advisory,
  isOnline,
  lastCachedAt,
  onSelectScenario,
}: ConditionsAdvisorySectionProps) {
  const policySummary = getAdvisoryPolicySummary();
  const statusStyle = STATUS_STYLES[advisory.status];

  const isStale =
    advisory.dataAgeMinutes !== null &&
    advisory.dataAgeMinutes > policySummary.maxAgeMinutes;

  const formattedObservedAt = reading.observedAt
    ? new Date(reading.observedAt).toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "UTC",
      }) + " UTC"
    : "Missing timestamp";

  return (
    <section
      id="conditions"
      aria-labelledby="conditions-heading"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-forest">
              Step 2 · Simulated Conditions &amp; Advisory
            </p>
            <span className="rounded-full border border-forest/30 bg-surface-soft px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-forest">
              SIMULATED
            </span>
          </div>
          <h2
            id="conditions-heading"
            className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
          >
            {selectedIsland.name} crossing conditions
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-foreground/75 sm:text-base">
            Evaluated deterministically by the DwipPath rule engine using
            seeded demo scenarios—never live weather or AI guesses.
          </p>
        </div>

        {/* Demo Mode Scenario Switcher */}
        <div
          aria-label="Demo weather scenario controls"
          className="rounded-2xl border border-border-subtle bg-surface-soft p-3"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-forest">
            Demo Mode · Switch Scenario
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {CONDITION_PROFILES.map((profile) => {
              const active = profile.scenarioId === scenarioId;
              const shortLabel =
                profile.scenarioId === "stale-incomplete"
                  ? "Stale / Missing"
                  : profile.label;

              return (
                <button
                  key={profile.scenarioId}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectScenario(profile.scenarioId)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                    active
                      ? "bg-forest text-background"
                      : "border border-border-subtle bg-background text-foreground hover:bg-background/80"
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Advisory Status Card (rendered before metric cards on all viewports) */}
      <div
        role="status"
        aria-live="polite"
        className={`mt-6 rounded-2xl border p-5 sm:p-6 ${statusStyle.container}`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold ${statusStyle.badge}`}
              >
                {statusStyle.icon}
                {advisory.statusLabel}
              </span>

              {isStale && (
                <span className="rounded-full border border-slate-400 bg-white px-3 py-1 text-xs font-semibold text-slate-800">
                  Stale snapshot (&gt; {policySummary.maxAgeHours}h)
                </span>
              )}
            </div>

            {advisory.status === "cannot_assess" && (
              <p className="text-sm font-medium text-slate-900">
                We can&apos;t assess the conditions because some information is
                missing or too old.
              </p>
            )}

            <ul className="space-y-1.5 text-sm text-foreground">
              {advisory.reasons.map((reason, idx) => (
                <li key={`${reason.code}-${idx}`} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/60" />
                  <span>{reason.message}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="shrink-0 rounded-xl border border-foreground/10 bg-background/80 p-3.5 text-xs text-foreground/80 sm:min-w-[230px]">
            <p className="font-semibold text-foreground">Observation metadata</p>
            <p className="mt-1">{reading.sourceLabel}</p>
            <p className="mt-1">Observed: {formattedObservedAt}</p>
            <p className="mt-1">
              Age:{" "}
              {advisory.dataAgeMinutes !== null
                ? `${Math.round(advisory.dataAgeMinutes)} min`
                : "Unavailable"}
            </p>
            {lastCachedAt && (
              <p className="mt-1 text-[11px] text-foreground/70">
                Device cache:{" "}
                {new Date(lastCachedAt).toLocaleString("en-US", {
                  dateStyle: "short",
                  timeStyle: "short",
                })}
              </p>
            )}
          </div>
        </div>

        {!isOnline && (
          <p
            role="status"
            className="mt-4 rounded-xl border border-amber-400/60 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900"
          >
            Offline cached snapshot: You are viewing simulated data saved on
            this device. It may be outdated and is not a live weather feed.
          </p>
        )}

        <p className="mt-4 border-t border-foreground/10 pt-3 text-xs leading-relaxed text-foreground/80">
          <strong>Disclaimer:</strong> {advisory.policyDisclaimer}
        </p>
      </div>

      {/* 4 Simulated Metric Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {advisory.checkedMetrics.map((metric) => (
          <div
            key={metric.metric}
            className="rounded-2xl border border-border-subtle bg-background p-4 shadow-2xs"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-foreground/70">
                {metric.label}
              </p>
              <span className="text-[11px] font-medium uppercase tracking-wide text-foreground/55">
                {metric.status === "missing_or_invalid"
                  ? "Missing"
                  : metric.status}
              </span>
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
              {metric.value !== null ? `${metric.value}` : "—"}
              <span className="ml-1.5 text-sm font-normal text-foreground/70">
                {metric.value !== null ? metric.unit : "Unavailable"}
              </span>
            </p>
            <p className="mt-2 text-xs text-foreground/65">
              Demo caution ≥ {metric.cautionAtOrAbove} · Unfavourable ≥{" "}
              {metric.unfavourableAtOrAbove} {metric.unit}
            </p>
          </div>
        ))}
      </div>

      {/* Why this result? disclosure */}
      <details className="mt-6 rounded-2xl border border-border-subtle bg-surface-soft/60 p-5">
        <summary className="cursor-pointer text-sm font-semibold text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest">
          Why this result? Inspect demo rule thresholds ({policySummary.policyVersion})
        </summary>
        <div className="mt-4 space-y-4 text-sm text-foreground/85">
          <p className="leading-relaxed">
            DwipPath evaluates completeness and freshness first (maximum age{" "}
            <strong>{policySummary.maxAgeHours} hours</strong>), then checks
            unfavourable hard-stops, then caution thresholds. Missing or stale
            readings always produce <strong>Cannot assess</strong>.
          </p>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {policySummary.metrics.map((m) => (
              <div
                key={m.key}
                className="rounded-xl border border-border-subtle bg-background p-3 text-xs"
              >
                <p className="font-semibold text-foreground">{m.label}</p>
                <p className="mt-1 text-foreground/75">
                  Caution: ≥ {m.cautionAtOrAbove} {m.unit}
                </p>
                <p className="text-foreground/75">
                  Unfavourable: ≥ {m.unfavourableAtOrAbove} {m.unit}
                </p>
              </div>
            ))}
          </div>
        </div>
      </details>
    </section>
  );
}
