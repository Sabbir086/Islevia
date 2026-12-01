import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  applyIslandChange,
  resolveInitialPlanSelection,
} from "../components/vespera/plan-helpers";
import {
  buildIslandConditionReading,
  CONDITION_PROFILES,
  ISLANDS,
} from "../data/index";
import { evaluateAdvisory } from "../domain/advisory/index";
import {
  fetchVesperaCatalog,
  fetchVesperaProviders,
} from "../lib/supabase/index";

const NOW = new Date("2026-12-01T10:00:00.000Z");

test("1. Conditions evaluate all 4 Vespera profiles into Favourable, Caution, Unfavourable, and Cannot assess", () => {
  const calm = evaluateAdvisory(
    buildIslandConditionReading("calm", "island-niltir", NOW),
    { now: NOW },
  );
  const monsoon = evaluateAdvisory(
    buildIslandConditionReading("monsoon", "island-niltir", NOW),
    { now: NOW },
  );
  const storm = evaluateAdvisory(
    buildIslandConditionReading("storm", "island-rainhaven", NOW),
    { now: NOW },
  );
  const stale = evaluateAdvisory(
    buildIslandConditionReading("stale-incomplete", "island-mossreach", NOW),
    { now: NOW },
  );

  assert.equal(CONDITION_PROFILES.length, 4);
  assert.equal(ISLANDS.length, 4);
  assert.equal(calm.statusLabel, "Favourable");
  assert.equal(monsoon.statusLabel, "Caution");
  assert.equal(storm.statusLabel, "Unfavourable");
  assert.equal(stale.statusLabel, "Cannot assess");

  const conditionsUi = fs.readFileSync(
    path.join(process.cwd(), "src/components/vespera/VesperaConditionsClient.tsx"),
    "utf8",
  );
  assert.match(
    conditionsUi,
    /Environmental conditions shown here are simulated demonstration data,\s+not live weather forecasts or official safety guidance\./,
  );
});

test("2. Providers directory displays only simulated providers without fake contact info", async () => {
  const { providers, services } = await fetchVesperaProviders();
  assert.equal(providers.length, 3);
  assert.ok(providers.every((p) => p.is_simulated === true));
  assert.ok(providers.every((p) => p.phone === null && p.whatsapp === null));
  assert.ok(services.length >= 3);

  const providersUi = fs.readFileSync(
    path.join(process.cwd(), "src/components/vespera/VesperaProvidersClient.tsx"),
    "utf8",
  );
  assert.match(providersUi, /Simulated Demo Operator/);
  assert.doesNotMatch(providersUi, /tel:|wa\.me/i);
});

test("3. Planner deep-link preselection and dependent island change reset invalid selections", async () => {
  const [{ islands, sites, routes }, { providers }] = await Promise.all([
    fetchVesperaCatalog(),
    fetchVesperaProviders(),
  ]);

  const tideglass = islands.find((i) => i.slug === "tideglass")!;
  const rainhaven = islands.find((i) => i.slug === "rainhaven")!;
  const tideglassRoute = routes.find((r) => r.destination_id === tideglass.id)!;

  const initial = resolveInitialPlanSelection({
    islands,
    sites,
    routes,
    providers,
    initialRouteSlug: tideglassRoute.slug,
  });

  assert.equal(initial.islandId, tideglass.id);
  assert.equal(initial.routeId, tideglassRoute.id);
  assert.ok(
    sites.some((s) => s.id === initial.siteId && s.destination_id === tideglass.id),
  );

  // Switch island to Rainhaven; incompatible Tideglass skiff provider should reset
  const tideglassOnlyProvider = providers.find((p) =>
    p.business_name.includes("Tideglass Lagoon"),
  )!;

  const afterChange = applyIslandChange({
    newIslandId: rainhaven.id,
    sites,
    routes,
    providers,
    currentProviderId: tideglassOnlyProvider.id,
  });

  assert.equal(afterChange.islandId, rainhaven.id);
  assert.ok(
    sites.some(
      (s) => s.id === afterChange.siteId && s.destination_id === rainhaven.id,
    ),
  );
  assert.ok(
    routes.some(
      (r) => r.id === afterChange.routeId && r.destination_id === rainhaven.id,
    ),
  );
  assert.equal(afterChange.providerId, "");
});

test("4. Planner and Requests preserve server-only reference codes, offline queue, and Sonadia RPC compatibility", () => {
  const wizard = fs.readFileSync(
    path.join(process.cwd(), "src/components/vespera/VesperaPlanWizard.tsx"),
    "utf8",
  );
  const lookup = fs.readFileSync(
    path.join(process.cwd(), "src/components/sonadia/InquiryLookupClient.tsx"),
    "utf8",
  );
  const requestsPage = fs.readFileSync(
    path.join(process.cwd(), "src/app/requests/page.tsx"),
    "utf8",
  );

  // Planner only shows referenceCode when state === "submitted"
  assert.match(wizard, /resultRecord\.state === "submitted" && resultRecord\.referenceCode/);
  assert.match(wizard, /isSubmitting/);
  assert.match(wizard, /queued_offline/);

  // Requests uses Vespera catalog and keeps historical fallback label without exposing Sonadia
  assert.match(requestsPage, /fetchVesperaCatalog/);
  assert.match(lookup, /Archived \/ Historical Site/);
  assert.match(lookup, /retryLocalInquiry/);
  assert.doesNotMatch(lookup, /from\("trip_inquiries"\)/);
});
