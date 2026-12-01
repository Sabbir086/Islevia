import type {
  DestinationRow,
  DestinationSiteRow,
  IslandRouteRow,
  LocalProviderRow,
  ProviderServiceRow,
  SiteViewRow,
} from "../supabase/database.types";
import {
  fetchVesperaCatalog,
  fetchVesperaProviders,
  fetchVesperaViews,
} from "../supabase/vespera-repository";

/**
 * Versioned IndexedDB + localStorage cache for the public Vespera catalog.
 * Stores published fictional islands, sites, views, routes, and simulated demo providers
 * with an explicit `cachedAt` timestamp and safe schema migration.
 */

export const VESPERA_CATALOG_CACHE_VERSION = 2;
export const VESPERA_CATALOG_STALE_AFTER_MS = 60 * 60 * 1000; // 1 hour

export type CatalogFreshnessState = "fresh" | "cached" | "stale" | "unavailable";

export interface CachedVesperaCatalog {
  readonly key: "latest";
  readonly schemaVersion: number;
  readonly cachedAt: string;
  readonly source: "supabase" | "vespera_fallback";
  readonly islands: readonly DestinationRow[];
  readonly sites: readonly DestinationSiteRow[];
  readonly views: readonly SiteViewRow[];
  readonly routes: readonly IslandRouteRow[];
  readonly providers: readonly LocalProviderRow[];
  readonly services: readonly ProviderServiceRow[];
}

const DB_NAME = "islevia_vespera_catalog_db";
const DB_VERSION = 2;
const STORE_NAME = "catalog";
const FALLBACK_KEY = "islevia.vespera.catalogCache.v2";

function isPublishedRecord(record: { is_published?: boolean } | null | undefined): boolean {
  return Boolean(record && record.is_published === true);
}

/**
 * Validates and migrates a stored catalog record (including v1-shaped payloads)
 * into the current CachedVesperaCatalog v2 shape. Filters to published records only.
 */
export function migrateVesperaCatalogCache(
  raw: unknown,
): CachedVesperaCatalog | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  if (typeof candidate.cachedAt !== "string" || Number.isNaN(Date.parse(candidate.cachedAt))) {
    return null;
  }

  const islandsRaw = Array.isArray(candidate.islands)
    ? (candidate.islands as DestinationRow[])
    : candidate.destination && typeof candidate.destination === "object"
      ? [candidate.destination as DestinationRow]
      : [];

  const islands = islandsRaw.filter(
    (d) => isPublishedRecord(d) && d.slug !== "sonadia",
  );
  if (islands.length === 0) {
    return null;
  }

  const sites = (
    Array.isArray(candidate.sites) ? (candidate.sites as DestinationSiteRow[]) : []
  ).filter(isPublishedRecord);
  const views = (
    Array.isArray(candidate.views) ? (candidate.views as SiteViewRow[]) : []
  ).filter(isPublishedRecord);
  const routes = (
    Array.isArray(candidate.routes) ? (candidate.routes as IslandRouteRow[]) : []
  ).filter(isPublishedRecord);
  const providers = (
    Array.isArray(candidate.providers) ? (candidate.providers as LocalProviderRow[]) : []
  ).filter(isPublishedRecord);
  const services = (
    Array.isArray(candidate.services) ? (candidate.services as ProviderServiceRow[]) : []
  ).filter(isPublishedRecord);

  return {
    key: "latest",
    schemaVersion: VESPERA_CATALOG_CACHE_VERSION,
    cachedAt: candidate.cachedAt,
    source:
      candidate.source === "supabase" ? "supabase" : "vespera_fallback",
    islands,
    sites,
    views,
    routes,
    providers,
    services,
  };
}

export function getCatalogFreshnessState(
  cachedAt: string | null,
  isOnline: boolean,
  now: Date = new Date(),
  staleAfterMs: number = VESPERA_CATALOG_STALE_AFTER_MS,
): CatalogFreshnessState {
  if (!cachedAt) {
    return isOnline ? "fresh" : "unavailable";
  }

  const parsed = Date.parse(cachedAt);
  if (Number.isNaN(parsed)) {
    return isOnline ? "fresh" : "unavailable";
  }

  const ageMs = now.getTime() - parsed;
  if (ageMs > staleAfterMs) {
    return "stale";
  }

  return isOnline ? "fresh" : "cached";
}

function openVesperaCatalogDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "key" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open failed"));
  });
}

export async function saveCachedVesperaCatalog(
  payload: Omit<CachedVesperaCatalog, "key" | "schemaVersion">,
): Promise<CachedVesperaCatalog | null> {
  const sanitized = migrateVesperaCatalogCache({
    key: "latest",
    schemaVersion: VESPERA_CATALOG_CACHE_VERSION,
    ...payload,
  });
  if (!sanitized) {
    return null;
  }

  try {
    const db = await openVesperaCatalogDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(sanitized);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Fallback below
  }

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(FALLBACK_KEY, JSON.stringify(sanitized));
    } catch {
      // Ignore quota errors
    }
  }

  return sanitized;
}

export async function loadCachedVesperaCatalog(): Promise<CachedVesperaCatalog | null> {
  try {
    const db = await openVesperaCatalogDb();
    const record = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get("latest");
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
    const migrated = migrateVesperaCatalogCache(record);
    if (migrated) return migrated;
  } catch {
    // Try localStorage fallback
  }

  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(FALLBACK_KEY);
      if (raw) {
        return migrateVesperaCatalogCache(JSON.parse(raw));
      }
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Resolves the Vespera catalog for offline/degraded rendering:
 * uses valid cached data first, otherwise falls back to deterministic local Vespera seed data.
 */
export async function resolveOfflineVesperaCatalog(): Promise<{
  readonly freshness: CatalogFreshnessState;
  readonly catalog: CachedVesperaCatalog;
}> {
  const cached = await loadCachedVesperaCatalog();
  if (cached) {
    return {
      freshness: getCatalogFreshnessState(cached.cachedAt, false),
      catalog: cached,
    };
  }

  const [catalog, providersRes, views] = await Promise.all([
    fetchVesperaCatalog(),
    fetchVesperaProviders(),
    fetchVesperaViews(),
  ]);

  return {
    freshness: "unavailable",
    catalog: {
      key: "latest",
      schemaVersion: VESPERA_CATALOG_CACHE_VERSION,
      cachedAt: new Date().toISOString(),
      source: "vespera_fallback",
      islands: catalog.islands,
      sites: catalog.sites,
      views,
      routes: catalog.routes,
      providers: providersRes.providers,
      services: providersRes.services,
    },
  };
}
