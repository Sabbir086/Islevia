import type { Harbour, Island } from "./types";

/**
 * Fictional mainland departure harbour for Vespera demo routes.
 */
export const HARBOURS: readonly Harbour[] = [
  {
    id: "harbour-vespera-haven",
    name: "Vespera Mainland Landing",
    regionLabel: "Vespera Inner Coast (Simulated)",
    isFictional: true,
  },
] as const;

/**
 * Fictional Vespera island catalogue for the DwipPath prototype.
 * All names, regions, and descriptions are illustrative and simulated.
 */
export const ISLANDS: readonly Island[] = [
  {
    id: "island-niltir",
    slug: "niltir",
    name: "Niltir",
    regionLabel: "Inner Emerald Sound (Simulated)",
    shortDescription:
      "Sheltered coastal sanctuary known for quiet casuarina groves, shallow sandbars, and gentle morning crossings.",
    naturalHighlights: [
      "Casuarina dune ridge",
      "Sheltered tidal sandbar",
      "Migratory heron roost",
    ],
    categoryTags: ["Calm waters", "Birdlife", "Day trip"],
    heroImage: "/images/islands/niltir.webp",
    imageAlt: "Illustrative coastal placeholder for Niltir showing wooded dunes and calm water",
    isFictional: true,
  },
  {
    id: "island-mossreach",
    slug: "mossreach",
    name: "Mossreach",
    regionLabel: "Mistwood Estuary (Simulated)",
    shortDescription:
      "Dense mangrove channels and mossy limestone bluffs where freshwater creeks meet the brackish estuary.",
    naturalHighlights: [
      "Old-growth mangrove labyrinth",
      "Moss-covered limestone overlook",
      "Brackish creek boardwalk",
    ],
    categoryTags: ["Mangroves", "Forest trails", "Overnight"],
    heroImage: "/images/islands/mossreach.webp",
    imageAlt: "Illustrative coastal placeholder for Mossreach showing forested bluffs and estuary channels",
    isFictional: true,
  },
  {
    id: "island-tideglass",
    slug: "tideglass",
    name: "Tideglass",
    regionLabel: "Sunlit Shoals (Simulated)",
    shortDescription:
      "Wide, reflective tidal flats and clear shallow lagoons shaped by twice-daily currents and open sky.",
    naturalHighlights: [
      "Mirror-flat low-tide lagoon",
      "Seagrass meadow shallows",
      "West-facing sunset spit",
    ],
    categoryTags: ["Lagoons", "Open horizon", "Day trip"],
    heroImage: "/images/islands/tideglass.webp",
    imageAlt: "Illustrative coastal placeholder for Tideglass showing wide tidal flats and sunlit horizon",
    isFictional: true,
  },
  {
    id: "island-rainhaven",
    slug: "rainhaven",
    name: "Rainhaven",
    regionLabel: "Outer Monsoon Ridge (Simulated)",
    shortDescription:
      "Steep, mist-draped volcanic hills and seasonal waterfall valleys exposed to stronger outer-channel swells.",
    naturalHighlights: [
      "Cloud-forest ridge trail",
      "Seasonal monsoon cascades",
      "Basalt sea-cliff viewpoint",
    ],
    categoryTags: ["Highland mist", "Waterfalls", "Overnight"],
    heroImage: "/images/islands/rainhaven.webp",
    imageAlt: "Illustrative coastal placeholder for Rainhaven showing misty ridges and darker outer swells",
    isFictional: true,
  },
] as const;
