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
import { InquiryLookupClient } from "@/components/sonadia/InquiryLookupClient";

export const metadata: Metadata = {
  title: "My Requests — Inquiry Status & Offline Queue | Islevia",
  description:
    "Track your Vespera Archipelago trip inquiry by reference code or manage locally queued offline inquiries.",
};

async function RequestsPageContent({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const [{ ref }, { islands, sites, routes }, { providers, services }, views] =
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
          <li className="font-medium text-foreground">My Requests</li>
        </ol>
      </nav>

      <header className="mt-4 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-forest">
          Inquiry Management &amp; Sync
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Track your Vespera inquiries
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-foreground/75 sm:text-base">
          Check server status using your reference code, or retry locally
          queued offline inquiries saved in this browser.
        </p>
      </header>

      <div className="mt-8">
        <InquiryLookupClient sites={sites} initialRef={ref ?? ""} />
      </div>
    </div>
  );
}

export default function RequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-foreground/70 sm:px-6 lg:px-8">
              Loading inquiry tracker...
            </div>
          }
        >
          <RequestsPageContent searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
