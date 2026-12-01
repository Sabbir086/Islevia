import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { fetchSonadiaCatalog, fetchVerifiedProviders } from "@/lib/supabase";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ProvidersDirectoryClient } from "@/components/sonadia/ProvidersDirectoryClient";
import { CatalogCacheSync } from "@/components/sonadia/CatalogCacheSync";

export const metadata: Metadata = {
  title: "Local Boat Operators & Providers — Sonadia Island | Islevia",
  description:
    "Browse verified local boat operators, tour guides, and tourism service providers for Sonadia Island, Bangladesh.",
};

async function ProvidersDirectoryContent() {
  const [{ destination, sites }, { providers, services, source }] =
    await Promise.all([fetchSonadiaCatalog(), fetchVerifiedProviders()]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <CatalogCacheSync
        destination={destination}
        sites={sites}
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
          <li className="font-medium text-foreground">Local Providers</li>
        </ol>
      </nav>

      <header className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-forest">
            Community Directory
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Local Boat Operators &amp; Providers
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-foreground/75 sm:text-base">
            Connect directly with verified local providers serving Sonadia
            Island, or send a password-free quote request through the Trip
            Planner.
          </p>
        </div>

        <span className="self-start rounded-full border border-border-subtle bg-surface-soft px-3 py-1 text-xs text-foreground/75">
          Source: {source === "supabase" ? "Live Supabase" : "Draft fallback"}
        </span>
      </header>

      <div className="mt-8">
        <ProvidersDirectoryClient
          sites={sites}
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
              Loading verified local providers...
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
