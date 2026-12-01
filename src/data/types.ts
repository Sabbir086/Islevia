/**
 * Core domain data types for the Islevia (Vespera Edition) prototype.
 * All entities, routes, operators, and weather conditions are fictional and simulated.
 */

export type IslandId =
  | "island-niltir"
  | "island-mossreach"
  | "island-tideglass"
  | "island-rainhaven";

export type HarbourId = "harbour-vespera-haven";

export type StopId = HarbourId | IslandId;

export interface Island {
  readonly id: IslandId;
  readonly slug: string;
  readonly name: string;
  readonly regionLabel: string;
  readonly shortDescription: string;
  readonly naturalHighlights: readonly string[];
  readonly categoryTags: readonly string[];
  readonly heroImage: string;
  readonly imageAlt: string;
  readonly isFictional: true;
}

export interface Harbour {
  readonly id: HarbourId;
  readonly name: string;
  readonly regionLabel: string;
  readonly isFictional: true;
}

export type RouteId =
  | "route-haven-niltir"
  | "route-haven-mossreach"
  | "route-haven-tideglass"
  | "route-outer-loop-rainhaven";

export interface Route {
  readonly id: RouteId;
  readonly name: string;
  readonly originId: StopId;
  readonly destinationId: IslandId;
  /** Ordered list of harbour and island IDs along the crossing. */
  readonly stops: readonly StopId[];
  /** Demo-only estimated crossing duration in minutes; not a live schedule. */
  readonly durationMinutes: number;
  readonly routeNote: string;
  readonly isFictional: true;
}

export type OperatorId =
  | "op-green-current"
  | "op-vespera-ferry-coop"
  | "op-tideglass-skiff";

export interface OperatorSlot {
  readonly windowLabel: string;
  readonly seatsRemaining: number;
}

export interface BoatOperator {
  readonly id: OperatorId;
  readonly displayName: string;
  readonly routeIds: readonly RouteId[];
  readonly capacity: number;
  readonly availableSlots: readonly OperatorSlot[];
  readonly availabilityNote: string;
  readonly isDemoOperator: true;
}

export type ConditionScenarioId =
  | "calm"
  | "monsoon"
  | "storm"
  | "stale-incomplete";

/**
 * Simulated marine/weather observation for a single island.
 * Nullable numeric fields allow representing incomplete data without substituting zeros.
 */
export interface IslandConditionReading {
  readonly islandId: IslandId;
  readonly scenarioId: ConditionScenarioId;
  readonly windKnots: number | null;
  readonly gustKnots: number | null;
  readonly rainfallMmPerHour: number | null;
  readonly waveHeightMetres: number | null;
  /** ISO 8601 timestamp string, or null when missing. */
  readonly observedAt: string | null;
  readonly sourceLabel: string;
  readonly isSimulated: true;
}

export interface ConditionProfile {
  readonly scenarioId: ConditionScenarioId;
  readonly label: string;
  readonly summary: string;
  readonly isSimulated: true;
  /** Offset in minutes relative to injected `now` for deterministic freshness testing. */
  readonly defaultAgeMinutes: number;
  readonly readingsByIsland: Readonly<
    Record<
      IslandId,
      {
        readonly windKnots: number | null;
        readonly gustKnots: number | null;
        readonly rainfallMmPerHour: number | null;
        readonly waveHeightMetres: number | null;
        readonly ageMinutesOffset?: number;
        readonly omitObservedAt?: boolean;
      }
    >
  >;
}
