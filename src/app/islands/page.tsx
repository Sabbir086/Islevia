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
import { IslandsDirectoryClient } from "@/components/vespera/IslandsDirectoryClient";

export const metadata: Metadata = {
  title: "Islands of Vespera — Niltir, Mossreach, Tideglass & Rainhaven | Islevia",
  description:
    "Explore all four fictional islands of the Vespera Archipelago: Niltir, Mossreach, Tideglass, and Rainhaven.",
};

async function IslandsPageContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ q }, { islands, sites, routes, source }, { providers, services }, views] =
    await Promise.all([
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
          <li className="font-medium text-foreground">Islands</li>
        </ol>
      </nav>

      <header className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-forest">
            Vespera Archipelago · Fictional Ecosystem
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Explore the four islands of Vespera
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-foreground/75 sm:text-base">
            From sheltered casuarina dunes in Niltir to outer-ridge monsoon
            cascades in Rainhaven. All destinations, routes, and conditions are
            simulated demo data.
          </p>
        </div>

        <span className="self-start rounded-full border border-border-subtle bg-surface-soft px-3 py-1 text-xs font-medium text-forest">
          {source === "supabase" ? "Live Supabase Catalog" : "Local Seed Fallback"}
        </span>
      </header>

      <div className="mt-8">
        <IslandsDirectoryClient
          islands={islands}
          sites={sites}
          routes={routes}
          initialQuery={q ?? ""}
        />
      </div>
    </div>
  );
}

export default function IslandsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-foreground/70 sm:px-6 lg:px-8">
              Loading Vespera islands...
            </div>
          }
        >
          <IslandsPageContent searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
