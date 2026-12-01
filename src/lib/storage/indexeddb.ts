import type { ConditionScenarioId } from "../../data/index";
import type { BoatRequest } from "../../domain/requests/index";
import { loadStoredRequests, saveStoredRequests } from "./request-storage";

/**
 * IndexedDB persistence layer for Islevia (Vespera Edition).
 * Stores:
 * - `requests`: BoatRequest records (keyPath: "id")
 * - `syncQueue`: Offline queue items with idempotencyKey (keyPath: "queueId")
 * - `cachedSnapshot`: Latest cached condition snapshot metadata (keyPath: "key")
 *
 * Gracefully falls back to localStorage/memory if IndexedDB is unavailable.
 */

const DB_NAME = "dwippath_vespera_db";
const DB_VERSION = 1;
const STORE_REQUESTS = "requests";
const STORE_QUEUE = "syncQueue";
const STORE_SNAPSHOT = "cachedSnapshot";

export type QueueItemStatus = "queued" | "syncing" | "synced" | "failed";

export interface OfflineQueueItem {
  readonly queueId: string;
  readonly requestId: string;
  readonly idempotencyKey: string;
  readonly createdAt: string;
  readonly status: QueueItemStatus;
  readonly attempts: number;
  readonly lastError: string | null;
}

export interface CachedSnapshotMeta {
  readonly key: "latest";
  readonly cachedAt: string;
  readonly scenarioId: ConditionScenarioId;
}

function isIndexedDbAvailable(): boolean {
  return typeof window !== "undefined" && typeof window.indexedDB !== "undefined";
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbAvailable()) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }

    const req = window.indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_REQUESTS)) {
        db.createObjectStore(STORE_REQUESTS, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_QUEUE)) {
        db.createObjectStore(STORE_QUEUE, { keyPath: "queueId" });
      }
      if (!db.objectStoreNames.contains(STORE_SNAPSHOT)) {
        db.createObjectStore(STORE_SNAPSHOT, { keyPath: "key" });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () =>
      reject(req.error ?? new Error("Failed to open IndexedDB"));
  });
}

function isValidBoatRequest(candidate: unknown): candidate is BoatRequest {
  if (!candidate || typeof candidate !== "object") {
    return false;
  }
  const r = candidate as Partial<BoatRequest>;
  return (
    typeof r.id === "string" &&
    typeof r.destinationId === "string" &&
    typeof r.routeId === "string" &&
    typeof r.operatorId === "string" &&
    typeof r.travelDate === "string" &&
    typeof r.groupSize === "number" &&
    (r.tripType === "day" || r.tripType === "overnight") &&
    typeof r.status === "string" &&
    Array.isArray(r.statusHistory)
  );
}

function isValidQueueItem(candidate: unknown): candidate is OfflineQueueItem {
  if (!candidate || typeof candidate !== "object") {
    return false;
  }
  const q = candidate as Partial<OfflineQueueItem>;
  return (
    typeof q.queueId === "string" &&
    typeof q.requestId === "string" &&
    typeof q.idempotencyKey === "string" &&
    typeof q.createdAt === "string" &&
    typeof q.status === "string"
  );
}

async function getAllFromStore<T>(storeName: string): Promise<T[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) ?? []);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB read error"));
    tx.oncomplete = () => db.close();
  });
}

async function putInStore<T>(storeName: string, value: T): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    store.put(value);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error("IndexedDB write error"));
    };
  });
}

/**
 * Loads requests from IndexedDB, migrating any legacy Step 5 localStorage records
 * on first run without losing IDs or statusHistory.
 */
export async function loadDurableRequests(): Promise<BoatRequest[]> {
  try {
    const idbRequests = (await getAllFromStore<unknown>(STORE_REQUESTS)).filter(
      isValidBoatRequest,
    );
    const legacyRequests = loadStoredRequests();

    if (legacyRequests.length > 0) {
      const existingIds = new Set(idbRequests.map((r) => r.id));
      const missingFromIdb = legacyRequests.filter((r) => !existingIds.has(r.id));
      for (const req of missingFromIdb) {
        await putInStore(STORE_REQUESTS, req);
        idbRequests.push(req);
      }
    }

    const sorted = [...idbRequests].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
    saveStoredRequests(sorted);
    return sorted;
  } catch {
    return loadStoredRequests();
  }
}

export async function saveDurableRequest(request: BoatRequest): Promise<void> {
  try {
    await putInStore(STORE_REQUESTS, request);
  } catch {
    // Fallback handled below via localStorage mirror.
  }

  const current = loadStoredRequests();
  const withoutTarget = current.filter((r) => r.id !== request.id);
  saveStoredRequests([request, ...withoutTarget]);
}

export async function loadOfflineQueue(): Promise<OfflineQueueItem[]> {
  try {
    const items = (await getAllFromStore<unknown>(STORE_QUEUE)).filter(
      isValidQueueItem,
    );
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  } catch {
    return [];
  }
}

export async function saveOfflineQueueItem(
  item: OfflineQueueItem,
): Promise<void> {
  try {
    await putInStore(STORE_QUEUE, item);
  } catch {
    // Graceful no-op if IndexedDB is blocked.
  }
}

export async function loadCachedSnapshotMeta(): Promise<CachedSnapshotMeta | null> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SNAPSHOT, "readonly");
      const store = tx.objectStore(STORE_SNAPSHOT);
      const req = store.get("latest");
      req.onsuccess = () =>
        resolve((req.result as CachedSnapshotMeta | undefined) ?? null);
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return null;
  }
}

export async function saveCachedSnapshotMeta(
  meta: CachedSnapshotMeta,
): Promise<void> {
  try {
    await putInStore(STORE_SNAPSHOT, meta);
  } catch {
    // Graceful no-op if IndexedDB is blocked.
  }
}
