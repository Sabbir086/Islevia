import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  fetchVesperaCatalog,
  fetchVesperaProviders,
  fetchVesperaViews,
} from "@/lib/supabase";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CatalogCacheSync } from "@/components/sonadia/CatalogCacheSync";

export const metadata: Metadata = {
  title: "Fictional Island Routes — Vespera Archipelago | Islevia",
  description:
    "Explore simulated boat crossing routes across Niltir, Mossreach, Tideglass, and Rainhaven in the fictional Vespera Archipelago.",
};

async function RoutesPageContent() {
  const [{ islands, sites, routes, source }, { providers, services }, views] =
    await Promise.all([
      fetchVesperaCatalog(),
      fetchVesperaProviders(),
      fetchVesperaViews(),
    ]);

  const islandById = new Map(islands.map((i) => [i.id, i]));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <CatalogCacheSync
        islands={islands}
        sites={sites}
        views={views}
        routes={routes}
        providers={providers}
        services={services}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-foreground/70">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="hover:text-forest hover:underline">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-foreground">Routes</li>
        </ol>
      </nav>

      <header className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-forest">
            Vespera Crossing Network · Simulated Demo
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Fictional island boat routes
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-foreground/75 sm:text-base">
            All crossing durations, stop chains, and operator links are
            illustrative demo estimates for the fictional Vespera Archipelago —
            not live maritime schedules or navigation directions.
          </p>
        </div>

        <span className="self-start rounded-full border border-border-subtle bg-surface-soft px-3 py-1 text-xs font-medium text-forest">
          {source === "supabase" ? "Live Supabase Catalog" : "Local Seed Fallback"}
        </span>
      </header>

      <div className="mt-8 space-y-6">
        {routes.map((route, index) => {
          const destIsland = islandById.get(route.destination_id);
          const primarySite = sites.find(
            (s) => s.destination_id === route.destination_id,
          );
          const matchingProviders = providers.filter((p) =>
            (p.route_slugs ?? []).includes(route.slug),
          );

          return (
            <article
              key={route.id}
              className="rounded-3xl border border-border-subtle bg-background p-6 shadow-xs sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-forest px-3 py-1 text-xs font-semibold text-white">
                    Route {index + 1}
                  </span>
                  <span className="rounded-full border border-border-subtle bg-surface-soft px-3 py-1 text-xs font-semibold text-forest">
                    ~{route.duration_minutes} min (Simulated estimate)
                  </span>
                  <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                    Fictional Demo
                  </span>
                </div>

                {destIsland && (
                  <Link
                    href={`/islands/${destIsland.slug}`}
                    className="text-xs font-semibold text-forest hover:underline"
                  >
                    Inspect {destIsland.name} →
                  </Link>
                )}
              </div>

              <h2 className="mt-4 text-xl font-bold text-foreground sm:text-2xl">
                {route.name}
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-foreground/80">
                {route.route_note}
              </p>

              {/* Visual Stop Chain */}
              <div
                aria-label={`Route stops for ${route.name}`}
                className="mt-5 rounded-2xl border border-border-subtle bg-surface-soft/70 p-4"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-forest">
                  Crossing Sequence ({route.origin_label} →{" "}
                  {destIsland?.name ?? "Vespera"})
                </p>
                <ol className="mt-3 flex flex-wrap items-center gap-2">
                  {route.stop_names.map((stop, stopIdx) => {
                    const isFirst = stopIdx === 0;
                    const isLast = stopIdx === route.stop_names.length - 1;
                    return (
                      <li
                        key={`${route.id}-stop-${stop}`}
                        className="flex items-center gap-2"
                      >
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                            isFirst
                              ? "border border-forest/30 bg-background text-forest"
                              : isLast
                                ? "bg-forest text-white"
                                : "border border-border-subtle bg-background text-foreground"
                          }`}
                        >
                          <span className="text-[10px] opacity-75">
                            {isFirst ? "ORIGIN" : isLast ? "DEST" : "STOP"}
                          </span>
                          <span>{stop}</span>
                        </span>
                        {!isLast && (
                          <span
                            aria-hidden="true"
                            className="font-mono text-xs text-forest"
                          >
                            ──▶
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="mt-5 flex flex-col gap-4 border-t border-border-subtle pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xs text-foreground/75">
                  <span className="font-semibold text-foreground">
                    Simulated Operators:{" "}
                  </span>
                  {matchingProviders.length > 0
                    ? matchingProviders.map((p) => p.business_name).join(", ")
                    : "See full simulated directory"}
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/conditions"
                    className="rounded-full border border-border-subtle bg-surface-soft px-4 py-2 text-xs font-semibold text-forest hover:border-forest/40"
                  >
                    Check Conditions
                  </Link>
                  <Link
                    href={
                      destIsland
                        ? `/plan?island=${destIsland.slug}&route=${route.slug}`
                        : primarySite
                          ? `/plan?site=${primarySite.id}&route=${route.slug}`
                          : "/plan"
                    }
                    className="rounded-full bg-forest px-5 py-2 text-xs font-semibold text-white hover:bg-forest/90"
                  >
                    Plan with this Route →
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default function RoutesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-foreground/70 sm:px-6 lg:px-8">
              Loading Vespera routes...
            </div>
          }
        >
          <RoutesPageContent />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
