import type {
  DestinationRow,
  DestinationSiteRow,
  IslandRouteRow,
  LocalProviderRow,
} from "../../lib/supabase/database.types";

export interface InitialPlanSelectionInput {
  readonly islands: readonly DestinationRow[];
  readonly sites: readonly DestinationSiteRow[];
  readonly routes: readonly IslandRouteRow[];
  readonly providers: readonly LocalProviderRow[];
  readonly initialIslandSlug?: string;
  readonly initialSiteId?: string;
  readonly initialRouteSlug?: string;
  readonly initialProviderId?: string;
}

export interface PlanSelectionState {
  readonly islandId: string;
  readonly siteId: string;
  readonly viewId: string;
  readonly routeId: string;
  readonly providerId: string;
}

export function resolveInitialPlanSelection(
  input: InitialPlanSelectionInput,
): PlanSelectionState {
  const {
    islands,
    sites,
    routes,
    providers,
    initialIslandSlug,
    initialSiteId,
    initialRouteSlug,
    initialProviderId,
  } = input;

  const siteFromParam = initialSiteId
    ? sites.find((s) => s.id === initialSiteId)
    : undefined;
  const routeFromParam = initialRouteSlug
    ? routes.find((r) => r.slug === initialRouteSlug || r.id === initialRouteSlug)
    : undefined;
  const islandFromParam = initialIslandSlug
    ? islands.find((i) => i.slug === initialIslandSlug || i.id === initialIslandSlug)
    : undefined;

  const selectedIsland =
    (siteFromParam
      ? islands.find((i) => i.id === siteFromParam.destination_id)
      : undefined) ??
    (routeFromParam
      ? islands.find((i) => i.id === routeFromParam.destination_id)
      : undefined) ??
    islandFromParam ??
    islands[0];

  const islandId = selectedIsland?.id ?? "";
  const islandSites = sites.filter((s) => s.destination_id === islandId);
  const siteId =
    (siteFromParam && siteFromParam.destination_id === islandId
      ? siteFromParam.id
      : undefined) ??
    islandSites[0]?.id ??
    "";

  const islandRoutes = routes.filter((r) => r.destination_id === islandId);
  const routeId =
    (routeFromParam && routeFromParam.destination_id === islandId
      ? routeFromParam.id
      : undefined) ??
    islandRoutes[0]?.id ??
    "";

  const validProvider = initialProviderId
    ? providers.find((p) => p.id === initialProviderId)
    : undefined;

  return {
    islandId,
    siteId,
    viewId: "",
    routeId,
    providerId: validProvider?.id ?? "",
  };
}

export function applyIslandChange(params: {
  readonly newIslandId: string;
  readonly sites: readonly DestinationSiteRow[];
  readonly routes: readonly IslandRouteRow[];
  readonly providers: readonly LocalProviderRow[];
  readonly currentProviderId: string;
}): PlanSelectionState {
  const { newIslandId, sites, routes, providers, currentProviderId } = params;
  const islandSites = sites.filter((s) => s.destination_id === newIslandId);
  const islandRoutes = routes.filter((r) => r.destination_id === newIslandId);
  const islandRouteSlugs = new Set(islandRoutes.map((r) => r.slug));
  const islandSiteIds = new Set(islandSites.map((s) => s.id));

  const currentProvider = providers.find((p) => p.id === currentProviderId);
  const providerStillCompatible = Boolean(
    currentProvider &&
      ((currentProvider.site_id && islandSiteIds.has(currentProvider.site_id)) ||
        (currentProvider.route_slugs ?? []).some((slug) =>
          islandRouteSlugs.has(slug),
        )),
  );

  return {
    islandId: newIslandId,
    siteId: islandSites[0]?.id ?? "",
    viewId: "",
    routeId: islandRoutes[0]?.id ?? "",
    providerId: providerStillCompatible ? currentProviderId : "",
  };
}
