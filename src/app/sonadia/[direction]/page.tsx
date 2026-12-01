import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  fetchSiteDetailByDirection,
  type SiteDirection,
} from "@/lib/supabase";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SafeImage } from "@/components/ui/SafeImage";
import {
  DIRECTION_SITE_IMAGES,
  VerificationBadge,
} from "@/components/sonadia/SonadiaSiteCard";

const VALID_DIRECTIONS: readonly SiteDirection[] = [
  "north",
  "south",
  "east",
  "west",
];

function isSiteDirection(value: string): value is SiteDirection {
  return (VALID_DIRECTIONS as readonly string[]).includes(value);
}

export function generateStaticParams() {
  return VALID_DIRECTIONS.map((direction) => ({ direction }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ direction: string }>;
}): Promise<Metadata> {
  const { direction } = await params;
  if (!isSiteDirection(direction)) {
    return { title: "Site Not Found | Islevia" };
  }
  const label = `${direction.charAt(0).toUpperCase()}${direction.slice(1)} Side`;
  return {
    title: `${label} — Sonadia Island | Islevia`,
    description: `Explore the ${label} of Sonadia Island, Bangladesh: views, access details, and verified local providers.`,
  };
}

async function SiteDetailContent({
  params,
}: {
  params: Promise<{ direction: string }>;
}) {
  const { direction } = await params;
  if (!isSiteDirection(direction)) {
    notFound();
  }

  const { site, views, providers, source } =
    await fetchSiteDetailByDirection(direction);

  if (!site) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="text-xs text-foreground/70">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="hover:text-forest hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href="/sonadia"
                className="hover:text-forest hover:underline"
              >
                Sonadia Island
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-foreground">{site.name}</li>
          </ol>
        </nav>

        <nav aria-label="Switch island direction" className="flex flex-wrap gap-1.5">
          {VALID_DIRECTIONS.map((dir) => {
            const active = dir === direction;
            return (
              <Link
                key={dir}
                href={`/sonadia/${dir}`}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                  active
                    ? "bg-forest text-background"
                    : "border border-border-subtle bg-surface-soft text-foreground hover:border-forest hover:text-forest"
                }`}
              >
                {dir}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Site Header Card */}
      <section className="mt-6 overflow-hidden rounded-3xl border border-border-subtle bg-background shadow-xs">
        <div className="relative aspect-[16/9] max-h-[400px] w-full bg-surface-soft">
          <SafeImage
            src={
              site.cover_image_url ?? DIRECTION_SITE_IMAGES[site.direction].src
            }
            alt={
              site.cover_image_url
                ? `${site.name} of Sonadia Island`
                : DIRECTION_SITE_IMAGES[site.direction].alt
            }
            fallbackTitle={`${site.name} · Sonadia Island`}
            loading="eager"
            fetchPriority="high"
            className={`h-full w-full object-cover ${
              DIRECTION_SITE_IMAGES[site.direction].objectPosition
            }`}
          />
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-surface-soft px-3 py-1 text-xs font-semibold uppercase tracking-wide text-teal">
              {site.direction} Direction
            </span>
            <VerificationBadge isVerified={site.is_verified} />
            <span className="rounded-full border border-border-subtle px-2.5 py-0.5 text-[11px] text-foreground/70">
              Source: {source === "supabase" ? "Live Supabase" : "Draft fallback"}
            </span>
          </div>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {site.name} — Sonadia Island
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-foreground/80 sm:text-base">
            {site.short_description}
          </p>

          <div className="mt-6 grid gap-4 border-t border-border-subtle pt-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-border-subtle bg-surface-soft/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-forest">
                Boat &amp; Access Notes
              </p>
              <p className="mt-1.5 text-sm text-foreground/80">
                {site.access_notes ?? "Access details pending verification."}
              </p>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-surface-soft/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-forest">
                Facilities &amp; Services
              </p>
              <p className="mt-1.5 text-sm text-foreground/80">
                {site.facilities_summary ??
                  "Facilities details pending verification."}
              </p>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-surface-soft/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-forest">
                Coordinates
              </p>
              <p className="mt-1.5 text-sm text-foreground/80">
                {site.latitude !== null && site.longitude !== null
                  ? `${site.latitude}, ${site.longitude}`
                  : "Verified coordinates not yet published."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Data-driven Views / Attractions */}
      <section aria-labelledby="views-heading" className="mt-10">
        <h2
          id="views-heading"
          className="text-2xl font-semibold tracking-tight text-foreground"
        >
          Views &amp; Attractions
        </h2>
        <p className="mt-1 text-sm text-foreground/75">
          Only verified and published view categories (Beach View, Forest View,
          Hill View, etc.) for {site.name} are displayed.
        </p>

        {views.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-border-subtle bg-surface-soft/40 p-8 text-center">
            <p className="text-sm font-medium text-foreground">
              No verified views or attractions have been published for{" "}
              {site.name} yet.
            </p>
            <p className="mt-1 text-xs text-foreground/70">
              View categories will appear here once verified records are added
              in Supabase.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {views.map((view) => (
              <article
                key={view.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-background p-5 shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-surface-soft px-2.5 py-0.5 text-xs font-semibold capitalize text-forest">
                    {view.category} View
                  </span>
                  <VerificationBadge isVerified={view.is_verified} />
                </div>
                <h3 className="mt-3 text-lg font-semibold text-foreground">
                  {view.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/80">
                  {view.description}
                </p>
                {view.practical_notes && (
                  <p className="mt-3 border-t border-border-subtle pt-3 text-xs text-foreground/70">
                    {view.practical_notes}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Local Boat Operators & Providers */}
      <section aria-labelledby="site-providers-heading" className="mt-10">
        <h2
          id="site-providers-heading"
          className="text-2xl font-semibold tracking-tight text-foreground"
        >
          Local Boat Operators &amp; Providers
        </h2>
        <p className="mt-1 text-sm text-foreground/75">
          Verified local providers serving {site.name}.
        </p>

        {providers.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-border-subtle bg-surface-soft/40 p-8 text-center">
            <p className="text-sm font-medium text-foreground">
              No verified local providers have been published for {site.name}{" "}
              yet.
            </p>
            <p className="mt-1 text-xs text-foreground/70">
              Local boat operators, guides, and camping providers will connect
              here in Phase 4 once verified records are added.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {providers.map((provider) => (
              <article
                key={provider.id}
                className="rounded-2xl border border-border-subtle bg-background p-5 shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-teal">
                    {provider.category.replace("_", " ")}
                  </span>
                  <VerificationBadge isVerified={provider.is_verified} />
                </div>
                <h3 className="mt-2 text-lg font-semibold text-foreground">
                  {provider.business_name}
                </h3>
                <p className="mt-1.5 text-sm text-foreground/80">
                  {provider.short_description}
                </p>
                <p className="mt-3 text-xs text-foreground/70">
                  {provider.phone || provider.whatsapp
                    ? `Contact available: ${provider.phone ?? provider.whatsapp}`
                    : "Contact details not yet available."}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function SonadiaDirectionPage({
  params,
}: {
  params: Promise<{ direction: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-foreground/70 sm:px-6 lg:px-8">
              Loading site details...
            </div>
          }
        >
          <SiteDetailContent params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
