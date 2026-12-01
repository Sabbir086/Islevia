import type {
  ConditionProfile,
  ConditionScenarioId,
  IslandConditionReading,
  IslandId,
} from "./types";

/**
 * Simulated weather and sea-state profiles for Vespera.
 * Thresholds are evaluated separately in the advisory engine (Step 3).
 * Timestamps are generated deterministically relative to an injected `now` Date.
 */
export const CONDITION_PROFILES: readonly ConditionProfile[] = [
  {
    scenarioId: "calm",
    label: "Calm",
    summary:
      "Light breeze, minimal rainfall, and low swells across Vespera's channels.",
    isSimulated: true,
    defaultAgeMinutes: 20,
    readingsByIsland: {
      "island-niltir": {
        windKnots: 8,
        gustKnots: 12,
        rainfallMmPerHour: 0,
        waveHeightMetres: 0.4,
      },
      "island-mossreach": {
        windKnots: 9,
        gustKnots: 13,
        rainfallMmPerHour: 0.5,
        waveHeightMetres: 0.5,
      },
      "island-tideglass": {
        windKnots: 10,
        gustKnots: 14,
        rainfallMmPerHour: 0,
        waveHeightMetres: 0.6,
      },
      "island-rainhaven": {
        windKnots: 11,
        gustKnots: 16,
        rainfallMmPerHour: 1.5,
        waveHeightMetres: 0.8,
      },
    },
  },
  {
    scenarioId: "monsoon",
    label: "Monsoon",
    summary:
      "Moderate seasonal squalls with steady rain and choppy mid-channel swells.",
    isSimulated: true,
    defaultAgeMinutes: 25,
    readingsByIsland: {
      "island-niltir": {
        windKnots: 16,
        gustKnots: 22,
        rainfallMmPerHour: 8,
        waveHeightMetres: 1.3,
      },
      "island-mossreach": {
        windKnots: 17,
        gustKnots: 24,
        rainfallMmPerHour: 11,
        waveHeightMetres: 1.4,
      },
      "island-tideglass": {
        windKnots: 19,
        gustKnots: 26,
        rainfallMmPerHour: 12,
        waveHeightMetres: 1.7,
      },
      "island-rainhaven": {
        windKnots: 22,
        gustKnots: 29,
        rainfallMmPerHour: 16,
        waveHeightMetres: 2.1,
      },
    },
  },
  {
    scenarioId: "storm",
    label: "Storm",
    summary:
      "Strong gusts, heavy downpours, and rough outer-channel waves.",
    isSimulated: true,
    defaultAgeMinutes: 15,
    readingsByIsland: {
      "island-niltir": {
        windKnots: 25,
        gustKnots: 33,
        rainfallMmPerHour: 21,
        waveHeightMetres: 2.5,
      },
      "island-mossreach": {
        windKnots: 26,
        gustKnots: 35,
        rainfallMmPerHour: 24,
        waveHeightMetres: 2.6,
      },
      "island-tideglass": {
        windKnots: 28,
        gustKnots: 38,
        rainfallMmPerHour: 26,
        waveHeightMetres: 2.9,
      },
      "island-rainhaven": {
        windKnots: 32,
        gustKnots: 43,
        rainfallMmPerHour: 34,
        waveHeightMetres: 3.4,
      },
    },
  },
  {
    scenarioId: "stale-incomplete",
    label: "Stale / Incomplete (Test Fixture)",
    summary:
      "Simulated outage fixture with aged observations (>3 hours) and missing sensor fields for Cannot assess verification.",
    isSimulated: true,
    defaultAgeMinutes: 240,
    readingsByIsland: {
      "island-niltir": {
        windKnots: 9,
        gustKnots: 13,
        rainfallMmPerHour: 0,
        waveHeightMetres: 0.5,
        ageMinutesOffset: 240,
      },
      "island-mossreach": {
        windKnots: 14,
        gustKnots: 19,
        rainfallMmPerHour: 4,
        waveHeightMetres: null,
        ageMinutesOffset: 15,
      },
      "island-tideglass": {
        windKnots: null,
        gustKnots: null,
        rainfallMmPerHour: 2,
        waveHeightMetres: 0.9,
        ageMinutesOffset: 10,
      },
      "island-rainhaven": {
        windKnots: 28,
        gustKnots: 36,
        rainfallMmPerHour: 22,
        waveHeightMetres: 2.7,
        omitObservedAt: true,
      },
    },
  },
] as const;

export function getConditionProfile(
  scenarioId: ConditionScenarioId,
): ConditionProfile {
  const profile = CONDITION_PROFILES.find(
    (item) => item.scenarioId === scenarioId,
  );
  if (!profile) {
    throw new Error(`Unknown condition scenario: ${scenarioId}`);
  }
  return profile;
}

/**
 * Materializes a deterministic condition reading for an island relative to an injected `now` Date.
 */
export function buildIslandConditionReading(
  scenarioId: ConditionScenarioId,
  islandId: IslandId,
  now: Date,
): IslandConditionReading {
  const profile = getConditionProfile(scenarioId);
  const raw = profile.readingsByIsland[islandId];

  const ageMinutes = raw.ageMinutesOffset ?? profile.defaultAgeMinutes;
  const observedAt = raw.omitObservedAt
    ? null
    : new Date(now.getTime() - ageMinutes * 60_000).toISOString();

  return {
    islandId,
    scenarioId,
    windKnots: raw.windKnots,
    gustKnots: raw.gustKnots,
    rainfallMmPerHour: raw.rainfallMmPerHour,
    waveHeightMetres: raw.waveHeightMetres,
    observedAt,
    sourceLabel: `Vespera demo simulation — ${profile.label} profile`,
    isSimulated: true,
  };
}
