"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { DestinationRow } from "@/lib/supabase";
import { SafeImage } from "@/components/ui/SafeImage";

interface VesperaHeroProps {
  islands: readonly DestinationRow[];
}

const ECOSYSTEM_PILLS = [
  { label: "Dunes & Birdlife", href: "/islands/niltir" },
  { label: "Mangrove Estuary", href: "/islands/mossreach" },
  { label: "Tidal Lagoons", href: "/islands/tideglass" },
  { label: "Monsoon Highlands", href: "/islands/rainhaven" },
] as const;

export function VesperaHero({ islands }: VesperaHeroProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (!q) {
      router.push("/islands");
      return;
    }

    const matchedIsland = islands.find(
      (island) =>
        island.name.toLowerCase().includes(q) ||
        island.slug.toLowerCase().includes(q) ||
        (island.region_label ?? "").toLowerCase().includes(q) ||
        (island.category_tags ?? []).some((t) => t.toLowerCase().includes(q)),
    );
    if (matchedIsland) {
      router.push(`/islands/${matchedIsland.slug}`);
      return;
    }

    if (q.includes("route") || q.includes("boat") || q.includes("crossing")) {
      router.push("/routes");
      return;
    }
    if (q.includes("weather") || q.includes("storm") || q.includes("monsoon")) {
      router.push("/conditions");
      return;
    }

    router.push(`/islands?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <section
      aria-label="Vespera Archipelago Hero"
      className="relative isolate flex min-h-[580px] w-full flex-col justify-between overflow-hidden bg-forest md:min-h-[100dvh]"
    >
      <SafeImage
        src="/images/hero/vespera-hero.webp"
        alt="Illustrative misty coastline and forested islands of the fictional Vespera Archipelago"
        fallbackTitle="Vespera Archipelago"
        loading="eager"
        fetchPriority="high"
        className="absolute inset-0 -z-20 h-full w-full scale-[1.12] object-cover object-[58%_45%] lg:scale-[1.15]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-foreground/45 via-transparent to-foreground/65"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-foreground/82 via-foreground/42 to-foreground/15"
      />

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 pt-12 pb-8 sm:px-6 md:pt-24 md:pb-10 lg:px-8">
        {/* Primary Editorial Content */}
        <div className="max-w-2xl space-y-5 lg:space-y-6">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/25 bg-forest/80 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-xs">
            <span className="h-2 w-2 rounded-full bg-lime" aria-hidden="true" />
            <span>Islevia · Vespera Archipelago · Simulated Fictional World</span>
          </div>

          <h1 className="text-3xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.5rem] xl:text-[3.85rem]">
            Beyond the Shore,{" "}
            <span className="text-sand">A World of Possibilities.</span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-white/92 sm:text-base lg:text-lg">
            Discover Beyond the Shore. Islevia helps travelers explore the
            fictional Vespera Archipelago through island intelligence,
            weather-aware crossing advisories, and offline-first journey
            planning.
          </p>

          <form
            onSubmit={handleSearch}
            role="search"
            aria-label="Search Vespera islands and experiences"
            className="flex max-w-xl items-center gap-2 rounded-full bg-white p-2 shadow-lg"
          >
            <label htmlFor="vespera-hero-search" className="sr-only">
              Search Vespera islands, ecosystems, or routes
            </label>
            <input
              id="vespera-hero-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Niltir, Mossreach, lagoons, routes..."
              className="min-w-0 flex-1 rounded-full bg-transparent px-4 py-2 text-sm text-foreground placeholder:text-foreground/55 focus:outline-none sm:text-base"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-forest px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-forest/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:text-sm"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-3.5 pt-0.5">
            <Link
              href="/islands"
              className="inline-flex items-center justify-center rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-forest shadow-sm transition-colors hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Explore the Islands →
            </Link>
            <Link
              href="/plan"
              className="inline-flex items-center justify-center rounded-full border border-white/40 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Plan Your Journey
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {ECOSYSTEM_PILLS.map((pill) => (
              <Link
                key={pill.href}
                href={pill.href}
                className="rounded-full border border-white/25 bg-foreground/35 px-3 py-1 text-xs font-medium text-white/95 backdrop-blur-xs transition-colors hover:border-lime hover:bg-forest/70"
              >
                {pill.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Scroll Cue & Smooth Transition */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 pb-5 pt-2 sm:px-6 lg:px-8">
        <a
          href="#islands"
          className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-white/85 transition-colors hover:text-sand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <span>Explore the archipelago</span>
          <svg
            viewBox="0 0 20 20"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10 4v11m0 0l-4-4m4 4l4-4"
            />
          </svg>
        </a>
        <span className="hidden text-[11px] text-white/70 sm:inline">
          Simulated island ecosystem · Offline-capable PWA
        </span>
      </div>
    </section>
  );
}
