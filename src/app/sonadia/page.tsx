import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { fetchSonadiaCatalog } from "@/lib/supabase";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import {
  SonadiaSiteCard,
  VerificationBadge,
} from "@/components/sonadia/SonadiaSiteCard";
import { CatalogCacheSync } from "@/components/sonadia/CatalogCacheSync";

export const metadata: Metadata = {
  title: "Sonadia Island — Directional Sites | Islevia",
  description:
    "Explore Sonadia Island, Bangladesh by directional site: North Side, South Side, East Side, and West Side.",
};

async function SonadiaOverviewContent() {
  const { destination, sites, source } = await fetchSonadiaCatalog();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <CatalogCacheSync destination={destination} sites={sites} />
      <nav aria-label="Breadcrumb" className="text-xs text-foreground/70">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="hover:text-forest hover:underline">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-foreground">{destination.name}</li>
        </ol>
      </nav>

      <header className="mt-4 rounded-3xl border border-border-subtle bg-surface-soft/75 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-full bg-background px-3 py-1 text-xs font-semibold text-forest">
            {destination.country}
          </span>
          <VerificationBadge isVerified={destination.is_verified} />
          <span className="rounded-full border border-border-subtle bg-background px-2.5 py-0.5 text-[11px] text-foreground/70">
            Source: {source === "supabase" ? "Live Supabase" : "Draft fallback"}
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {destination.name}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-foreground/80 sm:text-base">
          {destination.description}
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {sites.map((site) => (
            <Link
              key={site.id}
              href={`/sonadia/${site.direction}`}
              className="rounded-xl border border-forest/30 bg-background px-3.5 py-2 text-xs font-semibold text-forest transition-colors hover:bg-forest hover:text-background"
            >
              {site.name} →
            </Link>
          ))}
        </div>
      </header>

      <section aria-labelledby="all-sites-heading" className="mt-10">
        <h2
          id="all-sites-heading"
          className="text-2xl font-semibold tracking-tight text-foreground"
        >
          Directional Sites ({sites.length})
        </h2>
        <p className="mt-1.5 text-sm text-foreground/75">
          Open any side to inspect its verified views, access notes, and local
          providers.
        </p>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {sites.map((site) => (
            <SonadiaSiteCard key={site.id} site={site} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default function SonadiaPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-foreground/70 sm:px-6 lg:px-8">
              Loading Sonadia Island sites...
            </div>
          }
        >
          <SonadiaOverviewContent />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
