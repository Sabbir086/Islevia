"use client";

import { useEffect, useState } from "react";
import type {
  DestinationRow,
  DestinationSiteRow,
  IslandRouteRow,
  LocalProviderRow,
  ProviderServiceRow,
  SiteViewRow,
} from "@/lib/supabase";
import {
  loadCachedSonadiaCatalog,
  saveCachedSonadiaCatalog,
} from "@/lib/storage/sonadia-catalog-cache";
import {
  getCatalogFreshnessState,
  loadCachedVesperaCatalog,
  saveCachedVesperaCatalog,
} from "@/lib/storage/vespera-catalog-cache";

interface CatalogCacheSyncProps {
  destination?: DestinationRow;
  islands?: readonly DestinationRow[];
  sites?: readonly DestinationSiteRow[];
  views?: readonly SiteViewRow[];
  routes?: readonly IslandRouteRow[];
  providers?: readonly LocalProviderRow[];
  services?: readonly ProviderServiceRow[];
}

export function CatalogCacheSync({
  destination,
  islands,
  sites,
  views = [],
  routes = [],
  providers = [],
  services = [],
}: CatalogCacheSyncProps) {
  const [isOffline, setIsOffline] = useState(false);
  const [cachedAt, setCachedAt] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function syncCatalog() {
      const online =
        typeof navigator !== "undefined" ? navigator.onLine : true;
      setIsOffline(!online);

      if (online && islands && islands.length > 0 && sites) {
        const nowIso = new Date().toISOString();
        await saveCachedVesperaCatalog({
          cachedAt: nowIso,
          source: "supabase",
          islands,
          sites,
          views,
          routes,
          providers,
          services,
        });
        if (!cancelled) setCachedAt(nowIso);
      } else if (online && destination && sites) {
        const nowIso = new Date().toISOString();
        await saveCachedSonadiaCatalog({
          cachedAt: nowIso,
          destination,
          sites,
          views,
          providers,
          services,
        });
        if (!cancelled) setCachedAt(nowIso);
      } else {
        const vesperaCached = await loadCachedVesperaCatalog();
        if (!cancelled && vesperaCached) {
          setCachedAt(vesperaCached.cachedAt);
          return;
        }
        const cached = await loadCachedSonadiaCatalog();
        if (!cancelled && cached) {
          setCachedAt(cached.cachedAt);
        }
      }
    }

    void syncCatalog();

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      cancelled = true;
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [destination, islands, providers, routes, services, sites, views]);

  const freshness = getCatalogFreshnessState(cachedAt, !isOffline);

  if (!isOffline && freshness !== "stale") {
    return null;
  }

  if (!cachedAt) {
    return (
      <div
        role="status"
        className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-950"
      >
        Offline mode: Live catalog is unavailable. Showing locally bundled
        fallback data where available.
      </div>
    );
  }

  return (
    <div
      role="status"
      className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-950"
    >
      Cached data available (last updated{" "}
      {new Date(cachedAt).toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      })}
      ). Information may be outdated until you reconnect.
    </div>
  );
}
