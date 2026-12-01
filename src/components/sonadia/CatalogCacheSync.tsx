"use client";

import { useEffect, useState } from "react";
import type {
  DestinationRow,
  DestinationSiteRow,
  LocalProviderRow,
  ProviderServiceRow,
  SiteViewRow,
} from "@/lib/supabase";
import {
  loadCachedSonadiaCatalog,
  saveCachedSonadiaCatalog,
} from "@/lib/storage/sonadia-catalog-cache";

interface CatalogCacheSyncProps {
  destination?: DestinationRow;
  sites?: readonly DestinationSiteRow[];
  views?: readonly SiteViewRow[];
  providers?: readonly LocalProviderRow[];
  services?: readonly ProviderServiceRow[];
}

export function CatalogCacheSync({
  destination,
  sites,
  views = [],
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

      if (online && destination && sites) {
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
  }, [destination, providers, services, sites, views]);

  if (!isOffline || !cachedAt) {
    return null;
  }

  return (
    <div
      role="status"
      className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-950"
    >
      Cached offline view: Showing Sonadia catalog saved on this device (last
      updated{" "}
      {new Date(cachedAt).toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      })}
      ). Information may be outdated until you reconnect.
    </div>
  );
}
