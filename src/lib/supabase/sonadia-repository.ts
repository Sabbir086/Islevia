import { getSupabaseClient } from "./client";
import type {
  DestinationRow,
  DestinationSiteRow,
  LocalProviderRow,
  ProviderServiceRow,
  SiteDirection,
  SiteViewRow,
  TripInquiryPublicStatus,
} from "./database.types";

/**
 * Unverified local fallback used ONLY when Supabase env credentials are not yet configured.
 * Contains zero fabricated Sonadia facts, coordinates, providers, or prices.
 */
const DRAFT_SONADIA_DESTINATION: DestinationRow = {
  id: "00000000-0000-4000-8000-000000000001",
  slug: "sonadia",
  name: "Sonadia Island",
  country: "Bangladesh",
  summary:
    "Coastal island destination in Bangladesh. Detailed site information is being verified with local sources.",
  description:
    "Sonadia Island is the primary destination on Islevia. Directional site descriptions, verified access notes, and local provider listings are managed progressively as verified details are confirmed.",
  hero_image_url: null,
  is_published: true,
  is_verified: false,
  created_at: "2026-12-01T00:00:00.000Z",
  updated_at: "2026-12-01T00:00:00.000Z",
};

const DRAFT_SONADIA_SITES: readonly DestinationSiteRow[] = [
  {
    id: "00000000-0000-4000-8000-000000000101",
    destination_id: DRAFT_SONADIA_DESTINATION.id,
    direction: "north",
    slug: "sonadia-north",
    name: "North Side",
    short_description:
      "Draft placeholder for the North Side of Sonadia Island. Verified site details pending owner confirmation.",
    access_notes: null,
    facilities_summary: null,
    cover_image_url: null,
    latitude: null,
    longitude: null,
    sort_order: 1,
    is_published: true,
    is_verified: false,
    created_at: "2026-12-01T00:00:00.000Z",
    updated_at: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "00000000-0000-4000-8000-000000000102",
    destination_id: DRAFT_SONADIA_DESTINATION.id,
    direction: "south",
    slug: "sonadia-south",
    name: "South Side",
    short_description:
      "Draft placeholder for the South Side of Sonadia Island. Verified site details pending owner confirmation.",
    access_notes: null,
    facilities_summary: null,
    cover_image_url: null,
    latitude: null,
    longitude: null,
    sort_order: 2,
    is_published: true,
    is_verified: false,
    created_at: "2026-12-01T00:00:00.000Z",
    updated_at: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "00000000-0000-4000-8000-000000000103",
    destination_id: DRAFT_SONADIA_DESTINATION.id,
    direction: "east",
    slug: "sonadia-east",
    name: "East Side",
    short_description:
      "Draft placeholder for the East Side of Sonadia Island. Verified site details pending owner confirmation.",
    access_notes: null,
    facilities_summary: null,
    cover_image_url: null,
    latitude: null,
    longitude: null,
    sort_order: 3,
    is_published: true,
    is_verified: false,
    created_at: "2026-12-01T00:00:00.000Z",
    updated_at: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "00000000-0000-4000-8000-000000000104",
    destination_id: DRAFT_SONADIA_DESTINATION.id,
    direction: "west",
    slug: "sonadia-west",
    name: "West Side",
    short_description:
      "Draft placeholder for the West Side of Sonadia Island. Verified site details pending owner confirmation.",
    access_notes: null,
    facilities_summary: null,
    cover_image_url: null,
    latitude: null,
    longitude: null,
    sort_order: 4,
    is_published: true,
    is_verified: false,
    created_at: "2026-12-01T00:00:00.000Z",
    updated_at: "2026-12-01T00:00:00.000Z",
  },
];

export interface SonadiaCatalogResult {
  readonly source: "supabase" | "draft_fallback";
  readonly destination: DestinationRow;
  readonly sites: readonly DestinationSiteRow[];
}

export async function fetchSonadiaCatalog(): Promise<SonadiaCatalogResult> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      source: "draft_fallback",
      destination: DRAFT_SONADIA_DESTINATION,
      sites: DRAFT_SONADIA_SITES,
    };
  }

  const { data: dest, error: destError } = await client
    .from("destinations")
    .select("*")
    .eq("slug", "sonadia")
    .eq("is_published", true)
    .maybeSingle();

  if (destError || !dest) {
    return {
      source: "draft_fallback",
      destination: DRAFT_SONADIA_DESTINATION,
      sites: DRAFT_SONADIA_SITES,
    };
  }

  const { data: sites, error: sitesError } = await client
    .from("destination_sites")
    .select("*")
    .eq("destination_id", dest.id)
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (sitesError || !sites || sites.length === 0) {
    return {
      source: "draft_fallback",
      destination: dest,
      sites: DRAFT_SONADIA_SITES,
    };
  }

  return {
    source: "supabase",
    destination: dest,
    sites,
  };
}

export async function fetchSiteDetailByDirection(
  direction: SiteDirection,
): Promise<{
  source: "supabase" | "draft_fallback";
  site: DestinationSiteRow | null;
  views: readonly SiteViewRow[];
  providers: readonly LocalProviderRow[];
}> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      source: "draft_fallback",
      site:
        DRAFT_SONADIA_SITES.find((s) => s.direction === direction) ?? null,
      views: [],
      providers: [],
    };
  }

  const { data: site, error: siteError } = await client
    .from("destination_sites")
    .select("*")
    .eq("direction", direction)
    .eq("is_published", true)
    .maybeSingle();

  if (siteError || !site) {
    return {
      source: "draft_fallback",
      site:
        DRAFT_SONADIA_SITES.find((s) => s.direction === direction) ?? null,
      views: [],
      providers: [],
    };
  }

  const [{ data: views }, { data: providers }] = await Promise.all([
    client
      .from("site_views")
      .select("*")
      .eq("site_id", site.id)
      .eq("is_published", true)
      .eq("is_verified", true)
      .order("sort_order", { ascending: true }),
    client
      .from("local_providers")
      .select("*")
      .or(`site_id.eq.${site.id},site_id.is.null`)
      .eq("is_published", true)
      .eq("is_verified", true),
  ]);

  return {
    source: "supabase",
    site,
    views: views ?? [],
    providers: providers ?? [],
  };
}

export async function fetchVerifiedProviders(): Promise<{
  source: "supabase" | "draft_fallback";
  providers: readonly LocalProviderRow[];
  services: readonly ProviderServiceRow[];
}> {
  const client = getSupabaseClient();
  if (!client) {
    return { source: "draft_fallback", providers: [], services: [] };
  }

  const [{ data: providers }, { data: services }] = await Promise.all([
    client
      .from("local_providers")
      .select("*")
      .eq("is_published", true)
      .eq("is_verified", true)
      .order("business_name", { ascending: true }),
    client
      .from("provider_services")
      .select("*")
      .eq("is_published", true)
      .eq("is_verified", true),
  ]);

  return {
    source: "supabase",
    providers: providers ?? [],
    services: services ?? [],
  };
}

export async function fetchVerifiedViewsForSonadia(): Promise<
  readonly SiteViewRow[]
> {
  const client = getSupabaseClient();
  if (!client) {
    return [];
  }

  const { data } = await client
    .from("site_views")
    .select("*")
    .eq("is_published", true)
    .eq("is_verified", true)
    .order("sort_order", { ascending: true });

  return data ?? [];
}

export async function fetchInquiryStatusByReference(
  referenceCode: string,
): Promise<TripInquiryPublicStatus | null> {
  const client = getSupabaseClient();
  if (!client) {
    return null;
  }

  const { data, error } = await client.rpc("get_inquiry_status_by_reference", {
    p_reference_code: referenceCode.trim(),
  });

  if (error || !data || data.length === 0) {
    return null;
  }

  return data[0] ?? null;
}
