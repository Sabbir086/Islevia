import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  getCatalogFreshnessState,
  migrateVesperaCatalogCache,
  resolveOfflineVesperaCatalog,
  VESPERA_CATALOG_CACHE_VERSION,
} from "../lib/storage/vespera-catalog-cache";
import {
  classifyInquirySyncHttpOutcome,
  MAX_SYNC_ATTEMPTS,
  syncQueuedInquiriesWithTransport,
  type LocalSonadiaInquiryRecord,
} from "../lib/storage/sonadia-inquiry-store";
import { fetchVesperaCatalog } from "../lib/supabase/index";

function makeRecord(
  overrides: Partial<LocalSonadiaInquiryRecord> = {},
): LocalSonadiaInquiryRecord {
  return {
    idempotencyKey: "idem-vespera-test-001",
    referenceCode: null,
    islandSlug: "niltir",
    islandName: "Niltir",
    siteId: "00000000-0000-4000-8000-000000000301",
    siteName: "Casuarina Dune Landing (North)",
    viewId: null,
    providerId: "10000000-0000-4000-8000-000000000001",
    providerName: "Green Current Skiffs (Demo Operator)",
    travelDate: "2026-12-20",
    visitorCount: 2,
    tripType: "day",
    requestedServices: ["boat_crossing"],
    needsBoat: true,
    needsCamping: false,
    needsAccommodation: false,
    visitorName: "Amina Rahman",
    visitorPhone: "+8801700000000",
    preferredContact: "whatsapp",
    message: null,
    state: "queued_offline",
    lastError: null,
    attempts: 0,
    lastAttemptAt: null,
    nextRetryAt: null,
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-01T10:00:00.000Z",
    ...overrides,
  };
}

test("1. Vespera catalog cache migration upgrades v1 payload and filters unpublished/Sonadia rows", async () => {
  const catalog = await fetchVesperaCatalog();
  const v1Payload = {
    key: "latest",
    cachedAt: "2026-12-01T10:00:00.000Z",
    islands: [
      ...catalog.islands,
      { ...catalog.islands[0], id: "sonadia-id", slug: "sonadia", is_published: true },
      { ...catalog.islands[1], id: "unpub-id", slug: "niltir-hidden", is_published: false },
    ],
    sites: catalog.sites,
    views: [],
    routes: catalog.routes,
    providers: [],
    services: [],
  };

  const migrated = migrateVesperaCatalogCache(v1Payload);
  assert.ok(migrated);
  assert.equal(migrated.schemaVersion, VESPERA_CATALOG_CACHE_VERSION);
  assert.equal(migrated.islands.length, 4);
  assert.ok(migrated.islands.every((i) => i.slug !== "sonadia" && i.is_published));
  assert.equal(migrated.routes.length, 4);
});

test("2. Catalog freshness states distinguish fresh, cached, stale, and unavailable", () => {
  const now = new Date("2026-12-01T12:00:00.000Z");
  const recent = "2026-12-01T11:45:00.000Z";
  const stale = "2026-12-01T09:00:00.000Z";

  assert.equal(getCatalogFreshnessState(recent, true, now), "fresh");
  assert.equal(getCatalogFreshnessState(recent, false, now), "cached");
  assert.equal(getCatalogFreshnessState(stale, false, now), "stale");
  assert.equal(getCatalogFreshnessState(null, false, now), "unavailable");
});

test("3. Offline catalog fallback resolves 4 Vespera islands and 4 routes when storage is empty", async () => {
  const res = await resolveOfflineVesperaCatalog();
  assert.equal(res.freshness, "unavailable");
  assert.equal(res.catalog.islands.length, 4);
  assert.equal(res.catalog.routes.length, 4);
  assert.ok(res.catalog.providers.every((p) => p.is_simulated === true));
});

test("4. Interrupted 'submitting' inquiry recovers safely and syncs with idempotencyKey", async () => {
  let store: LocalSonadiaInquiryRecord[] = [
    makeRecord({
      idempotencyKey: "idem-interrupted-001",
      state: "submitting",
    }),
    makeRecord({
      idempotencyKey: "idem-legacy-sonadia-001",
      islandSlug: null,
      islandName: null,
      siteName: "North Side",
      state: "queued_offline",
    }),
  ];

  const postedKeys: string[] = [];
  const fakeFetch = (async (_url: RequestInfo | URL, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body ?? "{}")) as { idempotencyKey: string };
    postedKeys.push(body.idempotencyKey);
    return new Response(
      JSON.stringify({
        ok: true,
        referenceCode: `ISL-20261201-${postedKeys.length.toString().padStart(12, "0")}`,
      }),
      { status: 201, headers: { "Content-Type": "application/json" } },
    );
  }) as typeof fetch;

  const summary = await syncQueuedInquiriesWithTransport({
    fetchImpl: fakeFetch,
    loadRecords: async () => store,
    saveRecord: async (rec) => {
      store = [rec, ...store.filter((r) => r.idempotencyKey !== rec.idempotencyKey)];
    },
  });

  assert.equal(summary.synced, 2);
  assert.equal(postedKeys.length, 2);
  assert.ok(store.every((r) => r.state === "submitted" && r.referenceCode !== null));
});

test("5. Duplicate concurrent sync calls share in-flight lock and submit each item once", async () => {
  let store: LocalSonadiaInquiryRecord[] = [makeRecord({ idempotencyKey: "idem-mutex-001" })];
  let fetchCalls = 0;

  const slowFetch = (async () => {
    fetchCalls += 1;
    await new Promise((r) => setTimeout(r, 20));
    return new Response(
      JSON.stringify({ ok: true, referenceCode: "ISL-20261201-AABBCCDDEEFF" }),
      { status: 201, headers: { "Content-Type": "application/json" } },
    );
  }) as typeof fetch;

  const opts = {
    fetchImpl: slowFetch,
    loadRecords: async () => store,
    saveRecord: async (rec: LocalSonadiaInquiryRecord) => {
      store = [rec, ...store.filter((r) => r.idempotencyKey !== rec.idempotencyKey)];
    },
  };

  const [a, b] = await Promise.all([
    syncQueuedInquiriesWithTransport(opts),
    syncQueuedInquiriesWithTransport(opts),
  ]);

  assert.equal(fetchCalls, 1);
  assert.equal(a.synced, 1);
  assert.equal(b.synced, 1);
});

test("6. Backoff skips premature retry, manual retry overrides backoff, and max attempts caps retries", async () => {
  const now = new Date("2026-12-01T12:00:00.000Z");
  let store: LocalSonadiaInquiryRecord[] = [
    makeRecord({
      idempotencyKey: "idem-backoff-001",
      state: "failed",
      attempts: 1,
      nextRetryAt: "2026-12-01T12:05:00.000Z",
    }),
  ];

  let calls = 0;
  const okFetch = (async () => {
    calls += 1;
    return new Response(
      JSON.stringify({ ok: true, referenceCode: "ISL-20261201-112233445566" }),
      { status: 201, headers: { "Content-Type": "application/json" } },
    );
  }) as typeof fetch;

  const autoSummary = await syncQueuedInquiriesWithTransport({
    manual: false,
    now,
    fetchImpl: okFetch,
    loadRecords: async () => store,
    saveRecord: async (rec) => {
      store = [rec, ...store.filter((r) => r.idempotencyKey !== rec.idempotencyKey)];
    },
  });
  assert.equal(calls, 0);
  assert.equal(autoSummary.skippedBackoff, 1);

  const manualSummary = await syncQueuedInquiriesWithTransport({
    manual: true,
    now,
    fetchImpl: okFetch,
    loadRecords: async () => store,
    saveRecord: async (rec) => {
      store = [rec, ...store.filter((r) => r.idempotencyKey !== rec.idempotencyKey)];
    },
  });
  assert.equal(calls, 1);
  assert.equal(manualSummary.synced, 1);

  // Bounded retry cap test
  let capStore: LocalSonadiaInquiryRecord[] = [
    makeRecord({
      idempotencyKey: "idem-cap-001",
      state: "failed",
      attempts: MAX_SYNC_ATTEMPTS - 1,
      nextRetryAt: null,
    }),
  ];
  const failFetch = (async () => {
    return new Response(JSON.stringify({ ok: false, message: "Server busy" }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }) as typeof fetch;

  const capSummary = await syncQueuedInquiriesWithTransport({
    manual: false,
    now,
    fetchImpl: failFetch,
    loadRecords: async () => capStore,
    saveRecord: async (rec) => {
      capStore = [rec, ...capStore.filter((r) => r.idempotencyKey !== rec.idempotencyKey)];
    },
  });
  assert.equal(capSummary.needsAttention, 1);
  assert.equal(capStore[0].state, "needs_attention");
});

test("7. HTTP outcome classifier separates permanent (400/403/409/422) from retryable (429/503)", () => {
  assert.equal(classifyInquirySyncHttpOutcome(400, {}).retryable, false);
  assert.equal(classifyInquirySyncHttpOutcome(403, {}).retryable, false);
  assert.equal(classifyInquirySyncHttpOutcome(409, {}).retryable, false);
  assert.equal(classifyInquirySyncHttpOutcome(422, {}).retryable, false);
  assert.equal(classifyInquirySyncHttpOutcome(429, {}).retryable, true);
  assert.equal(classifyInquirySyncHttpOutcome(503, {}).retryable, true);
});

test("8. Service worker v8 precaches Vespera routes/images and bypasses /api/ caching", () => {
  const sw = fs.readFileSync(path.join(process.cwd(), "public/sw.js"), "utf8");
  assert.match(sw, /islevia-shell-v8/);
  assert.match(sw, /islevia-runtime-v8/);
  assert.match(sw, /\/islands\/niltir/);
  assert.match(sw, /\/images\/hero\/vespera-hero\.webp/);
  assert.match(sw, /url\.pathname\.startsWith\("\/api\/"\)/);
});
