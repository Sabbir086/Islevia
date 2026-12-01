import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  fetchVesperaCatalog,
  fetchVesperaIslandBySlug,
  fetchVesperaProviders,
  fetchVesperaRoutes,
  validateInquirySubmission,
  VESPERA_ISLAND_SLUGS,
} from "../lib/supabase/index";

function withClearedSupabaseEnv<T>(fn: () => Promise<T>): Promise<T> {
  const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const prevAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const prevPub = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  return fn().finally(() => {
    if (prevUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
    if (prevAnon !== undefined) process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevAnon;
    if (prevPub !== undefined) process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = prevPub;
  });
}

test("1. Vespera catalog fallback returns exactly 4 fictional islands and excludes Sonadia", async () => {
  await withClearedSupabaseEnv(async () => {
    const catalog = await fetchVesperaCatalog();
    assert.equal(catalog.source, "vespera_fallback");
    assert.equal(catalog.islands.length, 4);

    const slugs: string[] = catalog.islands.map((i) => i.slug);
    assert.ok(!slugs.includes("sonadia"));
    assert.deepEqual(slugs, [...VESPERA_ISLAND_SLUGS]);
    assert.ok(catalog.islands.every((i) => i.is_fictional === true));
    assert.ok(catalog.islands.every((i) => i.is_published === true));
  });
});

test("2. All 4 Vespera islands have valid sites and Sonadia slug returns null", async () => {
  await withClearedSupabaseEnv(async () => {
    const catalog = await fetchVesperaCatalog();
    const islandIds = new Set(catalog.islands.map((i) => i.id));

    for (const island of catalog.islands) {
      const islandSites = catalog.sites.filter(
        (s) => s.destination_id === island.id,
      );
      assert.ok(
        islandSites.length >= 1,
        `Expected at least 1 site for ${island.slug}`,
      );
      assert.ok(
        islandSites.every((s) => islandIds.has(s.destination_id)),
        `Site destination_id must reference a valid Vespera island`,
      );
    }

    const niltir = await fetchVesperaIslandBySlug("niltir");
    assert.equal(niltir.island?.name, "Niltir");
    assert.ok(niltir.sites.length >= 1);
    assert.ok(niltir.views.length >= 1);
    assert.ok(niltir.routes.length >= 1);

    const sonadia = await fetchVesperaIslandBySlug("sonadia");
    assert.equal(sonadia.island, null);
    assert.equal(sonadia.sites.length, 0);
  });
});

test("3. Vespera routes reference valid islands and providers are marked simulated", async () => {
  await withClearedSupabaseEnv(async () => {
    const { routes, islands } = await fetchVesperaRoutes();
    const islandIds = new Set(islands.map((i) => i.id));

    assert.equal(routes.length, 4);
    assert.ok(routes.every((r) => islandIds.has(r.destination_id)));
    assert.ok(routes.every((r) => r.is_fictional === true));

    const { providers, services } = await fetchVesperaProviders();
    assert.equal(providers.length, 3);
    assert.ok(providers.every((p) => p.is_simulated === true));
    assert.ok(providers.every((p) => p.is_published === true));
    assert.ok(services.length >= 3);
  });
});

test("4. Inquiry validation accepts Vespera site and simulated provider UUIDs", async () => {
  await withClearedSupabaseEnv(async () => {
    const catalog = await fetchVesperaCatalog();
    const { providers } = await fetchVesperaProviders();

    const res = validateInquirySubmission(
      {
        idempotencyKey: "idem-vespera-niltir-001",
        siteId: catalog.sites[0].id,
        providerId: providers[0].id,
        travelDate: "2026-12-15",
        visitorCount: 3,
        tripType: "day",
        requestedServices: ["boat_crossing"],
        needsBoat: true,
        needsCamping: false,
        needsAccommodation: false,
        visitorName: "Tariq Hasan",
        visitorPhone: "+8801700000001",
        preferredContact: "whatsapp",
      },
      { minDate: "2026-12-01", now: new Date("2026-12-01T10:00:00.000Z") },
    );

    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.data.site_id, catalog.sites[0].id);
      assert.equal(res.data.provider_id, providers[0].id);
      assert.equal(res.data.status, "submitted");
    }
  });
});

test("5. Migrations 0004 and 0005 preserve RLS and non-destructive backward compatibility", () => {
  const m0004 = fs.readFileSync(
    path.join(process.cwd(), "supabase/migrations/0004_vespera_archipelago_extensions.sql"),
    "utf8",
  );
  const m0005 = fs.readFileSync(
    path.join(process.cwd(), "supabase/migrations/0005_seed_vespera_archipelago.sql"),
    "utf8",
  );

  assert.match(m0004, /ENABLE ROW LEVEL SECURITY/i);
  assert.match(m0004, /USING \(is_published = true\)/i);
  assert.match(m0004, /GRANT SELECT ON public\.island_routes TO anon, authenticated/i);
  assert.doesNotMatch(m0004, /DROP TABLE|TRUNCATE|DELETE FROM public\.trip_inquiries/i);

  assert.match(m0005, /UPDATE public\.destinations\s+SET is_published = false\s+WHERE slug = 'sonadia'/i);
  assert.doesNotMatch(m0005, /DROP TABLE|TRUNCATE|DELETE FROM/i);
});
