import Link from "next/link";
import type { DestinationRow } from "@/lib/supabase";
import { SafeImage } from "@/components/ui/SafeImage";

interface VesperaIslandCardProps {
  island: DestinationRow;
  routeDurationMinutes?: number;
  siteCount?: number;
}

const IMAGE_BY_SLUG: Readonly<Record<string, string>> = {
  niltir: "/images/islands/niltir.webp",
  mossreach: "/images/islands/mossreach.webp",
  tideglass: "/images/islands/tideglass.webp",
  rainhaven: "/images/islands/rainhaven.webp",
};

export function VesperaIslandCard({
  island,
  routeDurationMinutes,
  siteCount,
}: VesperaIslandCardProps) {
  const imageSrc =
    island.hero_image_url ||
    IMAGE_BY_SLUG[island.slug] ||
    "/images/hero/vespera-hero.webp";

  const highlights = island.natural_highlights ?? [];
  const tags = island.category_tags ?? [];

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-border-subtle bg-background shadow-xs transition-all hover:-translate-y-0.5 hover:border-forest/40 hover:shadow-md">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-soft">
        <SafeImage
          src={imageSrc}
          alt={`Illustrative coastal landscape of ${island.name} in the fictional Vespera Archipelago`}
          fallbackTitle={island.name}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/15 to-transparent"
        />

        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <span className="rounded-full bg-background/90 px-3 py-1 text-[11px] font-semibold text-forest backdrop-blur-xs">
            {island.region_label ?? "Vespera Archipelago"}
          </span>
          <span className="rounded-full border border-white/30 bg-foreground/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
            Fictional Demo
          </span>
        </div>

        <div className="absolute inset-x-5 bottom-4">
          <h3 className="text-2xl font-bold tracking-tight text-white">
            {island.name}
          </h3>
          {(routeDurationMinutes || siteCount) && (
            <p className="mt-0.5 text-xs font-medium text-white/85">
              {routeDurationMinutes
                ? `~${routeDurationMinutes} min demo crossing`
                : ""}
              {routeDurationMinutes && siteCount ? " · " : ""}
              {siteCount ? `${siteCount} landing zones` : ""}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-foreground/80">
            {island.summary}
          </p>

          {highlights.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-forest">
                Natural Highlights
              </p>
              <ul className="mt-1.5 space-y-1 text-xs text-foreground/80">
                {highlights.slice(0, 3).map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border-subtle bg-surface-soft px-2.5 py-0.5 text-[11px] font-medium text-forest"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
          <Link
            href={`/islands/${island.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            Explore {island.name} →
          </Link>
          <Link
            href={`/plan?island=${island.slug}`}
            className="rounded-full border border-forest/25 bg-surface-soft px-3.5 py-1.5 text-xs font-semibold text-forest transition-colors hover:bg-forest hover:text-white"
          >
            Plan Trip
          </Link>
        </div>
      </div>
    </article>
  );
}
