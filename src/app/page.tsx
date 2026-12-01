import { Suspense } from "react";
import Link from "next/link";
import { fetchSonadiaCatalog } from "@/lib/supabase";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SonadiaHero } from "@/components/sonadia/SonadiaHero";
import {
  SonadiaSiteCard,
  VerificationBadge,
} from "@/components/sonadia/SonadiaSiteCard";

async function SonadiaLandingContent() {
  const { destination, sites, source } = await fetchSonadiaCatalog();

  return (
    <>
      <SonadiaHero sites={sites} />

      {/* Explore Sonadia — Directional Sites Preview */}
      <section
        id="sites"
        aria-labelledby="sites-heading"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-forest">
                Explore Sonadia
              </p>
              <VerificationBadge isVerified={destination.is_verified} />
            </div>
            <h2
              id="sites-heading"
              className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
            >
              Four directional sides of Sonadia Island
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-foreground/75 sm:text-base">
              {destination.summary}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-foreground/65">
              {source === "supabase" ? "Live Supabase" : "Draft fallback"}
            </span>
            <Link
              href="/sonadia"
              className="text-sm font-semibold text-forest hover:underline"
            >
              View All →
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {sites.map((site) => (
            <SonadiaSiteCard key={site.id} site={site} />
          ))}
        </div>
      </section>

      {/* Informational Pillars */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-border-subtle bg-surface-soft/75 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-forest">
              1. Island Discovery
            </p>
            <h3 className="mt-2 text-lg font-semibold text-foreground">
              Data-driven views &amp; attractions
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-foreground/80">
              Each directional site displays only verified Beach View, Forest
              View, Hill View, or other attraction records—never guessed or
              duplicated content.
            </p>
            <Link
              href="/sonadia"
              className="mt-4 inline-flex text-sm font-semibold text-forest hover:underline"
            >
              Open Sonadia overview →
            </Link>
          </div>

          <div
            id="advisory-info"
            className="scroll-mt-20 rounded-2xl border border-border-subtle bg-surface-soft/75 p-6"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-forest">
              2. Weather &amp; Travel Awareness
            </p>
            <h3 className="mt-2 text-lg font-semibold text-foreground">
              Transparent four-state advisories
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-foreground/80">
              Islevia uses a deterministic rule engine (Favourable, Caution,
              Unfavourable, Cannot assess). Missing or stale data always
              produces Cannot assess rather than guessing.
            </p>
            <Link
              href="/conditions"
              className="mt-4 inline-flex text-sm font-semibold text-forest hover:underline"
            >
              Inspect Sonadia conditions →
            </Link>
          </div>

          <div
            id="providers-info"
            className="scroll-mt-20 rounded-2xl border border-border-subtle bg-surface-soft/75 p-6"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-forest">
              3. Local Community &amp; Providers
            </p>
            <h3 className="mt-2 text-lg font-semibold text-foreground">
              Connect with local boat operators
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-foreground/80">
              Browse verified local boat operators, guides, and service
              providers, or submit a password-free quote request saved even
              while offline.
            </p>
            <Link
              href="/providers"
              className="mt-4 inline-flex text-sm font-semibold text-forest hover:underline"
            >
              Browse local providers →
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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-forest focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-background"
      >
        Skip to main content
      </a>
      <SiteHeader overHero />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-4 py-24 text-sm text-foreground/70 sm:px-6 lg:px-8">
              Loading Sonadia Island...
            </div>
          }
        >
          <SonadiaLandingContent />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
