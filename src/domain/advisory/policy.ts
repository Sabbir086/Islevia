import type { AdvisoryPolicy, AdvisoryPolicySummary } from "./types";

/**
 * Provisional demo-only thresholds for the Islevia (Vespera Edition) prototype.
 * NOTE: Illustrative demo thresholds only; not a maritime safety standard.
 */
export const DEMO_ADVISORY_POLICY: AdvisoryPolicy = {
  policyVersion: "demo-vespera-v1",
  disclaimer:
    "Illustrative demo thresholds only; not a maritime safety standard. This is not a safety clearance. Follow local authorities and the boat operator.",
  maxAgeMinutes: 180,
  maxFutureSkewMinutes: 5,
  metrics: [
    {
      key: "windKnots",
      label: "Sustained wind",
      unit: "knots",
      cautionAtOrAbove: 15,
      unfavourableAtOrAbove: 25,
      cautionCode: "WIND_CAUTION",
      unfavourableCode: "WIND_UNFAVOURABLE",
    },
    {
      key: "gustKnots",
      label: "Wind gusts",
      unit: "knots",
      cautionAtOrAbove: 20,
      unfavourableAtOrAbove: 32,
      cautionCode: "GUST_CAUTION",
      unfavourableCode: "GUST_UNFAVOURABLE",
    },
    {
      key: "rainfallMmPerHour",
      label: "Rainfall",
      unit: "mm/hour",
      cautionAtOrAbove: 5,
      unfavourableAtOrAbove: 20,
      cautionCode: "RAINFALL_CAUTION",
      unfavourableCode: "RAINFALL_UNFAVOURABLE",
    },
    {
      key: "waveHeightMetres",
      label: "Wave height",
      unit: "metres",
      cautionAtOrAbove: 1.2,
      unfavourableAtOrAbove: 2.5,
      cautionCode: "WAVE_CAUTION",
      unfavourableCode: "WAVE_UNFAVOURABLE",
    },
  ],
} as const;

/**
 * UI handoff contract: exposes policy thresholds, max age, and disclaimer
 * so components can display rules without duplicating threshold logic.
 */
export function getAdvisoryPolicySummary(
  policy: AdvisoryPolicy = DEMO_ADVISORY_POLICY,
): AdvisoryPolicySummary {
  return {
    policyVersion: policy.policyVersion,
    disclaimer: policy.disclaimer,
    maxAgeHours: policy.maxAgeMinutes / 60,
    maxAgeMinutes: policy.maxAgeMinutes,
    maxFutureSkewMinutes: policy.maxFutureSkewMinutes,
    metrics: policy.metrics.map((metric) => ({
      key: metric.key,
      label: metric.label,
      unit: metric.unit,
      cautionAtOrAbove: metric.cautionAtOrAbove,
      unfavourableAtOrAbove: metric.unfavourableAtOrAbove,
    })),
  };
}
