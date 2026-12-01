import { DEMO_ADVISORY_POLICY } from "./policy";
import type {
  AdvisoryInput,
  AdvisoryPolicy,
  AdvisoryReason,
  AdvisoryResult,
  AdvisoryStatus,
  CheckedMetricDiagnostic,
  MetricThresholdConfig,
} from "./types";

const STATUS_LABELS: Readonly<
  Record<AdvisoryStatus, AdvisoryResult["statusLabel"]>
> = {
  favourable: "Favourable",
  caution: "Caution",
  unfavourable: "Unfavourable",
  cannot_assess: "Cannot assess",
};

export interface EvaluateAdvisoryOptions {
  readonly now: Date;
  readonly policy?: AdvisoryPolicy;
}

function isValidMetricNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function classifyMetricDiagnostic(
  metric: MetricThresholdConfig,
  rawValue: unknown,
): {
  diagnostic: CheckedMetricDiagnostic;
  validationError: AdvisoryReason | null;
} {
  if (rawValue === null || rawValue === undefined) {
    return {
      diagnostic: {
        metric: metric.key,
        label: metric.label,
        unit: metric.unit,
        value: null,
        cautionAtOrAbove: metric.cautionAtOrAbove,
        unfavourableAtOrAbove: metric.unfavourableAtOrAbove,
        status: "missing_or_invalid",
      },
      validationError: {
        code: "METRIC_MISSING",
        metric: metric.key,
        observedValue: null,
        message: `${metric.label} data is missing, so the app cannot assess the conditions.`,
      },
    };
  }

  if (!isValidMetricNumber(rawValue)) {
    return {
      diagnostic: {
        metric: metric.key,
        label: metric.label,
        unit: metric.unit,
        value: null,
        cautionAtOrAbove: metric.cautionAtOrAbove,
        unfavourableAtOrAbove: metric.unfavourableAtOrAbove,
        status: "missing_or_invalid",
      },
      validationError: {
        code: "METRIC_INVALID",
        metric: metric.key,
        observedValue: String(rawValue),
        message: `${metric.label} reading is invalid, so the app cannot assess the conditions.`,
      },
    };
  }

  let status: CheckedMetricDiagnostic["status"] = "ok";
  if (rawValue >= metric.unfavourableAtOrAbove) {
    status = "unfavourable";
  } else if (rawValue >= metric.cautionAtOrAbove) {
    status = "caution";
  }

  return {
    diagnostic: {
      metric: metric.key,
      label: metric.label,
      unit: metric.unit,
      value: rawValue,
      cautionAtOrAbove: metric.cautionAtOrAbove,
      unfavourableAtOrAbove: metric.unfavourableAtOrAbove,
      status,
    },
    validationError: null,
  };
}

/**
 * Pure, deterministic rule-based advisory evaluator.
 * Evaluation order:
 * 1. Validate evaluation time, source label, required metrics, and timestamp.
 * 2. Check observation freshness against maxAgeMinutes and maxFutureSkewMinutes.
 * 3. Check hard-stop (Unfavourable) thresholds.
 * 4. Check Caution thresholds.
 * 5. Otherwise return Favourable.
 */
export function evaluateAdvisory(
  conditions: AdvisoryInput,
  options: EvaluateAdvisoryOptions,
): AdvisoryResult {
  const policy = options.policy ?? DEMO_ADVISORY_POLICY;
  const { now } = options;

  const isNowValid = now instanceof Date && !Number.isNaN(now.getTime());
  const evaluatedAt = isNowValid ? now.toISOString() : "invalid-date";

  const cannotAssessReasons: AdvisoryReason[] = [];

  if (!isNowValid) {
    cannotAssessReasons.push({
      code: "EVALUATION_TIME_INVALID",
      message: "Evaluation timestamp is invalid, so the app cannot assess the conditions.",
    });
  }

  const normalizedSource =
    typeof conditions.sourceLabel === "string"
      ? conditions.sourceLabel.trim()
      : "";
  if (normalizedSource.length === 0) {
    cannotAssessReasons.push({
      code: "SOURCE_LABEL_MISSING",
      message: "Condition source label is missing, so the app cannot assess the conditions.",
    });
  }

  const checkedMetrics: CheckedMetricDiagnostic[] = [];
  for (const metric of policy.metrics) {
    const rawValue = conditions[metric.key];
    const { diagnostic, validationError } = classifyMetricDiagnostic(
      metric,
      rawValue,
    );
    checkedMetrics.push(diagnostic);
    if (validationError) {
      cannotAssessReasons.push(validationError);
    }
  }

  let dataAgeMinutes: number | null = null;
  const rawObservedAt = conditions.observedAt;
  if (typeof rawObservedAt !== "string" || rawObservedAt.trim().length === 0) {
    cannotAssessReasons.push({
      code: "TIMESTAMP_MISSING",
      observedValue: null,
      message: "Observation timestamp is missing, so the app cannot assess the conditions.",
    });
  } else {
    const observedMs = Date.parse(rawObservedAt);
    if (Number.isNaN(observedMs)) {
      cannotAssessReasons.push({
        code: "TIMESTAMP_INVALID",
        observedValue: rawObservedAt,
        message: "Observation timestamp is invalid, so the app cannot assess the conditions.",
      });
    } else if (isNowValid) {
      dataAgeMinutes = (now.getTime() - observedMs) / 60_000;

      if (dataAgeMinutes < -policy.maxFutureSkewMinutes) {
        cannotAssessReasons.push({
          code: "TIMESTAMP_FUTURE",
          observedValue: rawObservedAt,
          thresholdValue: policy.maxFutureSkewMinutes,
          message: `Observation timestamp is more than ${policy.maxFutureSkewMinutes} minutes in the future, so the app cannot assess the conditions.`,
        });
      } else if (dataAgeMinutes > policy.maxAgeMinutes) {
        const maxHours = policy.maxAgeMinutes / 60;
        cannotAssessReasons.push({
          code: "DATA_STALE",
          observedValue: rawObservedAt,
          thresholdValue: policy.maxAgeMinutes,
          message: `The conditions snapshot is older than ${maxHours} hours, so the app cannot assess it.`,
        });
      }
    }
  }

  if (cannotAssessReasons.length > 0) {
    return buildResult({
      status: "cannot_assess",
      reasons: cannotAssessReasons,
      checkedMetrics,
      policy,
      dataAgeMinutes,
      sourceLabel: normalizedSource.length > 0 ? normalizedSource : null,
      isSimulated: conditions.isSimulated ?? true,
      evaluatedAt,
    });
  }

  const unfavourableReasons: AdvisoryReason[] = [];
  const cautionReasons: AdvisoryReason[] = [];

  for (let i = 0; i < policy.metrics.length; i += 1) {
    const metric = policy.metrics[i];
    const diagnostic = checkedMetrics[i];
    const value = diagnostic.value as number;

    if (value >= metric.unfavourableAtOrAbove) {
      unfavourableReasons.push({
        code: metric.unfavourableCode,
        metric: metric.key,
        observedValue: value,
        thresholdValue: metric.unfavourableAtOrAbove,
        message: `${metric.label} (${value} ${metric.unit}) is at or above the demo unfavourable threshold (${metric.unfavourableAtOrAbove} ${metric.unit}).`,
      });
    } else if (value >= metric.cautionAtOrAbove) {
      cautionReasons.push({
        code: metric.cautionCode,
        metric: metric.key,
        observedValue: value,
        thresholdValue: metric.cautionAtOrAbove,
        message: `${metric.label} (${value} ${metric.unit}) is at or above the demo caution threshold (${metric.cautionAtOrAbove} ${metric.unit}).`,
      });
    }
  }

  if (unfavourableReasons.length > 0) {
    return buildResult({
      status: "unfavourable",
      reasons: unfavourableReasons,
      checkedMetrics,
      policy,
      dataAgeMinutes,
      sourceLabel: normalizedSource,
      isSimulated: conditions.isSimulated ?? true,
      evaluatedAt,
    });
  }

  if (cautionReasons.length > 0) {
    return buildResult({
      status: "caution",
      reasons: cautionReasons,
      checkedMetrics,
      policy,
      dataAgeMinutes,
      sourceLabel: normalizedSource,
      isSimulated: conditions.isSimulated ?? true,
      evaluatedAt,
    });
  }

  return buildResult({
    status: "favourable",
    reasons: [
      {
        code: "ALL_METRICS_FAVOURABLE",
        message:
          "All required simulated metrics are present, fresh, and below the demo caution thresholds.",
      },
    ],
    checkedMetrics,
    policy,
    dataAgeMinutes,
    sourceLabel: normalizedSource,
    isSimulated: conditions.isSimulated ?? true,
    evaluatedAt,
  });
}

function buildResult(params: {
  status: AdvisoryStatus;
  reasons: readonly AdvisoryReason[];
  checkedMetrics: readonly CheckedMetricDiagnostic[];
  policy: AdvisoryPolicy;
  dataAgeMinutes: number | null;
  sourceLabel: string | null;
  isSimulated: boolean;
  evaluatedAt: string;
}): AdvisoryResult {
  return {
    status: params.status,
    statusLabel: STATUS_LABELS[params.status],
    reasons: params.reasons,
    checkedMetrics: params.checkedMetrics,
    policyVersion: params.policy.policyVersion,
    policyDisclaimer: params.policy.disclaimer,
    dataAgeMinutes: params.dataAgeMinutes,
    sourceLabel: params.sourceLabel,
    isSimulated: params.isSimulated,
    evaluatedAt: params.evaluatedAt,
  };
}
