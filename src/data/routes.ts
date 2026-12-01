import type { Route } from "./types";

/**
 * Seeded fictional boat routes across Vespera.
 * All durations and notes are demo estimates only, not live navigation schedules.
 */
export const ROUTES: readonly Route[] = [
  {
    id: "route-haven-niltir",
    name: "Mainland Landing to Niltir",
    originId: "harbour-vespera-haven",
    destinationId: "island-niltir",
    stops: ["harbour-vespera-haven", "island-niltir"],
    durationMinutes: 35,
    routeNote:
      "Direct inner-sound crossing. Demo estimate only; actual crossing depends on local operator assessment.",
    isFictional: true,
  },
  {
    id: "route-haven-mossreach",
    name: "Mainland Landing to Mossreach",
    originId: "harbour-vespera-haven",
    destinationId: "island-mossreach",
    stops: ["harbour-vespera-haven", "island-niltir", "island-mossreach"],
    durationMinutes: 55,
    routeNote:
      "Follows the inner channel past Niltir before entering the Mistwood estuary. Demo estimate only.",
    isFictional: true,
  },
  {
    id: "route-haven-tideglass",
    name: "Mainland Landing to Tideglass",
    originId: "harbour-vespera-haven",
    destinationId: "island-tideglass",
    stops: ["harbour-vespera-haven", "island-tideglass"],
    durationMinutes: 45,
    routeNote:
      "Crosses open shoal waters toward Tideglass lagoon. Demo estimate only.",
    isFictional: true,
  },
  {
    id: "route-outer-loop-rainhaven",
    name: "Outer Ridge Crossing to Rainhaven",
    originId: "harbour-vespera-haven",
    destinationId: "island-rainhaven",
    stops: [
      "harbour-vespera-haven",
      "island-tideglass",
      "island-rainhaven",
    ],
    durationMinutes: 85,
    routeNote:
      "Extended outer-channel crossing via Tideglass; more exposed to gusts and swell. Demo estimate only.",
    isFictional: true,
  },
] as const;
