import { Suspense } from "react";
import Link from "next/link";
import { buildIslandConditionReading } from "@/data";
import { evaluateAdvisory } from "@/domain/advisory";
import {
  fetchVesperaCatalog,
  fetchVesperaProviders,
  fetchVesperaViews,
} from "@/lib/supabase";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CatalogCacheSync } from "@/components/sonadia/CatalogCacheSync";
import { VesperaHero } from "@/components/vespera/VesperaHero";
import { VesperaIslandCard } from "@/components/vespera/VesperaIslandCard";

const PREVIEW_NOW = new Date("2026-12-01T10:00:00.000Z");

const INTELLIGENCE_PILLARS = [
  {
    eyebrow: "01 · Weather-Aware Advisory",
    title: "Deterministic 4-state marine awareness",
    body: "Evaluates wind, gusts, rainfall, wave height, and observation freshness into Favourable, Caution, Unfavourable, or Cannot assess — never guessing when data is stale.",
    href: "/conditions",
    cta: "Inspect Conditions →",
  },
  {
    eyebrow: "02 · Route Intelligence",
    title: "Inner-sound & outer-ridge crossings",
    body: "Maps fictional crossings from Vespera Mainland Landing across Niltir, Mossreach, Tideglass, and Rainhaven with stop chains and simulated duration estimates.",
    href: "/routes",
    cta: "Explore Routes →",
  },
  {
    eyebrow: "03 · Offline-First Access",
    title: "Resilient IndexedDB + PWA caching",
    body: "Published archipelago catalogs remain browsable offline with timestamps, while trip inquiries queue safely with idempotency keys until connectivity returns.",
    href: "/requests",
    cta: "View Sync & Requests →",
  },
  {
    eyebrow: "04 · Responsible Exploration",
    title: "Low-impact coastal stewardship",
    body: "Highlights fragile mangrove estuaries, heron roosts, seagrass meadows, and storm-exposed ridges so visitors plan around ecosystem sensitivity.",
    href: "/islands",
    cta: "Browse Islands →",
  },
] as const;

async function VesperaLandingContent() {
  const [{ islands, sites, routes, source }, { providers, services }, views] =
    await Promise.all([
      fetchVesperaCatalog(),
      fetchVesperaProviders(),
      fetchVesperaViews(),
    ]);

  const calmNiltir = evaluateAdvisory(
    buildIslandConditionReading("calm", "island-niltir", PREVIEW_NOW),
    { now: PREVIEW_NOW },
  );
  const monsoonRainhaven = evaluateAdvisory(
    buildIslandConditionReading("monsoon", "island-rainhaven", PREVIEW_NOW),
    { now: PREVIEW_NOW },
  );

  const islandNameById = new Map(islands.map((i) => [i.id, i.name]));

  return (
    <>
      <CatalogCacheSync
        islands={islands}
        sites={sites}
        views={views}
        routes={routes}
        providers={providers}
        services={services}
      />

      <div className="relative">
        <SiteHeader overHero />
        <VesperaHero islands={islands} />
      </div>

      {/* A. Island Discovery Section */}
      <section
        id="islands"
        aria-labelledby="islands-heading"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-forest">
              Explore Vespera Archipelago
            </p>
            <h2
              id="islands-heading"
              className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              Four fictional islands, four distinct ecosystems
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-foreground/75 sm:text-base">
              All Vespera islands, terrain highlights, routes, and operators are
              simulated fictional demo data designed for weather-aware coastal
              discovery.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full border border-border-subtle bg-surface-soft px-3 py-1 text-xs font-medium text-forest">
              {source === "supabase" ? "Live Supabase Catalog" : "Local Seed Fallback"}
            </span>
            <Link
              href="/islands"
              className="text-sm font-semibold text-forest hover:underline"
            >
              All Islands →
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {islands.map((island) => {
            const islandRoute = routes.find(
              (r) => r.destination_id === island.id,
            );
            const islandSites = sites.filter(
              (s) => s.destination_id === island.id,
            );
            return (
              <VesperaIslandCard
                key={island.id}
                island={island}
                routeDurationMinutes={islandRoute?.duration_minutes}
                siteCount={islandSites.length}
              />
            );
          })}
        </div>
      </section>

      {/* B. Vespera Intelligence Section */}
      <section
        aria-labelledby="intelligence-heading"
        className="border-y border-border-subtle bg-surface-soft/65 py-14"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-forest">
              Archipelago Intelligence
            </p>
            <h2
              id="intelligence-heading"
              className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              Built for clarity before every crossing
            </h2>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {INTELLIGENCE_PILLARS.map((pillar) => (
              <article
                key={pillar.eyebrow}
                className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-background p-5 shadow-xs"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-forest">
                    {pillar.eyebrow}
                  </p>
                  <h3 className="mt-2 text-base font-semibold text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-foreground/75">
                    {pillar.body}
                  </p>
                </div>
                <Link
                  href={pillar.href}
                  className="mt-4 inline-flex text-xs font-semibold text-forest hover:underline"
                >
                  {pillar.cta}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* C. Featured Routes */}
      <section
        aria-labelledby="routes-heading"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-forest">
              Fictional Crossing Network
            </p>
            <h2
              id="routes-heading"
              className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              Featured Vespera boat routes
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-foreground/75">
              Demo crossing estimates from Vespera Mainland Landing. Not live
              navigation schedules.
            </p>
          </div>
          <Link
            href="/routes"
            className="text-sm font-semibold text-forest hover:underline"
          >
            Explore All Routes →
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {routes.map((route) => (
            <article
              key={route.id}
              className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-background p-5 shadow-xs"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-surface-soft px-3 py-1 text-[11px] font-semibold text-forest">
                    ~{route.duration_minutes} min (Simulated)
                  </span>
                  <span className="text-xs font-medium text-foreground/65">
                    Destination: {islandNameById.get(route.destination_id) ?? "Vespera"}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-semibold text-foreground">
                  {route.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-foreground/75">
                  {route.route_note}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-foreground/80">
                  {route.stop_names.map((stop, idx) => (
                    <span key={`${route.id}-${stop}`} className="inline-flex items-center gap-1.5">
                      <span className="rounded-md bg-surface-soft px-2 py-0.5 font-medium text-forest">
                        {stop}
                      </span>
                      {idx < route.stop_names.length - 1 && (
                        <span aria-hidden="true" className="text-foreground/40">
                          →
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
                <Link
                  href="/routes"
                  className="text-xs font-semibold text-forest hover:underline"
                >
                  View route details →
                </Link>
                <Link
                  href="/plan"
                  className="text-xs font-semibold text-teal hover:underline"
                >
                  Plan this crossing
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* D. Environmental Conditions Preview + E. Responsible Exploration */}
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-border-subtle bg-surface-soft/75 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-forest">
                Simulated Conditions Preview
              </p>
              <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                Simulated Demo Data
              </span>
            </div>
            <h2 className="mt-2 text-xl font-bold text-foreground sm:text-2xl">
              Deterministic advisory states
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-foreground/75 sm:text-sm">
              Compare how Calm and Monsoon fixtures evaluate across sheltered
              inner sounds vs. outer ridges. Not a real maritime safety
              guarantee.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald/40 bg-background p-4">
                <p className="text-xs font-semibold text-foreground">
                  Niltir · Calm Profile
                </p>
                <p className="mt-1 inline-flex rounded-full bg-surface-soft px-2.5 py-0.5 text-xs font-semibold text-forest">
                  {calmNiltir.statusLabel}
                </p>
                <p className="mt-2 text-xs text-foreground/75">
                  {calmNiltir.reasons[0]?.message}
                </p>
              </div>

              <div className="rounded-2xl border border-amber-300 bg-background p-4">
                <p className="text-xs font-semibold text-foreground">
                  Rainhaven · Monsoon Profile
                </p>
                <p className="mt-1 inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                  {monsoonRainhaven.statusLabel}
                </p>
                <p className="mt-2 text-xs text-foreground/75">
                  {monsoonRainhaven.reasons[0]?.message}
                </p>
              </div>
            </div>

            <Link
              href="/conditions"
              className="mt-5 inline-flex text-sm font-semibold text-forest hover:underline"
            >
              Open full Conditions &amp; Advisory simulator →
            </Link>
          </div>

          <div className="rounded-3xl border border-border-subtle bg-background p-6 shadow-xs sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-forest">
              Responsible Exploration
            </p>
            <h2 className="mt-2 text-xl font-bold text-foreground sm:text-2xl">
              Designed around fragile island habitats
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-foreground/75 sm:text-sm">
              Every island in Vespera carries distinct ecological sensitivities:
            </p>
            <ul className="mt-4 space-y-2.5 text-xs text-foreground/80 sm:text-sm">
              <li>
                <strong className="text-foreground">Niltir:</strong> Keep to
                marked casuarina paths to avoid disturbing migratory heron roosts.
              </li>
              <li>
                <strong className="text-foreground">Mossreach:</strong> Use
                shallow-draft skiffs and boardwalks to protect mangrove roots.
              </li>
              <li>
                <strong className="text-foreground">Tideglass:</strong> Avoid
                anchoring over intertidal seagrass meadows during low tide.
              </li>
              <li>
                <strong className="text-foreground">Rainhaven:</strong> Respect
                outer-channel monsoon advisories before attempting ridge trails.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* F. Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-forest px-6 py-10 text-white sm:flex-row sm:items-center sm:px-10">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-sand">
              Discover Beyond the Shore
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
              Ready to plan your Vespera itinerary?
            </h2>
            <p className="mt-2 text-sm text-white/85">
              Compare islands, review simulated weather advisories, or queue a
              password-free trip inquiry — online or offline.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/islands"
              className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-forest hover:bg-surface-soft"
            >
              Explore Islands
            </Link>
            <Link
              href="/plan"
              className="rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/15"
            >
              Plan Your Journey
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-foreground/70 sm:px-6 lg:px-8">
              Loading Vespera Archipelago...
            </div>
          }
        >
          <VesperaLandingContent />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
