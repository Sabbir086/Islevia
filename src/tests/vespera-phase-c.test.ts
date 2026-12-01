import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  fetchVesperaCatalog,
  fetchVesperaIslandBySlug,
  fetchVesperaRoutes,
  VESPERA_ISLAND_SLUGS,
} from "../lib/supabase/index";

test("1. Homepage and navigation expose Vespera routes and exclude Sonadia from active nav", () => {
  const header = fs.readFileSync(
    path.join(process.cwd(), "src/components/layout/SiteHeader.tsx"),
    "utf8",
  );
  const footer = fs.readFileSync(
    path.join(process.cwd(), "src/components/layout/SiteFooter.tsx"),
    "utf8",
  );
  const home = fs.readFileSync(
    path.join(process.cwd(), "src/app/page.tsx"),
    "utf8",
  );

  assert.match(header, /href: "\/islands"/);
  assert.match(header, /href: "\/routes"/);
  assert.match(header, /href: "\/conditions"/);
  assert.match(header, /href: "\/providers"/);
  assert.match(header, /href: "\/requests"/);
  assert.doesNotMatch(header, /href:\s*"\/sonadia/i);

  assert.match(footer, /Vespera Archipelago/);
  assert.doesNotMatch(footer, /Sonadia/i);

  assert.match(home, /fetchVesperaCatalog/);
  assert.match(home, /VesperaHero/);
  assert.match(home, /VesperaIslandCard/);
  assert.match(home, /Simulated Demo Data/);
});

test("2. Vespera hero and island cards use Vespera assets and never Sonadia imagery", () => {
  const hero = fs.readFileSync(
    path.join(process.cwd(), "src/components/vespera/VesperaHero.tsx"),
    "utf8",
  );
  const card = fs.readFileSync(
    path.join(process.cwd(), "src/components/vespera/VesperaIslandCard.tsx"),
    "utf8",
  );

  assert.match(hero, /\/images\/hero\/vespera-hero\.webp/);
  assert.match(hero, /Beyond the Shore/);
  assert.doesNotMatch(hero, /sonadia/i);

  assert.match(card, /Fictional Demo/);
  assert.doesNotMatch(card, /sonadia/i);
});

test("3. Legacy Sonadia routes redirect to /islands without exposing Sonadia product UI", () => {
  const legacyRoot = fs.readFileSync(
    path.join(process.cwd(), "src/app/sonadia/page.tsx"),
    "utf8",
  );
  const legacyDir = fs.readFileSync(
    path.join(process.cwd(), "src/app/sonadia/[direction]/page.tsx"),
    "utf8",
  );

  assert.match(legacyRoot, /redirect\("\/islands"\)/);
  assert.match(legacyDir, /redirect\("\/islands"\)/);
});

test("4. All 4 island detail pages and /routes resolve from Vespera repository", async () => {
  const catalog = await fetchVesperaCatalog();
  assert.equal(catalog.islands.length, 4);
  assert.ok(catalog.islands.every((i) => i.slug !== "sonadia"));

  for (const slug of VESPERA_ISLAND_SLUGS) {
    const detail = await fetchVesperaIslandBySlug(slug);
    assert.ok(detail.island, `Expected island for ${slug}`);
    assert.equal(detail.island?.slug, slug);
    assert.ok(detail.sites.length >= 1, `Expected sites for ${slug}`);
  }

  const routesRes = await fetchVesperaRoutes();
  assert.equal(routesRes.routes.length, 4);
});
