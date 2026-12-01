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
import { VesperaProvidersClient } from "@/components/vespera/VesperaProvidersClient";

export const metadata: Metadata = {
  title: "Simulated Boat Operators & Providers — Vespera Archipelago | Islevia",
  description:
    "Explore simulated local boat operators and demo services across Niltir, Mossreach, Tideglass, and Rainhaven.",
};

async function ProvidersDirectoryContent() {
  const [{ islands, sites, routes, source }, { providers, services }, views] =
    await Promise.all([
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
          <li className="font-medium text-foreground">Providers</li>
        </ol>
      </nav>

      <header className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-forest">
            Simulated Operator Directory
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Vespera Demo Boat Operators
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-foreground/75 sm:text-base">
            Browse simulated local operators serving Vespera&apos;s inner sound,
            estuary, lagoon, and outer-ridge routes, then preselect an operator
            in the Trip Planner.
          </p>
        </div>

        <span className="self-start rounded-full border border-border-subtle bg-surface-soft px-3 py-1 text-xs font-medium text-forest">
          {source === "supabase" ? "Live Supabase Catalog" : "Local Seed Fallback"}
        </span>
      </header>

      <div className="mt-8">
        <VesperaProvidersClient
          islands={islands}
          sites={sites}
          routes={routes}
          providers={providers}
          services={services}
        />
      </div>
    </div>
  );
}

export default function ProvidersPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-foreground/70 sm:px-6 lg:px-8">
              Loading simulated Vespera operators...
            </div>
          }
        >
          <ProvidersDirectoryContent />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
