"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type {
  DestinationRow,
  DestinationSiteRow,
  IslandRouteRow,
  LocalProviderRow,
  ProviderServiceRow,
} from "@/lib/supabase";

interface VesperaProvidersClientProps {
  islands: readonly DestinationRow[];
  sites: readonly DestinationSiteRow[];
  routes: readonly IslandRouteRow[];
  providers: readonly LocalProviderRow[];
  services: readonly ProviderServiceRow[];
}

export function VesperaProvidersClient({
  islands,
  sites,
  routes,
  providers,
  services,
}: VesperaProvidersClientProps) {
  const [selectedIslandId, setSelectedIslandId] = useState<string>("all");

  const routeBySlug = useMemo(
    () => new Map(routes.map((r) => [r.slug, r])),
    [routes],
  );
  const siteById = useMemo(
    () => new Map(sites.map((s) => [s.id, s])),
    [sites],
  );
  const islandById = useMemo(
    () => new Map(islands.map((i) => [i.id, i])),
    [islands],
  );

  const filteredProviders = useMemo(() => {
    if (selectedIslandId === "all") return providers;
    const islandRouteSlugs = new Set(
      routes
        .filter((r) => r.destination_id === selectedIslandId)
        .map((r) => r.slug),
    );
    return providers.filter((p) => {
      const site = p.site_id ? siteById.get(p.site_id) : undefined;
      const matchesSite = site?.destination_id === selectedIslandId;
      const matchesRoute = (p.route_slugs ?? []).some((slug) =>
        islandRouteSlugs.has(slug),
      );
      return matchesSite || matchesRoute;
    });
  }, [providers, routes, selectedIslandId, siteById]);

  return (
    <div className="space-y-6">
      <div
        role="note"
        className="rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-xs leading-relaxed text-amber-950 sm:text-sm"
      >
        <strong className="font-semibold">Simulated Operators Only:</strong>{" "}
        All operators, vessel capacities, schedules, and services listed below
        are fictional demonstration records for Vespera Archipelago. No real
        phone numbers, WhatsApp contacts, or commercial bookings are active.
      </div>

      {/* Island Filter */}
      <div
        role="group"
        aria-label="Filter simulated operators by island"
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-border-subtle bg-surface-soft/70 p-4"
      >
        <span className="mr-1 text-xs font-semibold text-foreground/75">
          Filter by island:
        </span>
        <button
          type="button"
          aria-pressed={selectedIslandId === "all"}
          onClick={() => setSelectedIslandId("all")}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            selectedIslandId === "all"
              ? "bg-forest text-white"
              : "border border-border-subtle bg-background text-foreground/80 hover:border-forest/40"
          }`}
        >
          All Vespera Islands
        </button>
        {islands.map((island) => {
          const active = selectedIslandId === island.id;
          return (
            <button
              key={island.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedIslandId(island.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "bg-forest text-white"
                  : "border border-border-subtle bg-background text-foreground/80 hover:border-forest/40"
              }`}
            >
              {island.name}
            </button>
          );
        })}
      </div>

      {filteredProviders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border-subtle bg-surface-soft/40 p-10 text-center">
          <p className="text-sm font-medium text-foreground">
            No simulated operators match this island filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProviders.map((provider) => {
            const providerServices = services.filter(
              (s) => s.provider_id === provider.id,
            );
            const providerRoutes = (provider.route_slugs ?? [])
              .map((slug) => routeBySlug.get(slug))
              .filter((r): r is IslandRouteRow => Boolean(r));
            const homeSite = provider.site_id
              ? siteById.get(provider.site_id)
              : undefined;
            const homeIsland = homeSite
              ? islandById.get(homeSite.destination_id)
              : undefined;
            const firstRoute = providerRoutes[0];
            const planHref = firstRoute
              ? `/plan?island=${homeIsland?.slug ?? ""}&route=${firstRoute.slug}&provider=${provider.id}`
              : `/plan?provider=${provider.id}`;

            return (
              <article
                key={provider.id}
                className="flex flex-col justify-between rounded-3xl border border-border-subtle bg-background p-6 shadow-xs"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                      Simulated Demo Operator
                    </span>
                    {provider.capacity && (
                      <span className="rounded-full bg-surface-soft px-2.5 py-0.5 text-[11px] font-semibold text-forest">
                        Capacity: {provider.capacity} seats (Demo)
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-foreground">
                      {provider.business_name}
                    </h2>
                    {homeIsland && (
                      <p className="mt-0.5 text-xs font-medium text-forest">
                        Base area: {homeIsland.name}
                        {homeSite ? ` · ${homeSite.name}` : ""}
                      </p>
                    )}
                    <p className="mt-2 text-xs leading-relaxed text-foreground/80">
                      {provider.short_description}
                    </p>
                  </div>

                  {provider.availability_notes && (
                    <div className="rounded-xl border border-border-subtle bg-surface-soft/50 p-3 text-xs text-foreground/75">
                      <strong className="text-foreground">
                        Demo Schedule:
                      </strong>{" "}
                      {provider.availability_notes}
                    </div>
                  )}

                  {providerRoutes.length > 0 && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-forest">
                        Supported Routes
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs text-foreground/80">
                        {providerRoutes.map((r) => (
                          <li key={r.id}>
                            • {r.name} (~{r.duration_minutes} min)
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {providerServices.length > 0 && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-forest">
                        Simulated Services
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs text-foreground/80">
                        {providerServices.map((s) => (
                          <li key={s.id}>• {s.service_name}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="mt-6 border-t border-border-subtle pt-4">
                  <Link
                    href={planHref}
                    className="inline-flex w-full items-center justify-center rounded-full bg-forest px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-forest/90"
                  >
                    Plan Journey with Operator →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
