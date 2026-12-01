import type {
  DestinationRow,
  DestinationSiteRow,
  LocalProviderRow,
  ProviderServiceRow,
  SiteViewRow,
} from "../supabase/database.types";

/**
 * IndexedDB + localStorage cache for public Sonadia catalog data.
 * Allows offline browsing of previously loaded destination, sites, views, and providers
 * with an explicit `cachedAt` timestamp.
 */

export interface CachedSonadiaCatalog {
  readonly key: "latest";
  readonly cachedAt: string;
  readonly destination: DestinationRow;
  readonly sites: readonly DestinationSiteRow[];
  readonly views: readonly SiteViewRow[];
  readonly providers: readonly LocalProviderRow[];
  readonly services: readonly ProviderServiceRow[];
}

const DB_NAME = "islevia_sonadia_catalog_db";
const DB_VERSION = 1;
const STORE_NAME = "catalog";
const FALLBACK_KEY = "islevia.sonadia.catalogCache.v1";

function openCatalogDb(): Promise<IDBDatabase> {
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

export async function saveCachedSonadiaCatalog(
  payload: Omit<CachedSonadiaCatalog, "key">,
): Promise<void> {
  const record: CachedSonadiaCatalog = { key: "latest", ...payload };

  try {
    const db = await openCatalogDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(record);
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
      window.localStorage.setItem(FALLBACK_KEY, JSON.stringify(record));
    } catch {
      // Ignore quota errors
    }
  }
}

export async function loadCachedSonadiaCatalog(): Promise<CachedSonadiaCatalog | null> {
  try {
    const db = await openCatalogDb();
    const record = await new Promise<CachedSonadiaCatalog | null>(
      (resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).get("latest");
        req.onsuccess = () =>
          resolve((req.result as CachedSonadiaCatalog | undefined) ?? null);
        req.onerror = () => reject(req.error);
        tx.oncomplete = () => db.close();
      },
    );
    if (record) return record;
  } catch {
    // Try localStorage fallback
  }

  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(FALLBACK_KEY);
      if (raw) {
        return JSON.parse(raw) as CachedSonadiaCatalog;
      }
    } catch {
      return null;
    }
  }
  return null;
}
