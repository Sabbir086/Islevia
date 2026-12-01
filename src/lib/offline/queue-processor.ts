import {
  syncQueuedBoatRequest,
  type BoatRequest,
} from "../../domain/requests/index";
import {
  loadDurableRequests,
  loadOfflineQueue,
  saveDurableRequest,
  saveOfflineQueueItem,
  type OfflineQueueItem,
} from "../storage/indexeddb";

export interface QueueSyncSummary {
  readonly processedCount: number;
  readonly syncedCount: number;
  readonly failedCount: number;
  readonly updatedRequests: readonly BoatRequest[];
}

let activeSyncPromise: Promise<QueueSyncSummary> | null = null;

/**
 * Pure deterministic queue processor for unit testing and browser sync.
 * Prevents duplicate syncs via idempotencyKey and request status checks.
 */
export function processQueueItemsPure(
  queue: readonly OfflineQueueItem[],
  requests: readonly BoatRequest[],
  now: Date,
): {
  nextQueue: OfflineQueueItem[];
  nextRequests: BoatRequest[];
  syncedCount: number;
  failedCount: number;
} {
  const requestMap = new Map<string, BoatRequest>(
    requests.map((r) => [r.id, r]),
  );
  const seenIdempotencyKeys = new Set<string>();
  const nextQueue: OfflineQueueItem[] = [];
  let syncedCount = 0;
  let failedCount = 0;

  const sortedQueue = [...queue].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt),
  );

  for (const item of sortedQueue) {
    if (item.status === "synced" || seenIdempotencyKeys.has(item.idempotencyKey)) {
      nextQueue.push(
        item.status === "synced" ? item : { ...item, status: "synced" },
      );
      continue;
    }

    seenIdempotencyKeys.add(item.idempotencyKey);
    const existing = requestMap.get(item.requestId);

    if (!existing) {
      failedCount += 1;
      nextQueue.push({
        ...item,
        status: "failed",
        attempts: item.attempts + 1,
        lastError: "Queued request record could not be found in local storage.",
      });
      continue;
    }

    // Already processed prior to reload -> mark synced without duplicating.
    if (
      existing.status !== "queued_offline" &&
      existing.status !== "sync_failed"
    ) {
      nextQueue.push({
        ...item,
        status: "synced",
        lastError: null,
      });
      continue;
    }

    const syncedRequest = syncQueuedBoatRequest(existing, { now });
    requestMap.set(syncedRequest.id, syncedRequest);

    if (syncedRequest.status === "pending") {
      syncedCount += 1;
      nextQueue.push({
        ...item,
        status: "synced",
        attempts: item.attempts + 1,
        lastError: null,
      });
    } else {
      failedCount += 1;
      nextQueue.push({
        ...item,
        status: "failed",
        attempts: item.attempts + 1,
        lastError: syncedRequest.lastSyncError ?? "Local sync validation failed.",
      });
    }
  }

  return {
    nextQueue,
    nextRequests: Array.from(requestMap.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    ),
    syncedCount,
    failedCount,
  };
}

/**
 * Enqueues an offline request into IndexedDB with an idempotency key.
 */
export async function enqueueOfflineRequest(
  request: BoatRequest,
): Promise<OfflineQueueItem> {
  const item: OfflineQueueItem = {
    queueId: `q-${request.id}`,
    requestId: request.id,
    idempotencyKey: request.idempotencyKey ?? `idem-${request.id}`,
    createdAt: request.createdAt,
    status: "queued",
    attempts: 0,
    lastError: null,
  };

  await saveDurableRequest(request);
  await saveOfflineQueueItem(item);
  return item;
}

/**
 * Runs local demo queue synchronization against IndexedDB.
 * Serialized with `activeSyncPromise` so repeated online events do not duplicate work.
 */
export async function runLocalQueueSync(
  now: Date = new Date(),
): Promise<QueueSyncSummary> {
  if (activeSyncPromise) {
    return activeSyncPromise;
  }

  activeSyncPromise = (async () => {
    const [queue, requests] = await Promise.all([
      loadOfflineQueue(),
      loadDurableRequests(),
    ]);

    const pendingItems = queue.filter(
      (q) => q.status === "queued" || q.status === "failed",
    );

    if (pendingItems.length === 0) {
      return {
        processedCount: 0,
        syncedCount: 0,
        failedCount: 0,
        updatedRequests: requests,
      };
    }

    const result = processQueueItemsPure(queue, requests, now);

    for (const req of result.nextRequests) {
      await saveDurableRequest(req);
    }
    for (const item of result.nextQueue) {
      await saveOfflineQueueItem(item);
    }

    return {
      processedCount: pendingItems.length,
      syncedCount: result.syncedCount,
      failedCount: result.failedCount,
      updatedRequests: result.nextRequests,
    };
  })();

  try {
    return await activeSyncPromise;
  } finally {
    activeSyncPromise = null;
  }
}
