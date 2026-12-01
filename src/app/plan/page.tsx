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
import { VesperaPlanWizard } from "@/components/vespera/VesperaPlanWizard";

export const metadata: Metadata = {
  title: "Plan Your Journey — Vespera Archipelago | Islevia",
  description:
    "Plan a simulated trip across Niltir, Mossreach, Tideglass, or Rainhaven with offline-capable inquiry queuing.",
};

async function PlanPageContent({
  searchParams,
}: {
  searchParams: Promise<{
    island?: string;
    site?: string;
    route?: string;
    provider?: string;
  }>;
}) {
  const [
    { island, site, route, provider },
    { islands, sites, routes },
    { providers, services },
    views,
  ] = await Promise.all([
    searchParams,
    fetchVesperaCatalog(),
    fetchVesperaProviders(),
    fetchVesperaViews(),
  ]);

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
          <li className="font-medium text-foreground">Plan Journey</li>
        </ol>
      </nav>

      <header className="mt-4 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-forest">
          Password-Free Trip Planner · Vespera Archipelago
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Plan your Vespera journey
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-foreground/75 sm:text-base">
          Select an island, landing site, fictional route, and optional demo
          operator. Offline inquiries are saved locally until connectivity
          returns.
        </p>
      </header>

      <div className="mt-8">
        <VesperaPlanWizard
          islands={islands}
          sites={sites}
          views={views}
          routes={routes}
          providers={providers}
          services={services}
          initialIslandSlug={island}
          initialSiteId={site}
          initialRouteSlug={route}
          initialProviderId={provider}
        />
      </div>
    </div>
  );
}

export default function PlanPage({
  searchParams,
}: {
  searchParams: Promise<{
    island?: string;
    site?: string;
    route?: string;
    provider?: string;
  }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-foreground/70 sm:px-6 lg:px-8">
              Loading Vespera trip planner...
            </div>
          }
        >
          <PlanPageContent searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
