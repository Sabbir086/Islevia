/**
 * Domain types for the deterministic Vespera travel & weather advisory engine.
 */

export type AdvisoryStatus =
  | "favourable"
  | "caution"
  | "unfavourable"
  | "cannot_assess";

export type AdvisoryMetricKey =
  | "windKnots"
  | "gustKnots"
  | "rainfallMmPerHour"
  | "waveHeightMetres";

export type AdvisoryReasonCode =
  | "EVALUATION_TIME_INVALID"
  | "SOURCE_LABEL_MISSING"
  | "METRIC_MISSING"
  | "METRIC_INVALID"
  | "TIMESTAMP_MISSING"
  | "TIMESTAMP_INVALID"
  | "TIMESTAMP_FUTURE"
  | "DATA_STALE"
  | "WIND_UNFAVOURABLE"
  | "GUST_UNFAVOURABLE"
  | "RAINFALL_UNFAVOURABLE"
  | "WAVE_UNFAVOURABLE"
  | "WIND_CAUTION"
  | "GUST_CAUTION"
  | "RAINFALL_CAUTION"
  | "WAVE_CAUTION"
  | "ALL_METRICS_FAVOURABLE";

export interface AdvisoryReason {
  readonly code: AdvisoryReasonCode;
  readonly message: string;
  readonly metric?: AdvisoryMetricKey;
  readonly observedValue?: number | string | null;
  readonly thresholdValue?: number;
}

export interface MetricThresholdConfig {
  readonly key: AdvisoryMetricKey;
  readonly label: string;
  readonly unit: string;
  readonly cautionAtOrAbove: number;
  readonly unfavourableAtOrAbove: number;
  readonly cautionCode: AdvisoryReasonCode;
  readonly unfavourableCode: AdvisoryReasonCode;
}

export interface AdvisoryPolicy {
  readonly policyVersion: string;
  /** Illustrative demo disclaimer; must be surfaced in UI. */
  readonly disclaimer: string;
  /** Maximum observation age in minutes before data is treated as stale. */
  readonly maxAgeMinutes: number;
  /** Allowed future clock-skew tolerance in minutes. */
  readonly maxFutureSkewMinutes: number;
  readonly metrics: readonly MetricThresholdConfig[];
}

export interface CheckedMetricDiagnostic {
  readonly metric: AdvisoryMetricKey;
  readonly label: string;
  readonly unit: string;
  readonly value: number | null;
  readonly cautionAtOrAbove: number;
  readonly unfavourableAtOrAbove: number;
  readonly status: "ok" | "caution" | "unfavourable" | "missing_or_invalid";
}

export interface AdvisoryInput {
  readonly windKnots?: number | null;
  readonly gustKnots?: number | null;
  readonly rainfallMmPerHour?: number | null;
  readonly waveHeightMetres?: number | null;
  readonly observedAt?: string | null;
  readonly sourceLabel?: string | null;
  readonly isSimulated?: boolean;
}

export interface AdvisoryResult {
  readonly status: AdvisoryStatus;
  readonly statusLabel: "Favourable" | "Caution" | "Unfavourable" | "Cannot assess";
  readonly reasons: readonly AdvisoryReason[];
  readonly checkedMetrics: readonly CheckedMetricDiagnostic[];
  readonly policyVersion: string;
  readonly policyDisclaimer: string;
  readonly dataAgeMinutes: number | null;
  readonly sourceLabel: string | null;
  readonly isSimulated: boolean;
  readonly evaluatedAt: string;
}

export interface AdvisoryPolicySummary {
  readonly policyVersion: string;
  readonly disclaimer: string;
  readonly maxAgeHours: number;
  readonly maxAgeMinutes: number;
  readonly maxFutureSkewMinutes: number;
  readonly metrics: readonly {
    readonly key: AdvisoryMetricKey;
    readonly label: string;
    readonly unit: string;
    readonly cautionAtOrAbove: number;
    readonly unfavourableAtOrAbove: number;
  }[];
}
