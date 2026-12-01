/**
 * Durable IndexedDB + localStorage-fallback store for Islevia visitor inquiries.
 * Preserves existing Sonadia and Vespera offline inquiries with an idempotencyKey
 * until confirmed by /api/inquiries, with bounded retries, backoff, and crash recovery.
 */

export type LocalInquiryState =
  | "queued_offline"
  | "submitting"
  | "submitted"
  | "failed"
  | "needs_attention";

export interface LocalSonadiaInquiryRecord {
  readonly idempotencyKey: string;
  readonly referenceCode: string | null;
  readonly islandSlug?: string | null;
  readonly islandName?: string | null;
  readonly siteId: string;
  readonly siteName: string;
  readonly viewId: string | null;
  readonly providerId: string | null;
  readonly providerName: string | null;
  readonly travelDate: string;
  readonly visitorCount: number;
  readonly tripType: "day" | "overnight";
  readonly requestedServices: readonly string[];
  readonly needsBoat: boolean;
  readonly needsCamping: boolean;
  readonly needsAccommodation: boolean;
  readonly visitorName: string;
  readonly visitorPhone: string;
  readonly preferredContact: "phone" | "whatsapp";
  readonly message: string | null;
  readonly state: LocalInquiryState;
  readonly lastError: string | null;
  readonly attempts?: number;
  readonly lastAttemptAt?: string | null;
  readonly nextRetryAt?: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export type LocalInquiryRecord = LocalSonadiaInquiryRecord;

export const MAX_SYNC_ATTEMPTS = 5;
const BACKOFF_SCHEDULE_MS = [5_000, 15_000, 45_000, 120_000, 300_000] as const;

export function getRetryBackoffMs(attempts: number): number {
  const index = Math.max(0, Math.min(attempts - 1, BACKOFF_SCHEDULE_MS.length - 1));
  return BACKOFF_SCHEDULE_MS[index];
}

const DB_NAME = "islevia_sonadia_inquiries_db";
const DB_VERSION = 1;
const STORE_NAME = "inquiries";
const FALLBACK_KEY = "islevia.sonadia.inquiries.v1";

export function classifyInquirySyncHttpOutcome(
  statusCode: number,
  payload: {
    ok?: boolean;
    referenceCode?: string;
    message?: string;
    errors?: string[];
  },
): {
  nextState: Extract<LocalInquiryState, "submitted" | "failed" | "needs_attention">;
  referenceCode: string | null;
  errorMessage: string | null;
  retryable: boolean;
} {
  if (statusCode >= 200 && statusCode < 300 && payload.ok && payload.referenceCode) {
    return {
      nextState: "submitted",
      referenceCode: payload.referenceCode,
      errorMessage: null,
      retryable: false,
    };
  }

  // Permanent validation, security, or idempotency-conflict outcomes
  if (
    statusCode === 400 ||
    statusCode === 403 ||
    statusCode === 404 ||
    statusCode === 409 ||
    statusCode === 422
  ) {
    return {
      nextState: "needs_attention",
      referenceCode: null,
      errorMessage:
        payload.message ||
        payload.errors?.[0] ||
        "Inquiry needs review before resubmitting.",
      retryable: false,
    };
  }

  // Retryable server/rate-limit/transient outcomes (429, 5xx)
  return {
    nextState: "failed",
    referenceCode: null,
    errorMessage:
      payload.message ||
      payload.errors?.[0] ||
      "Server could not confirm the inquiry right now.",
    retryable: true,
  };
}

function openInquiryDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "idempotencyKey" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open failed"));
  });
}

function loadFallback(): LocalSonadiaInquiryRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(FALLBACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalSonadiaInquiryRecord[]) : [];
  } catch {
    return [];
  }
}

function saveFallback(records: readonly LocalSonadiaInquiryRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(FALLBACK_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

export async function loadLocalSonadiaInquiries(): Promise<
  LocalSonadiaInquiryRecord[]
> {
  try {
    const db = await openInquiryDb();
    const records = await new Promise<LocalSonadiaInquiryRecord[]>(
      (resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () =>
          resolve((req.result as LocalSonadiaInquiryRecord[]) ?? []);
        req.onerror = () => reject(req.error);
        tx.oncomplete = () => db.close();
      },
    );
    return records.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return loadFallback().sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  }
}

export async function saveLocalSonadiaInquiry(
  record: LocalSonadiaInquiryRecord,
): Promise<void> {
  try {
    const db = await openInquiryDb();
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
    // Handled by fallback mirror below
  }

  const current = loadFallback().filter(
    (item) => item.idempotencyKey !== record.idempotencyKey,
  );
  saveFallback([record, ...current]);
}

export interface SyncSummary {
  readonly synced: number;
  readonly failed: number;
  readonly needsAttention: number;
  readonly skippedBackoff: number;
}

export interface SyncTransportOptions {
  readonly manual?: boolean;
  readonly targetIdempotencyKey?: string;
  readonly now?: Date;
  readonly fetchImpl?: typeof fetch;
  readonly loadRecords?: () => Promise<LocalSonadiaInquiryRecord[]>;
  readonly saveRecord?: (record: LocalSonadiaInquiryRecord) => Promise<void>;
}

function isEligibleForSync(
  record: LocalSonadiaInquiryRecord,
  options: { manual: boolean; targetIdempotencyKey?: string; nowMs: number },
): boolean {
  if (
    options.targetIdempotencyKey &&
    record.idempotencyKey !== options.targetIdempotencyKey
  ) {
    return false;
  }

  if (record.state === "submitted" || record.state === "needs_attention") {
    return false;
  }

  // Interrupted syncs ("submitting") and "queued_offline" are always eligible.
  if (record.state === "queued_offline" || record.state === "submitting") {
    return true;
  }

  // "failed" records obey manual bypass or bounded backoff.
  if (options.manual) {
    return true;
  }

  const attempts = record.attempts ?? 0;
  if (attempts >= MAX_SYNC_ATTEMPTS) {
    return false;
  }

  if (record.nextRetryAt) {
    const retryAtMs = Date.parse(record.nextRetryAt);
    if (!Number.isNaN(retryAtMs) && retryAtMs > options.nowMs) {
      return false;
    }
  }

  return true;
}

let syncInFlight: Promise<SyncSummary> | null = null;

export async function syncQueuedInquiriesWithTransport(
  options: SyncTransportOptions = {},
): Promise<SyncSummary> {
  if (syncInFlight) {
    return syncInFlight;
  }

  const manual = Boolean(options.manual);
  const now = options.now ?? new Date();
  const nowMs = now.getTime();
  const nowIso = now.toISOString();
  const fetchFn =
    options.fetchImpl ??
    (typeof fetch !== "undefined" ? fetch.bind(globalThis) : undefined);
  const loadFn = options.loadRecords ?? loadLocalSonadiaInquiries;
  const saveFn = options.saveRecord ?? saveLocalSonadiaInquiry;

  if (!fetchFn) {
    return { synced: 0, failed: 0, needsAttention: 0, skippedBackoff: 0 };
  }

  syncInFlight = (async () => {
    const all = await loadFn();

    // Recover interrupted "submitting" records safely before processing
    const normalized: LocalSonadiaInquiryRecord[] = [];
    for (const r of all) {
      if (r.state === "submitting") {
        const recovered: LocalSonadiaInquiryRecord = {
          ...r,
          state: "queued_offline",
          lastError: r.lastError ?? "Recovered interrupted submission.",
          updatedAt: nowIso,
        };
        await saveFn(recovered);
        normalized.push(recovered);
      } else {
        normalized.push(r);
      }
    }

    const candidates = normalized
      .filter((r) =>
        r.state === "queued_offline" || r.state === "failed",
      )
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

    let synced = 0;
    let failed = 0;
    let needsAttention = 0;
    let skippedBackoff = 0;

    for (const item of candidates) {
      if (
        !isEligibleForSync(item, {
          manual,
          targetIdempotencyKey: options.targetIdempotencyKey,
          nowMs,
        })
      ) {
        if (item.state === "failed") {
          skippedBackoff += 1;
        }
        continue;
      }

      const nextAttempts = manual ? 1 : (item.attempts ?? 0) + 1;

      await saveFn({
        ...item,
        state: "submitting",
        attempts: nextAttempts,
        lastAttemptAt: nowIso,
        updatedAt: nowIso,
      });

      try {
        const res = await fetchFn("/api/inquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            idempotencyKey: item.idempotencyKey,
            siteId: item.siteId,
            viewId: item.viewId,
            providerId: item.providerId,
            travelDate: item.travelDate,
            visitorCount: item.visitorCount,
            tripType: item.tripType,
            requestedServices: item.requestedServices,
            needsBoat: item.needsBoat,
            needsCamping: item.needsCamping,
            needsAccommodation: item.needsAccommodation,
            visitorName: item.visitorName,
            visitorPhone: item.visitorPhone,
            preferredContact: item.preferredContact,
            message: item.message,
          }),
        });

        const payload = (await res.json()) as {
          ok?: boolean;
          referenceCode?: string;
          message?: string;
          errors?: string[];
        };

        const outcome = classifyInquirySyncHttpOutcome(res.status, payload);
        if (outcome.nextState === "submitted") {
          synced += 1;
          await saveFn({
            ...item,
            referenceCode: outcome.referenceCode ?? item.referenceCode,
            state: "submitted",
            lastError: null,
            attempts: nextAttempts,
            lastAttemptAt: nowIso,
            nextRetryAt: null,
            updatedAt: nowIso,
          });
        } else if (
          outcome.nextState === "needs_attention" ||
          (!manual && nextAttempts >= MAX_SYNC_ATTEMPTS)
        ) {
          needsAttention += 1;
          await saveFn({
            ...item,
            state: "needs_attention",
            lastError:
              outcome.errorMessage ??
              "Maximum automatic retry attempts reached. Please review and retry manually.",
            attempts: nextAttempts,
            lastAttemptAt: nowIso,
            nextRetryAt: null,
            updatedAt: nowIso,
          });
        } else {
          failed += 1;
          await saveFn({
            ...item,
            state: "failed",
            lastError: outcome.errorMessage,
            attempts: nextAttempts,
            lastAttemptAt: nowIso,
            nextRetryAt: new Date(
              nowMs + getRetryBackoffMs(nextAttempts),
            ).toISOString(),
            updatedAt: nowIso,
          });
        }
      } catch {
        if (!manual && nextAttempts >= MAX_SYNC_ATTEMPTS) {
          needsAttention += 1;
          await saveFn({
            ...item,
            state: "needs_attention",
            lastError:
              "Network unreachable after maximum automatic attempts. Retry manually when online.",
            attempts: nextAttempts,
            lastAttemptAt: nowIso,
            nextRetryAt: null,
            updatedAt: nowIso,
          });
        } else {
          failed += 1;
          await saveFn({
            ...item,
            state: "failed",
            lastError: "Network unreachable during sync.",
            attempts: nextAttempts,
            lastAttemptAt: nowIso,
            nextRetryAt: new Date(
              nowMs + getRetryBackoffMs(nextAttempts),
            ).toISOString(),
            updatedAt: nowIso,
          });
        }
      }
    }

    return { synced, failed, needsAttention, skippedBackoff };
  })();

  try {
    return await syncInFlight;
  } finally {
    syncInFlight = null;
  }
}

export async function syncQueuedSonadiaInquiries(
  options: { manual?: boolean; targetIdempotencyKey?: string } = {},
): Promise<SyncSummary> {
  return syncQueuedInquiriesWithTransport(options);
}

export async function retryLocalInquiry(
  idempotencyKey: string,
): Promise<SyncSummary> {
  return syncQueuedInquiriesWithTransport({
    manual: true,
    targetIdempotencyKey: idempotencyKey,
  });
}
