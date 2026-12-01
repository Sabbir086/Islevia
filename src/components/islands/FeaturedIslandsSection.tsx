"use client";

import type { Island, IslandId } from "@/data";
import { SafeImage } from "@/components/ui/SafeImage";

interface FeaturedIslandsSectionProps {
  islands: readonly Island[];
  selectedIslandId: IslandId;
  onExploreIsland: (id: IslandId) => void;
}

export function FeaturedIslandsSection({
  islands,
  selectedIslandId,
  onExploreIsland,
}: FeaturedIslandsSectionProps) {
  return (
    <section
      id="explore"
      aria-labelledby="explore-heading"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-forest">
            Featured Destinations
          </p>
          <h2
            id="explore-heading"
            className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
          >
            Islands of Vespera
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-foreground/75 sm:text-base">
            Each island has its own terrain and exposure. Select an island to
            inspect its simulated crossing conditions and route stops.
          </p>
        </div>

        <p className="text-xs text-foreground/65">
          Fictional world · Illustrative local visuals
        </p>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
        {islands.map((island) => {
          const isSelected = island.id === selectedIslandId;

          return (
            <article
              key={island.id}
              className={`group flex flex-col overflow-hidden rounded-2xl border bg-background transition-shadow ${
                isSelected
                  ? "border-forest ring-2 ring-forest/20 shadow-md"
                  : "border-border-subtle shadow-xs hover:shadow-md"
              }`}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-soft">
                <SafeImage
                  src={island.heroImage}
                  alt={island.imageAlt}
                  fallbackTitle={island.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                {isSelected && (
                  <span className="absolute top-3 right-3 rounded-full bg-forest px-3 py-1 text-xs font-medium text-background shadow-xs">
                    Selected
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <p className="text-xs font-medium text-emerald">
                    {island.regionLabel}
                  </p>
                  <h3 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
                    {island.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/80">
                    {island.shortDescription}
                  </p>

                  <ul
                    aria-label={`${island.name} natural highlights`}
                    className="mt-4 flex flex-wrap gap-2"
                  >
                    {island.naturalHighlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="rounded-full border border-border-subtle bg-surface-soft px-3 py-1 text-xs text-foreground/85"
                      >
                        {highlight}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
                  <span className="text-xs text-foreground/65">
                    {island.categoryTags.join(" · ")}
                  </span>

                  <button
                    type="button"
                    onClick={() => onExploreIsland(island.id)}
                    aria-pressed={isSelected}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                      isSelected
                        ? "bg-forest text-background"
                        : "border border-forest text-forest hover:bg-forest hover:text-background"
                    }`}
                  >
                    {isSelected ? "Selected for trip" : `Explore ${island.name}`}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
