"use client";

import { useMemo, useState } from "react";
import type {
  DestinationRow,
  DestinationSiteRow,
  IslandRouteRow,
} from "@/lib/supabase";
import { VesperaIslandCard } from "./VesperaIslandCard";

interface IslandsDirectoryClientProps {
  islands: readonly DestinationRow[];
  sites: readonly DestinationSiteRow[];
  routes: readonly IslandRouteRow[];
  initialQuery?: string;
}

export function IslandsDirectoryClient({
  islands,
  sites,
  routes,
  initialQuery = "",
}: IslandsDirectoryClientProps) {
  const [query, setQuery] = useState(initialQuery);
  const [activeTag, setActiveTag] = useState<string>("All");

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    for (const island of islands) {
      for (const tag of island.category_tags ?? []) {
        tags.add(tag);
      }
    }
    return ["All", ...Array.from(tags)];
  }, [islands]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return islands.filter((island) => {
      const matchesTag =
        activeTag === "All" || (island.category_tags ?? []).includes(activeTag);
      if (!matchesTag) return false;
      if (!q) return true;
      return (
        island.name.toLowerCase().includes(q) ||
        island.summary.toLowerCase().includes(q) ||
        (island.region_label ?? "").toLowerCase().includes(q) ||
        (island.natural_highlights ?? []).some((h) =>
          h.toLowerCase().includes(q),
        ) ||
        (island.category_tags ?? []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [activeTag, islands, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface-soft/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          <label htmlFor="island-filter-input" className="sr-only">
            Filter Vespera islands
          </label>
          <input
            id="island-filter-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by island, highlight, or ecosystem..."
            className="w-full rounded-xl border border-border-subtle bg-background px-4 py-2 text-sm text-foreground placeholder:text-foreground/50 focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
          />
        </div>

        <div
          role="group"
          aria-label="Filter islands by category"
          className="flex flex-wrap gap-1.5"
        >
          {allTags.map((tag) => {
            const active = tag === activeTag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(tag)}
                aria-pressed={active}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-forest text-white"
                    : "border border-border-subtle bg-background text-foreground/80 hover:border-forest/40 hover:text-forest"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border-subtle bg-surface-soft/50 p-10 text-center">
          <p className="text-sm font-semibold text-foreground">
            No Vespera islands match &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveTag("All");
            }}
            className="mt-3 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-forest/90"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((island) => {
            const islandRoute = routes.find(
              (r) => r.destination_id === island.id,
            );
            const islandSites = sites.filter(
              (s) => s.destination_id === island.id,
            );
            return (
              <VesperaIslandCard
                key={island.id}
                island={island}
                routeDurationMinutes={islandRoute?.duration_minutes}
                siteCount={islandSites.length}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
