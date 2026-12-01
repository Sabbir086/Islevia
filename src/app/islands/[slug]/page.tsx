import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  buildIslandConditionReading,
  type IslandId,
} from "@/data";
import { evaluateAdvisory } from "@/domain/advisory";
import {
  fetchVesperaIslandBySlug,
  VESPERA_ISLAND_SLUGS,
} from "@/lib/supabase";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SafeImage } from "@/components/ui/SafeImage";
import { CatalogCacheSync } from "@/components/sonadia/CatalogCacheSync";

const PREVIEW_NOW = new Date("2026-12-01T10:00:00.000Z");

const GUIDANCE_BY_SLUG: Readonly<Record<string, string>> = {
  niltir:
    "Stay on marked casuarina dune paths and keep a respectful distance from the southern migratory heron roost.",
  mossreach:
    "Travel by shallow-draft skiff and stay on elevated creek boardwalks to avoid compacting mangrove root systems.",
  tideglass:
    "Avoid dropping anchor over intertidal seagrass meadows and plan lagoon visits around slack-tide windows.",
  rainhaven:
    "Outer-channel crossings are weather-sensitive; always check simulated monsoon and storm advisories before ridge hikes.",
};

export function generateStaticParams() {
  return VESPERA_ISLAND_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const label = slug.charAt(0).toUpperCase() + slug.slice(1);
  return {
    title: `${label} — Vespera Archipelago | Islevia`,
    description: `Explore ${label} in the fictional Vespera Archipelago: sites, natural highlights, routes, and simulated weather advisories.`,
  };
}

async function IslandDetailContent({ slug }: { slug: string }) {
  const { source, island, sites, views, routes, providers } =
    await fetchVesperaIslandBySlug(slug);

  if (!island) {
    notFound();
  }

  const islandId = `island-${island.slug}` as IslandId;
  const calmAdvisory = evaluateAdvisory(
    buildIslandConditionReading("calm", islandId, PREVIEW_NOW),
    { now: PREVIEW_NOW },
  );
  const monsoonAdvisory = evaluateAdvisory(
    buildIslandConditionReading("monsoon", islandId, PREVIEW_NOW),
    { now: PREVIEW_NOW },
  );

  const primarySiteId = sites[0]?.id ?? "";
  const heroSrc =
    island.hero_image_url || `/images/islands/${island.slug}.webp`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <CatalogCacheSync
        islands={[island]}
        sites={sites}
        views={views}
        routes={routes}
        providers={providers}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-foreground/70">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="hover:text-forest hover:underline">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/islands" className="hover:text-forest hover:underline">
              Islands
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-foreground">{island.name}</li>
        </ol>
      </nav>

      {/* 1. Large Island Hero */}
      <section className="mt-4 overflow-hidden rounded-3xl border border-border-subtle bg-surface-soft shadow-sm">
        <div className="relative aspect-[16/9] max-h-[440px] w-full">
          <SafeImage
            src={heroSrc}
            alt={`Illustrative landscape of ${island.name} in the fictional Vespera Archipelago`}
            fallbackTitle={island.name}
            loading="eager"
            fetchPriority="high"
            className="h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/30 to-transparent"
          />
          <div className="absolute inset-x-6 bottom-6 sm:inset-x-10 sm:bottom-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-background/90 px-3 py-1 text-xs font-semibold text-forest">
                {island.region_label ?? "Vespera Archipelago"}
              </span>
              <span className="rounded-full border border-white/30 bg-foreground/70 px-3 py-1 text-xs font-medium text-white">
                Fictional Demo Island
              </span>
              <span className="rounded-full border border-white/25 bg-foreground/50 px-3 py-1 text-xs text-white/90">
                {source === "supabase" ? "Live Supabase" : "Seed Fallback"}
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl">
              {island.name}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
              {island.summary}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Introduction, Highlights & Categories */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <section className="rounded-3xl border border-border-subtle bg-background p-6 lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-forest">
            Island Overview (Simulated)
          </p>
          <p className="mt-2 text-sm leading-relaxed text-foreground/80 sm:text-base">
            {island.description}
          </p>

          {(island.natural_highlights ?? []).length > 0 && (
            <div className="mt-6">
              <h2 className="text-sm font-semibold text-foreground">
                Natural Highlights
              </h2>
              <ul className="mt-2.5 grid gap-2 sm:grid-cols-3">
                {(island.natural_highlights ?? []).map((hl) => (
                  <li
                    key={hl}
                    className="rounded-xl border border-border-subtle bg-surface-soft/70 px-3.5 py-2.5 text-xs font-medium text-foreground"
                  >
                    {hl}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(island.category_tags ?? []).length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {(island.category_tags ?? []).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border-subtle bg-surface-soft px-3 py-1 text-xs font-medium text-forest"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* 7 & 8. Advisory Preview + Responsible Guidance */}
        <aside className="space-y-4">
          <div className="rounded-3xl border border-border-subtle bg-surface-soft/75 p-6">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-forest">
                Simulated Advisory
              </p>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                Demo Only
              </span>
            </div>
            <div className="mt-3 space-y-2.5">
              <div className="rounded-xl border border-border-subtle bg-background p-3">
                <p className="text-xs font-semibold text-foreground">
                  Calm Profile: {calmAdvisory.statusLabel}
                </p>
                <p className="mt-1 text-xs text-foreground/75">
                  {calmAdvisory.reasons[0]?.message}
                </p>
              </div>
              <div className="rounded-xl border border-border-subtle bg-background p-3">
                <p className="text-xs font-semibold text-foreground">
                  Monsoon Profile: {monsoonAdvisory.statusLabel}
                </p>
                <p className="mt-1 text-xs text-foreground/75">
                  {monsoonAdvisory.reasons[0]?.message}
                </p>
              </div>
            </div>
            <Link
              href="/conditions"
              className="mt-3 inline-flex text-xs font-semibold text-forest hover:underline"
            >
              Test all 4 condition scenarios →
            </Link>
          </div>

          <div className="rounded-3xl border border-border-subtle bg-background p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-forest">
              Responsible Exploration
            </p>
            <p className="mt-2 text-xs leading-relaxed text-foreground/80">
              {GUIDANCE_BY_SLUG[island.slug] ??
                "Follow local operator guidance and stay on designated coastal trails."}
            </p>
          </div>
        </aside>
      </div>

      {/* 4. Landing Sites & Site Views */}
      <section className="mt-10 space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-forest">
            Landing Zones &amp; Viewpoints
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
            Sites &amp; ecosystems on {island.name}
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {sites.map((site) => (
            <article
              key={site.id}
              className="rounded-2xl border border-border-subtle bg-background p-5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-surface-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-forest">
                  {site.direction} Zone
                </span>
                <span className="text-[11px] text-foreground/60">
                  Simulated Demo Site
                </span>
              </div>
              <h3 className="mt-3 text-lg font-semibold text-foreground">
                {site.name}
              </h3>
              <p className="mt-1.5 text-sm text-foreground/80">
                {site.short_description}
              </p>
              {site.access_notes && (
                <p className="mt-2 text-xs text-foreground/70">
                  <strong>Access:</strong> {site.access_notes}
                </p>
              )}
              {site.facilities_summary && (
                <p className="mt-1 text-xs text-foreground/70">
                  <strong>Facilities:</strong> {site.facilities_summary}
                </p>
              )}
            </article>
          ))}
        </div>

        {views.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-3">
            {views.map((view) => (
              <article
                key={view.id}
                className="rounded-2xl border border-border-subtle bg-surface-soft/60 p-4"
              >
                <span className="inline-flex rounded-full bg-background px-2.5 py-0.5 text-[11px] font-semibold capitalize text-forest">
                  {view.category.replace("_", " ")}
                </span>
                <h3 className="mt-2 text-sm font-semibold text-foreground">
                  {view.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-foreground/75">
                  {view.description}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 6. Relevant Routes & 9. Plan CTA */}
      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-border-subtle bg-background p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-forest">
            Fictional Routes Serving {island.name}
          </p>
          {routes.length === 0 ? (
            <p className="mt-3 text-xs text-foreground/70">
              No published routes linked to this island yet.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {routes.map((route) => (
                <div
                  key={route.id}
                  className="rounded-2xl border border-border-subtle bg-surface-soft/60 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-foreground">
                      {route.name}
                    </h3>
                    <span className="text-xs font-semibold text-forest">
                      ~{route.duration_minutes} min (Demo)
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-foreground/75">
                    Stops: {route.stop_names.join(" → ")}
                  </p>
                </div>
              ))}
            </div>
          )}
          <Link
            href="/routes"
            className="mt-4 inline-flex text-xs font-semibold text-forest hover:underline"
          >
            Compare all Vespera routes →
          </Link>
        </div>

        <div className="flex flex-col justify-between rounded-3xl bg-forest p-6 text-white sm:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sand">
              Ready to Explore?
            </p>
            <h2 className="mt-1.5 text-2xl font-bold">
              Plan a simulated visit to {island.name}
            </h2>
            <p className="mt-2 text-sm text-white/85">
              Select your preferred landing zone, group size, and demo boat
              operator. Offline inquiries queue safely until you reconnect.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={primarySiteId ? `/plan?site=${primarySiteId}` : "/plan"}
              className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-forest hover:bg-surface-soft"
            >
              Plan Trip to {island.name} →
            </Link>
            <Link
              href="/providers"
              className="rounded-full border border-white/35 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/15"
            >
              View Demo Operators
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function IslandDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-foreground/70 sm:px-6 lg:px-8">
              Loading island details...
            </div>
          }
        >
          <IslandDetailContentWrapper params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

async function IslandDetailContentWrapper({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <IslandDetailContent slug={slug} />;
}
