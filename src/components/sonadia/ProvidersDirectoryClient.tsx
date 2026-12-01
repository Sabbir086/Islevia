"use client";

import { useState } from "react";
import Link from "next/link";
import type {
  DestinationSiteRow,
  LocalProviderRow,
  ProviderCategory,
  ProviderServiceRow,
} from "@/lib/supabase";
import { VerificationBadge } from "@/components/sonadia/SonadiaSiteCard";

interface ProvidersDirectoryClientProps {
  sites: readonly DestinationSiteRow[];
  providers: readonly LocalProviderRow[];
  services: readonly ProviderServiceRow[];
}

const CATEGORY_LABELS: Readonly<Record<ProviderCategory, string>> = {
  boat_operator: "Boat Operator",
  tour_guide: "Local Tour Guide",
  tent_camping: "Tent & Camping",
  accommodation: "Accommodation",
  other: "Other Local Service",
};

function sanitizeWhatsappUrl(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, "");
  return `https://wa.me/${digits}`;
}

export function ProvidersDirectoryClient({
  sites,
  providers,
  services,
}: ProvidersDirectoryClientProps) {
  const [selectedSiteId, setSelectedSiteId] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const siteMap = new Map(sites.map((s) => [s.id, s]));

  const filteredProviders = providers.filter((provider) => {
    const matchesSite =
      selectedSiteId === "all" ||
      provider.site_id === selectedSiteId ||
      provider.site_id === null;
    const matchesCategory =
      selectedCategory === "all" || provider.category === selectedCategory;
    return matchesSite && matchesCategory;
  });

  return (
    <div className="space-y-8">
      {/* Filter Controls */}
      <div className="grid gap-4 rounded-2xl border border-border-subtle bg-surface-soft/70 p-4 sm:grid-cols-2 sm:p-5">
        <div>
          <label
            htmlFor="filter-site"
            className="block text-xs font-semibold uppercase tracking-wider text-forest"
          >
            Filter by Sonadia side
          </label>
          <select
            id="filter-site"
            value={selectedSiteId}
            onChange={(e) => setSelectedSiteId(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
          >
            <option value="all">All directional sites</option>
            {sites.map((site) => (
              <option key={site.id} value={site.id}>
                {site.name} ({site.direction})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-category"
            className="block text-xs font-semibold uppercase tracking-wider text-forest"
          >
            Filter by service category
          </label>
          <select
            id="filter-category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
          >
            <option value="all">All categories</option>
            {(Object.keys(CATEGORY_LABELS) as ProviderCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Provider Listings */}
      {filteredProviders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-subtle bg-surface-soft/40 p-10 text-center">
          <p className="text-base font-medium text-foreground">
            No verified local providers match this filter yet.
          </p>
          <p className="mt-1.5 text-sm text-foreground/75">
            Only verified and published local boat operators, guides, and
            service providers are shown here. You can still submit a general
            site inquiry on the{" "}
            <Link
              href="/plan"
              className="font-semibold text-forest underline underline-offset-2"
            >
              Trip Planner
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredProviders.map((provider) => {
            const site = provider.site_id ? siteMap.get(provider.site_id) : null;
            const providerServices = services.filter(
              (s) => s.provider_id === provider.id,
            );
            const planHref = `/plan?provider=${encodeURIComponent(provider.id)}${
              provider.site_id
                ? `&site=${encodeURIComponent(provider.site_id)}`
                : ""
            }`;

            return (
              <article
                key={provider.id}
                className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-background p-6 shadow-xs"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-surface-soft px-3 py-1 text-xs font-semibold text-teal">
                      {CATEGORY_LABELS[provider.category]}
                    </span>
                    <VerificationBadge isVerified={provider.is_verified} />
                  </div>

                  <h2 className="mt-3 text-xl font-semibold text-foreground">
                    {provider.business_name}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-foreground/65">
                    Serves:{" "}
                    {site
                      ? `${site.name} (${site.direction})`
                      : "All Sonadia Island sites"}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/80">
                    {provider.short_description}
                  </p>

                  {provider.availability_notes && (
                    <p className="mt-3 rounded-xl bg-surface-soft/70 px-3 py-2 text-xs text-foreground/80">
                      Availability note: {provider.availability_notes}
                    </p>
                  )}

                  {providerServices.length > 0 && (
                    <div className="mt-4 space-y-2 border-t border-border-subtle pt-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-forest">
                        Verified Services
                      </p>
                      <ul className="space-y-1.5 text-xs text-foreground/85">
                        {providerServices.map((srv) => (
                          <li
                            key={srv.id}
                            className="flex items-baseline justify-between gap-2"
                          >
                            <span>
                              <strong>{srv.service_name}</strong>
                              {srv.capacity_limit
                                ? ` (up to ${srv.capacity_limit} guests)`
                                : ""}
                            </span>
                            {srv.indicative_price_bdt !== null && (
                              <span className="shrink-0 font-medium text-forest">
                                Indicative: ৳{srv.indicative_price_bdt}
                                {srv.price_unit ? ` / ${srv.price_unit}` : ""}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="mt-6 space-y-3 border-t border-border-subtle pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {provider.phone && (
                      <a
                        href={`tel:${provider.phone}`}
                        className="inline-flex items-center rounded-lg border border-border-subtle bg-surface-soft px-3 py-2 text-xs font-semibold text-foreground hover:border-forest"
                      >
                        Call: {provider.phone}
                      </a>
                    )}
                    {provider.whatsapp && (
                      <a
                        href={sanitizeWhatsappUrl(provider.whatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center rounded-lg border border-emerald/40 bg-surface-soft px-3 py-2 text-xs font-semibold text-forest hover:bg-emerald/15"
                      >
                        WhatsApp
                      </a>
                    )}
                    {!provider.phone && !provider.whatsapp && (
                      <span className="text-xs text-foreground/65">
                        Contact details not yet available
                      </span>
                    )}
                  </div>

                  <Link
                    href={planHref}
                    className="inline-flex w-full items-center justify-center rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-background transition-colors hover:bg-forest/90"
                  >
                    Request Quote / Plan Trip →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
