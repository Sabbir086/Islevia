import type { BoatOperator } from "./types";

/**
 * Seeded fictional boat operators for the local demo workflow.
 * No real people, phone numbers, emails, or commercial services are represented.
 */
export const OPERATORS: readonly BoatOperator[] = [
  {
    id: "op-green-current",
    displayName: "Green Current Skiffs (Demo Operator)",
    routeIds: ["route-haven-niltir", "route-haven-mossreach"],
    capacity: 12,
    availableSlots: [
      { windowLabel: "Morning (07:30–10:30)", seatsRemaining: 8 },
      { windowLabel: "Midday (12:00–15:00)", seatsRemaining: 6 },
    ],
    availabilityNote:
      "Simulated small-craft operator for inner-sound and estuary crossings.",
    isDemoOperator: true,
  },
  {
    id: "op-vespera-ferry-coop",
    displayName: "Vespera Island Co-op Launch (Demo Operator)",
    routeIds: [
      "route-haven-niltir",
      "route-haven-tideglass",
      "route-outer-loop-rainhaven",
    ],
    capacity: 20,
    availableSlots: [
      { windowLabel: "Morning (08:00–11:30)", seatsRemaining: 14 },
      { windowLabel: "Afternoon (14:00–17:30)", seatsRemaining: 10 },
    ],
    availabilityNote:
      "Simulated multi-island launch serving both inner shoals and outer ridge crossings.",
    isDemoOperator: true,
  },
  {
    id: "op-tideglass-skiff",
    displayName: "Tideglass Lagoon Boats (Demo Operator)",
    routeIds: ["route-haven-tideglass", "route-haven-mossreach"],
    capacity: 8,
    availableSlots: [
      { windowLabel: "Early Tide (06:45–09:45)", seatsRemaining: 5 },
      { windowLabel: "Late Afternoon (15:30–18:00)", seatsRemaining: 4 },
    ],
    availabilityNote:
      "Simulated shallow-draft boat for lagoon and mangrove approaches.",
    isDemoOperator: true,
  },
] as const;
