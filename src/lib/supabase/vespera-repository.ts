import { HARBOURS, ISLANDS, OPERATORS, ROUTES } from "../../data/index";
import { getSupabaseClient } from "./client";
import type {
  DestinationRow,
  DestinationSiteRow,
  IslandRouteRow,
  LocalProviderRow,
  ProviderServiceRow,
  SiteDirection,
  SiteViewRow,
  ViewCategory,
} from "./database.types";

export const VESPERA_ISLAND_SLUGS = [
  "niltir",
  "mossreach",
  "tideglass",
  "rainhaven",
] as const;

export type VesperaIslandSlug = (typeof VESPERA_ISLAND_SLUGS)[number];

const ISLAND_UUID_BY_SLUG: Readonly<Record<VesperaIslandSlug, string>> = {
  niltir: "00000000-0000-4000-8000-000000000201",
  mossreach: "00000000-0000-4000-8000-000000000202",
  tideglass: "00000000-0000-4000-8000-000000000203",
  rainhaven: "00000000-0000-4000-8000-000000000204",
};

const FALLBACK_TIMESTAMP = "2026-12-01T00:00:00.000Z";

const FALLBACK_ISLANDS: readonly DestinationRow[] = ISLANDS.map((island) => {
  const slug = island.slug as VesperaIslandSlug;
  return {
    id: ISLAND_UUID_BY_SLUG[slug],
    slug: island.slug,
    name: island.name,
    country: "Vespera Archipelago (Fictional)",
    region_label: island.regionLabel,
    summary: island.shortDescription,
    description: `${island.shortDescription} All terrain notes, routes, and conditions for ${island.name} are simulated fictional demo data.`,
    hero_image_url: island.heroImage,
    category_tags: [...island.categoryTags],
    natural_highlights: [...island.naturalHighlights],
    is_fictional: true,
    is_published: true,
    is_verified: false,
    created_at: FALLBACK_TIMESTAMP,
    updated_at: FALLBACK_TIMESTAMP,
  };
});

interface FallbackSiteSpec {
  readonly id: string;
  readonly islandSlug: VesperaIslandSlug;
  readonly direction: SiteDirection;
  readonly slug: string;
  readonly name: string;
  readonly shortDescription: string;
  readonly accessNotes: string;
  readonly facilitiesSummary: string;
  readonly sortOrder: number;
}

const FALLBACK_SITE_SPECS: readonly FallbackSiteSpec[] = [
  {
    id: "00000000-0000-4000-8000-000000000301",
    islandSlug: "niltir",
    direction: "north",
    slug: "niltir-north-dune",
    name: "Casuarina Dune Landing (North)",
    shortDescription:
      "Sheltered northern landing beneath casuarina groves facing Inner Emerald Sound (Simulated).",
    accessNotes: "Calm morning small-craft approach from Vespera Mainland Landing (Demo).",
    facilitiesSummary: "Shaded timber shelter and birdwatching path (Simulated).",
    sortOrder: 1,
  },
  {
    id: "00000000-0000-4000-8000-000000000302",
    islandSlug: "niltir",
    direction: "south",
    slug: "niltir-south-sandbar",
    name: "Tidal Sandbar Cove (South)",
    shortDescription: "Shallow southern sandbar and heron roost zone (Simulated).",
    accessNotes: "Accessible at mid-to-high tide via shallow-draft skiff (Demo).",
    facilitiesSummary: "No permanent structures; day-visit landing only (Simulated).",
    sortOrder: 2,
  },
  {
    id: "00000000-0000-4000-8000-000000000303",
    islandSlug: "mossreach",
    direction: "east",
    slug: "mossreach-east-estuary",
    name: "Mistwood Estuary Jetty (East)",
    shortDescription: "Brackish creek mouth and mangrove boardwalk entrance (Simulated).",
    accessNotes: "55-minute inner-channel crossing past Niltir (Demo).",
    facilitiesSummary: "Elevated creek boardwalk and ranger station placeholder (Simulated).",
    sortOrder: 1,
  },
  {
    id: "00000000-0000-4000-8000-000000000304",
    islandSlug: "mossreach",
    direction: "west",
    slug: "mossreach-west-bluff",
    name: "Limestone Bluff Overlook (West)",
    shortDescription:
      "Moss-covered western ridge overlooking the mangrove labyrinth (Simulated).",
    accessNotes: "Reached via forest trail from East Estuary Jetty (Demo).",
    facilitiesSummary: "Overnight eco-camp clearing (Simulated).",
    sortOrder: 2,
  },
  {
    id: "00000000-0000-4000-8000-000000000305",
    islandSlug: "tideglass",
    direction: "west",
    slug: "tideglass-west-spit",
    name: "Sunset Spit & Mirror Lagoon (West)",
    shortDescription:
      "West-facing sand spit bordering the mirror-flat low-tide lagoon (Simulated).",
    accessNotes: "45-minute crossing across Sunlit Shoals (Demo).",
    facilitiesSummary: "Shallow-water wading zone; tide-dependent landing (Simulated).",
    sortOrder: 1,
  },
  {
    id: "00000000-0000-4000-8000-000000000306",
    islandSlug: "tideglass",
    direction: "south",
    slug: "tideglass-south-shoal",
    name: "Seagrass Meadow Shallows (South)",
    shortDescription:
      "Clear southern shallows shaped by twice-daily tidal currents (Simulated).",
    accessNotes: "Early-tide shallow-draft skiff access recommended (Demo).",
    facilitiesSummary: "Day-use anchorage only (Simulated).",
    sortOrder: 2,
  },
  {
    id: "00000000-0000-4000-8000-000000000307",
    islandSlug: "rainhaven",
    direction: "north",
    slug: "rainhaven-north-ridge",
    name: "Monsoon Ridge Landing (North)",
    shortDescription:
      "Steep northern cove at the foot of the cloud-forest ridge trail (Simulated).",
    accessNotes:
      "85-minute outer-channel crossing via Tideglass; weather-sensitive (Demo).",
    facilitiesSummary: "Basecamp shelter and ridge trailhead (Simulated).",
    sortOrder: 1,
  },
  {
    id: "00000000-0000-4000-8000-000000000308",
    islandSlug: "rainhaven",
    direction: "east",
    slug: "rainhaven-east-cliff",
    name: "Basalt Sea-Cliff & Cascades (East)",
    shortDescription:
      "Eastern basalt headland and seasonal waterfall valley (Simulated).",
    accessNotes: "Hike from Monsoon Ridge Landing; exposed to outer swells (Demo).",
    facilitiesSummary: "Viewpoint terrace; overnight pack-in camp (Simulated).",
    sortOrder: 2,
  },
];

const FALLBACK_SITES: readonly DestinationSiteRow[] = FALLBACK_SITE_SPECS.map(
  (spec) => ({
    id: spec.id,
    destination_id: ISLAND_UUID_BY_SLUG[spec.islandSlug],
    direction: spec.direction,
    slug: spec.slug,
    name: spec.name,
    short_description: spec.shortDescription,
    access_notes: spec.accessNotes,
    facilities_summary: spec.facilitiesSummary,
    cover_image_url: `/images/islands/${spec.islandSlug}.webp`,
    latitude: null,
    longitude: null,
    sort_order: spec.sortOrder,
    is_published: true,
    is_verified: false,
    created_at: FALLBACK_TIMESTAMP,
    updated_at: FALLBACK_TIMESTAMP,
  }),
);

const HIGHLIGHT_CATEGORY_BY_ISLAND: Readonly<
  Record<VesperaIslandSlug, readonly ViewCategory[]>
> = {
  niltir: ["forest", "tidal_flat", "other"],
  mossreach: ["mangrove", "hill", "forest"],
  tideglass: ["lagoon", "tidal_flat", "beach"],
  rainhaven: ["hill", "waterfall", "other"],
};

const FALLBACK_VIEWS: readonly SiteViewRow[] = ISLANDS.flatMap(
  (island, islandIdx) => {
    const slug = island.slug as VesperaIslandSlug;
    const primarySite = FALLBACK_SITES.find(
      (s) => s.destination_id === ISLAND_UUID_BY_SLUG[slug],
    )!;
    const categories = HIGHLIGHT_CATEGORY_BY_ISLAND[slug];
    return island.naturalHighlights.map((highlight, idx) => ({
      id: `00000000-0000-4000-8000-0000000004${String(islandIdx * 3 + idx + 1).padStart(2, "0")}`,
      site_id: primarySite.id,
      category: categories[idx] ?? "other",
      slug: `${slug}-highlight-${idx + 1}`,
      name: highlight,
      description: `${highlight} on ${island.name} (Simulated fictional highlight).`,
      practical_notes: "Illustrative demo attraction note.",
      image_url: island.heroImage,
      sort_order: idx + 1,
      is_published: true,
      is_verified: false,
      created_at: FALLBACK_TIMESTAMP,
      updated_at: FALLBACK_TIMESTAMP,
    }));
  },
);

const STOP_NAME_BY_ID: Readonly<Record<string, string>> = {
  [HARBOURS[0].id]: HARBOURS[0].name,
  ...Object.fromEntries(ISLANDS.map((i) => [i.id, i.name])),
};

const FALLBACK_ROUTES: readonly IslandRouteRow[] = ROUTES.map((route, idx) => {
  const destSlug = route.destinationId.replace("island-", "") as VesperaIslandSlug;
  return {
    id: `00000000-0000-4000-8000-00000000050${idx + 1}`,
    slug: route.id,
    name: route.name,
    origin_label: HARBOURS[0].name,
    destination_id: ISLAND_UUID_BY_SLUG[destSlug],
    stop_names: route.stops.map((s) => STOP_NAME_BY_ID[s] ?? s),
    duration_minutes: route.durationMinutes,
    route_note: route.routeNote,
    is_fictional: true,
    is_published: true,
    sort_order: idx + 1,
    created_at: FALLBACK_TIMESTAMP,
    updated_at: FALLBACK_TIMESTAMP,
  };
});

const PROVIDER_SITE_BY_ID: Readonly<Record<string, string>> = {
  "op-green-current": "00000000-0000-4000-8000-000000000301",
  "op-vespera-ferry-coop": "00000000-0000-4000-8000-000000000307",
  "op-tideglass-skiff": "00000000-0000-4000-8000-000000000305",
};

const FALLBACK_PROVIDERS: readonly LocalProviderRow[] = OPERATORS.map(
  (op, idx) => ({
    id: `10000000-0000-4000-8000-00000000000${idx + 1}`,
    site_id: PROVIDER_SITE_BY_ID[op.id] ?? null,
    category: "boat_operator",
    business_name: op.displayName,
    short_description: op.availabilityNote,
    phone: null,
    whatsapp: null,
    availability_notes: op.availableSlots
      .map((s) => `${s.windowLabel} (${s.seatsRemaining} demo seats)`)
      .join(" · "),
    image_url: null,
    capacity: op.capacity,
    route_slugs: [...op.routeIds],
    is_simulated: true,
    is_published: true,
    is_verified: false,
    created_at: FALLBACK_TIMESTAMP,
    updated_at: FALLBACK_TIMESTAMP,
  }),
);

const FALLBACK_SERVICES: readonly ProviderServiceRow[] = FALLBACK_PROVIDERS.map(
  (provider, idx) => ({
    id: `20000000-0000-4000-8000-00000000000${idx + 1}`,
    provider_id: provider.id,
    service_name: `${provider.business_name.replace(" (Demo Operator)", "")} Crossing (Demo)`,
    description: provider.short_description,
    capacity_limit: provider.capacity ?? 12,
    indicative_price_bdt: null,
    price_unit: "simulated demo",
    is_published: true,
    is_verified: false,
    created_at: FALLBACK_TIMESTAMP,
    updated_at: FALLBACK_TIMESTAMP,
  }),
);

export interface VesperaCatalogResult {
  readonly source: "supabase" | "vespera_fallback";
  readonly islands: readonly DestinationRow[];
  readonly sites: readonly DestinationSiteRow[];
  readonly routes: readonly IslandRouteRow[];
}

export async function fetchVesperaCatalog(): Promise<VesperaCatalogResult> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      source: "vespera_fallback",
      islands: FALLBACK_ISLANDS,
      sites: FALLBACK_SITES,
      routes: FALLBACK_ROUTES,
    };
  }

  const { data: islands, error: islandsError } = await client
    .from("destinations")
    .select("*")
    .in("slug", [...VESPERA_ISLAND_SLUGS])
    .eq("is_fictional", true)
    .eq("is_published", true)
    .order("name", { ascending: true });

  if (islandsError || !islands || islands.length === 0) {
    return {
      source: "vespera_fallback",
      islands: FALLBACK_ISLANDS,
      sites: FALLBACK_SITES,
      routes: FALLBACK_ROUTES,
    };
  }

  const islandIds = islands.map((i) => i.id);
  const [{ data: sites }, { data: routes }] = await Promise.all([
    client
      .from("destination_sites")
      .select("*")
      .in("destination_id", islandIds)
      .eq("is_published", true)
      .order("sort_order", { ascending: true }),
    client
      .from("island_routes")
      .select("*")
      .in("destination_id", islandIds)
      .eq("is_fictional", true)
      .eq("is_published", true)
      .order("sort_order", { ascending: true }),
  ]);

  if (!sites || sites.length === 0) {
    return {
      source: "vespera_fallback",
      islands: FALLBACK_ISLANDS,
      sites: FALLBACK_SITES,
      routes: FALLBACK_ROUTES,
    };
  }

  return {
    source: "supabase",
    islands,
    sites,
    routes: routes && routes.length > 0 ? routes : FALLBACK_ROUTES,
  };
}

export async function fetchVesperaIslandBySlug(slug: string): Promise<{
  source: "supabase" | "vespera_fallback";
  island: DestinationRow | null;
  sites: readonly DestinationSiteRow[];
  views: readonly SiteViewRow[];
  routes: readonly IslandRouteRow[];
  providers: readonly LocalProviderRow[];
}> {
  if (!VESPERA_ISLAND_SLUGS.includes(slug as VesperaIslandSlug)) {
    return {
      source: "vespera_fallback",
      island: null,
      sites: [],
      views: [],
      routes: [],
      providers: [],
    };
  }

  const client = getSupabaseClient();
  if (!client) {
    const island = FALLBACK_ISLANDS.find((i) => i.slug === slug) ?? null;
    if (!island) {
      return {
        source: "vespera_fallback",
        island: null,
        sites: [],
        views: [],
        routes: [],
        providers: [],
      };
    }
    const sites = FALLBACK_SITES.filter((s) => s.destination_id === island.id);
    const siteIds = new Set(sites.map((s) => s.id));
    const routes = FALLBACK_ROUTES.filter((r) => r.destination_id === island.id);
    const routeSlugs = new Set(routes.map((r) => r.slug));
    return {
      source: "vespera_fallback",
      island,
      sites,
      views: FALLBACK_VIEWS.filter((v) => siteIds.has(v.site_id)),
      routes,
      providers: FALLBACK_PROVIDERS.filter(
        (p) =>
          (p.site_id && siteIds.has(p.site_id)) ||
          (p.route_slugs ?? []).some((rs) => routeSlugs.has(rs)),
      ),
    };
  }

  const { data: island, error: islandError } = await client
    .from("destinations")
    .select("*")
    .eq("slug", slug)
    .eq("is_fictional", true)
    .eq("is_published", true)
    .maybeSingle();

  if (islandError || !island) {
    const fallbackIsland = FALLBACK_ISLANDS.find((i) => i.slug === slug) ?? null;
    const sites = fallbackIsland
      ? FALLBACK_SITES.filter((s) => s.destination_id === fallbackIsland.id)
      : [];
    const siteIds = new Set(sites.map((s) => s.id));
    const routes = fallbackIsland
      ? FALLBACK_ROUTES.filter((r) => r.destination_id === fallbackIsland.id)
      : [];
    return {
      source: "vespera_fallback",
      island: fallbackIsland,
      sites,
      views: FALLBACK_VIEWS.filter((v) => siteIds.has(v.site_id)),
      routes,
      providers: FALLBACK_PROVIDERS,
    };
  }

  const [{ data: sites }, { data: routes }] = await Promise.all([
    client
      .from("destination_sites")
      .select("*")
      .eq("destination_id", island.id)
      .eq("is_published", true)
      .order("sort_order", { ascending: true }),
    client
      .from("island_routes")
      .select("*")
      .eq("destination_id", island.id)
      .eq("is_fictional", true)
      .eq("is_published", true)
      .order("sort_order", { ascending: true }),
  ]);

  const resolvedSites = sites ?? [];
  const siteIds = resolvedSites.map((s) => s.id);

  const [{ data: views }, { data: providers }] = await Promise.all([
    siteIds.length > 0
      ? client
          .from("site_views")
          .select("*")
          .in("site_id", siteIds)
          .eq("is_published", true)
          .order("sort_order", { ascending: true })
      : Promise.resolve({ data: [] as SiteViewRow[] }),
    client
      .from("local_providers")
      .select("*")
      .eq("is_published", true)
      .eq("is_simulated", true),
  ]);

  return {
    source: "supabase",
    island,
    sites: resolvedSites,
    views: views ?? [],
    routes: routes ?? [],
    providers: providers ?? [],
  };
}

export async function fetchVesperaRoutes(): Promise<{
  source: "supabase" | "vespera_fallback";
  routes: readonly IslandRouteRow[];
  islands: readonly DestinationRow[];
}> {
  const catalog = await fetchVesperaCatalog();
  return {
    source: catalog.source,
    routes: catalog.routes,
    islands: catalog.islands,
  };
}

export async function fetchVesperaProviders(): Promise<{
  source: "supabase" | "vespera_fallback";
  providers: readonly LocalProviderRow[];
  services: readonly ProviderServiceRow[];
}> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      source: "vespera_fallback",
      providers: FALLBACK_PROVIDERS,
      services: FALLBACK_SERVICES,
    };
  }

  const [{ data: providers, error: provError }, { data: services }] =
    await Promise.all([
      client
        .from("local_providers")
        .select("*")
        .eq("is_published", true)
        .eq("is_simulated", true)
        .order("business_name", { ascending: true }),
      client
        .from("provider_services")
        .select("*")
        .eq("is_published", true),
    ]);

  if (provError || !providers || providers.length === 0) {
    return {
      source: "vespera_fallback",
      providers: FALLBACK_PROVIDERS,
      services: FALLBACK_SERVICES,
    };
  }

  const providerIds = new Set(providers.map((p) => p.id));
  return {
    source: "supabase",
    providers,
    services: (services ?? []).filter((s) => providerIds.has(s.provider_id)),
  };
}

export async function fetchVesperaViews(): Promise<readonly SiteViewRow[]> {
  const client = getSupabaseClient();
  if (!client) {
    return FALLBACK_VIEWS;
  }

  const catalog = await fetchVesperaCatalog();
  if (catalog.source === "vespera_fallback") {
    return FALLBACK_VIEWS;
  }

  const siteIds = catalog.sites.map((s) => s.id);
  if (siteIds.length === 0) {
    return FALLBACK_VIEWS;
  }

  const { data } = await client
    .from("site_views")
    .select("*")
    .in("site_id", siteIds)
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  return data && data.length > 0 ? data : FALLBACK_VIEWS;
}
