"use client";

import type { Island, IslandId } from "@/data";
import { SafeImage } from "@/components/ui/SafeImage";

interface HeroSectionProps {
  islands: readonly Island[];
  selectedIslandId: IslandId;
  travelDate: string;
  onSelectIsland: (id: IslandId) => void;
  onChangeDate: (date: string) => void;
  onQuickPlan: () => void;
}

export function HeroSection({
  islands,
  selectedIslandId,
  travelDate,
  onSelectIsland,
  onChangeDate,
  onQuickPlan,
}: HeroSectionProps) {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-6 sm:pt-8 sm:pb-16 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-border-subtle bg-surface-soft shadow-sm">
        <div className="relative aspect-[4/5] w-full sm:aspect-[16/10] lg:aspect-[16/8]">
          <SafeImage
            src="/images/hero/vespera-hero.webp"
            alt="Illustrative misty archipelago landscape of Vespera's coastal islands and forested headlands"
            fallbackTitle="Vespera Archipelago"
            loading="eager"
            fetchPriority="high"
            className="h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/40 to-foreground/10"
            aria-hidden="true"
          />

          <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-8 lg:p-12">
            <div className="max-w-2xl space-y-3 sm:space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-background/90 px-3 py-1 text-xs font-medium text-forest backdrop-blur-xs">
                <span
                  className="h-2 w-2 rounded-full bg-emerald"
                  aria-hidden="true"
                />
                Islevia · Vespera Edition · Discover Beyond the Shore.
              </span>

              <h1 className="text-3xl font-semibold tracking-tight text-background sm:text-4xl lg:text-5xl">
                Find your way to Vespera&apos;s wild islands.
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-background/90 sm:text-base">
                Discover sheltered sandbars, mangrove estuaries, and outer
                monsoon ridges—paired with transparent, rule-based travel
                conditions.
              </p>

              <div className="pt-1">
                <a
                  href="#explore"
                  className="inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-medium text-background transition-colors hover:bg-forest/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
                >
                  Explore islands
                  <svg
                    viewBox="0 0 20 20"
                    className="h-4 w-4"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Compact quick-start planning bar */}
        <div className="border-t border-border-subtle bg-background p-4 sm:px-8 sm:py-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onQuickPlan();
            }}
            className="grid gap-3 sm:grid-cols-12 sm:items-end"
          >
            <div className="sm:col-span-5">
              <label
                htmlFor="hero-island-select"
                className="block text-xs font-medium text-foreground/75"
              >
                Destination island
              </label>
              <select
                id="hero-island-select"
                value={selectedIslandId}
                onChange={(e) => onSelectIsland(e.target.value as IslandId)}
                className="mt-1 w-full rounded-lg border border-border-subtle bg-background px-3 py-2.5 text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
              >
                {islands.map((island) => (
                  <option key={island.id} value={island.id}>
                    {island.name} — {island.regionLabel.replace(" (Simulated)", "")}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="hero-travel-date"
                className="block text-xs font-medium text-foreground/75"
              >
                Travel date
              </label>
              <input
                id="hero-travel-date"
                type="date"
                value={travelDate}
                onChange={(e) => onChangeDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border-subtle bg-background px-3 py-2.5 text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
              />
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                className="w-full rounded-lg border border-forest bg-surface-soft px-4 py-2.5 text-sm font-medium text-forest transition-colors hover:bg-forest hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                Plan this trip
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
