"use client";

import { useState, type ReactNode } from "react";
import {
  evaluateAdvisory,
  getAdvisoryPolicySummary,
  type AdvisoryInput,
  type AdvisoryStatus,
} from "@/domain/advisory";

export type SonadiaConditionMode =
  | "live_unavailable"
  | "demo_calm"
  | "demo_monsoon"
  | "demo_storm"
  | "demo_stale";

const MODE_OPTIONS: readonly {
  id: SonadiaConditionMode;
  label: string;
  isDemo: boolean;
}[] = [
  { id: "live_unavailable", label: "Live Sonadia (Unavailable)", isDemo: false },
  { id: "demo_calm", label: "Demo: Calm", isDemo: true },
  { id: "demo_monsoon", label: "Demo: Monsoon", isDemo: true },
  { id: "demo_storm", label: "Demo: Storm", isDemo: true },
  { id: "demo_stale", label: "Demo: Stale", isDemo: true },
];

const BASELINE_ISO = "2026-12-01T10:00:00.000Z";

export function buildSonadiaConditionInput(
  mode: SonadiaConditionMode,
  now: Date,
): AdvisoryInput {
  switch (mode) {
    case "live_unavailable":
      return {
        windKnots: null,
        gustKnots: null,
        rainfallMmPerHour: null,
        waveHeightMetres: null,
        observedAt: null,
        sourceLabel: "No verified live Sonadia weather source configured",
        isSimulated: false,
      };
    case "demo_calm":
      return {
        windKnots: 8,
        gustKnots: 12,
        rainfallMmPerHour: 0,
        waveHeightMetres: 0.4,
        observedAt: new Date(now.getTime() - 15 * 60_000).toISOString(),
        sourceLabel: "Islevia Demo Simulation — Calm profile (Not live Sonadia data)",
        isSimulated: true,
      };
    case "demo_monsoon":
      return {
        windKnots: 17,
        gustKnots: 24,
        rainfallMmPerHour: 11,
        waveHeightMetres: 1.5,
        observedAt: new Date(now.getTime() - 20 * 60_000).toISOString(),
        sourceLabel: "Islevia Demo Simulation — Monsoon profile (Not live Sonadia data)",
        isSimulated: true,
      };
    case "demo_storm":
      return {
        windKnots: 28,
        gustKnots: 38,
        rainfallMmPerHour: 26,
        waveHeightMetres: 2.9,
        observedAt: new Date(now.getTime() - 10 * 60_000).toISOString(),
        sourceLabel: "Islevia Demo Simulation — Storm profile (Not live Sonadia data)",
        isSimulated: true,
      };
    case "demo_stale":
      return {
        windKnots: 10,
        gustKnots: 14,
        rainfallMmPerHour: 0,
        waveHeightMetres: 0.6,
        observedAt: new Date(now.getTime() - 240 * 60_000).toISOString(),
        sourceLabel: "Islevia Demo Simulation — Stale (>3h) fixture",
        isSimulated: true,
      };
  }
}

const STATUS_STYLES: Readonly<
  Record<AdvisoryStatus, { container: string; badge: string; icon: ReactNode }>
> = {
  favourable: {
    container: "border-emerald/40 bg-surface-soft",
    badge: "bg-forest text-background",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    ),
  },
  caution: {
    container: "border-amber-500/50 bg-amber-50/90",
    badge: "bg-amber-800 text-white",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
      </svg>
    ),
  },
  unfavourable: {
    container: "border-red-500/50 bg-red-50/90",
    badge: "bg-red-800 text-white",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    ),
  },
  cannot_assess: {
    container: "border-slate-400/60 bg-slate-100/90",
    badge: "bg-slate-800 text-white",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
      </svg>
    ),
  },
};

export function SonadiaConditionsClient() {
  const [mode, setMode] = useState<SonadiaConditionMode>("live_unavailable");
  const [evaluatedNow, setEvaluatedNow] = useState<Date>(
    () => new Date(BASELINE_ISO),
  );

  const input = buildSonadiaConditionInput(mode, evaluatedNow);
  const advisory = evaluateAdvisory(input, { now: evaluatedNow });
  const policySummary = getAdvisoryPolicySummary();
  const statusStyle = STATUS_STYLES[advisory.status];
  const isDemo = mode !== "live_unavailable";

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="rounded-2xl border border-border-subtle bg-surface-soft/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-forest">
            Condition Source Mode
          </p>
          <span className="text-[11px] font-semibold uppercase tracking-wide text-foreground/75">
            {isDemo
              ? "SIMULATED DEMO DATA — NOT LIVE SONADIA WEATHER"
              : "LIVE FEED: NOT CONFIGURED"}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {MODE_OPTIONS.map((opt) => {
            const active = opt.id === mode;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setMode(opt.id);
                  setEvaluatedNow(new Date());
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-forest text-background"
                    : "border border-border-subtle bg-background text-foreground hover:border-forest"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Unavailable Notice */}
      {!isDemo && (
        <div
          role="status"
          className="rounded-2xl border border-slate-300 bg-slate-100 p-5 text-sm text-slate-900"
        >
          <p className="font-semibold">Live conditions unavailable</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-700">
            No verified real-time Sonadia weather, tide, or marine data source
            is connected yet. Islevia never invents weather figures—when live
            data is unavailable, the advisory deterministically reports{" "}
            <strong>Cannot assess</strong>. Use the demo buttons above to
            inspect how the rule engine evaluates simulated scenarios.
          </p>
        </div>
      )}

      {/* Advisory Output Card */}
      <div
        role="status"
        aria-live="polite"
        className={`rounded-2xl border p-5 sm:p-6 ${statusStyle.container}`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold ${statusStyle.badge}`}
              >
                {statusStyle.icon}
                {advisory.statusLabel}
              </span>

              <span className="rounded-full border border-foreground/20 bg-background/80 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-foreground">
                {isDemo ? "Simulated Demo" : "No Live Source"}
              </span>
            </div>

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
            <p className="mt-1">{input.sourceLabel}</p>
            <p className="mt-1">
              Observed:{" "}
              {input.observedAt
                ? new Date(input.observedAt).toLocaleString("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "UTC",
                  }) + " UTC"
                : "Unavailable"}
            </p>
            <p className="mt-1">
              Age:{" "}
              {advisory.dataAgeMinutes !== null
                ? `${Math.round(advisory.dataAgeMinutes)} min`
                : "Unavailable"}
            </p>
          </div>
        </div>

        <p className="mt-4 border-t border-foreground/10 pt-3 text-xs leading-relaxed text-foreground/80">
          <strong>Disclaimer:</strong> {advisory.policyDisclaimer}
        </p>
      </div>

      {/* 4 Checked Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {advisory.checkedMetrics.map((m) => (
          <div
            key={m.metric}
            className="rounded-2xl border border-border-subtle bg-background p-4 shadow-2xs"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-foreground/70">{m.label}</p>
              <span className="text-[11px] font-medium uppercase text-foreground/55">
                {m.status === "missing_or_invalid" ? "Unavailable" : m.status}
              </span>
            </div>
            <p className="mt-2 text-2xl font-semibold text-foreground">
              {m.value !== null ? m.value : "—"}
              <span className="ml-1.5 text-sm font-normal text-foreground/70">
                {m.value !== null ? m.unit : "No reading"}
              </span>
            </p>
            <p className="mt-2 text-xs text-foreground/65">
              Demo caution ≥ {m.cautionAtOrAbove} · Unfavourable ≥{" "}
              {m.unfavourableAtOrAbove} {m.unit}
            </p>
          </div>
        ))}
      </div>

      {/* Why this result? */}
      <details className="rounded-2xl border border-border-subtle bg-surface-soft/60 p-5">
        <summary className="cursor-pointer text-sm font-semibold text-forest">
          Why this result? Inspect deterministic rule thresholds ({policySummary.policyVersion})
        </summary>
        <div className="mt-4 space-y-4 text-sm text-foreground/85">
          <p className="leading-relaxed">
            Islevia checks data completeness and freshness first (maximum age{" "}
            <strong>{policySummary.maxAgeHours} hours</strong>), then
            unfavourable hard-stops, then caution thresholds. Missing or stale
            readings always return <strong>Cannot assess</strong>.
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
    </div>
  );
}
