"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { DestinationSiteRow } from "@/lib/supabase";
import { SafeImage } from "@/components/ui/SafeImage";

interface SonadiaHeroProps {
  sites: readonly DestinationSiteRow[];
}

const CATEGORIES: readonly {
  label: string;
  href: string;
  icon: ReactNode;
}[] = [
  {
    label: "Beach",
    href: "/sonadia/west",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-teal" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16c2.5-1.5 5-1.5 7.5 0s5 1.5 7.5 0 3.5-1 3.5-1M3 20c2.5-1.5 5-1.5 7.5 0s5 1.5 7.5 0 3.5-1 3.5-1M12 4v6m0 0l-3-3m3 3l3-3" />
      </svg>
    ),
  },
  {
    label: "Coastal Nature",
    href: "/sonadia",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-emerald" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21V9m0 0c-3.5 0-6-2.5-6-6 3.5 0 6 2.5 6 6Zm0 3c3.5 0 6-2.5 6-6-3.5 0-6 2.5-6 6Z" />
      </svg>
    ),
  },
  {
    label: "Birdlife",
    href: "/sonadia/north",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-lime" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10c3-4 6-4 9 0 3-4 6-4 9 0M6 16c2-2.5 4-2.5 6 0 2-2.5 4-2.5 6 0" />
      </svg>
    ),
  },
  {
    label: "Local Life",
    href: "/providers",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-sand" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM5 21a7 7 0 0 1 14 0" />
      </svg>
    ),
  },
];

export function SonadiaHero({ sites }: SonadiaHeroProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function resolveSearchTarget(raw: string): string {
    const q = raw.trim().toLowerCase();
    if (!q) return "/sonadia";
    if (q.includes("north")) return "/sonadia/north";
    if (q.includes("south")) return "/sonadia/south";
    if (q.includes("east")) return "/sonadia/east";
    if (q.includes("west")) return "/sonadia/west";
    if (
      q.includes("provider") ||
      q.includes("boat") ||
      q.includes("guide") ||
      q.includes("camp")
    ) {
      return "/providers";
    }
    if (q.includes("condition") || q.includes("weather") || q.includes("advisory")) {
      return "/conditions";
    }
    if (q.includes("plan") || q.includes("inquir") || q.includes("quote")) {
      return "/plan";
    }
    if (q.includes("request") || q.includes("status") || q.includes("track")) {
      return "/requests";
    }
    const matchedSite = sites.find(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.direction.toLowerCase().includes(q),
    );
    return matchedSite ? `/sonadia/${matchedSite.direction}` : "/sonadia";
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    router.push(resolveSearchTarget(query));
  }

  return (
    <section aria-label="Sonadia Island Hero" className="relative w-full">
      <div className="relative min-h-[540px] w-full overflow-hidden md:min-h-[88vh]">
        <SafeImage
          src="/images/hero/sonadia-beach-hero.webp"
          alt="Panoramic view of Sonadia Beach, Bangladesh with golden sand, calm blue sea, and coastal shrubs"
          fallbackTitle="Sonadia Island, Bangladesh"
          loading="eager"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center md:object-[center_45%]"
        />

        {/* Top dark vignette for transparent desktop header legibility */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 hidden h-32 bg-gradient-to-b from-[#0A2E1A]/75 via-[#0A2E1A]/35 to-transparent md:block"
          aria-hidden="true"
        />

        {/* Left-focused dark Forest Green gradient preserving beach, sea, and sky on right */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0A2E1A]/92 via-[#0E3F24]/60 to-[#0A2E1A]/25 md:bg-gradient-to-r md:from-[#0A2E1A]/92 md:via-[#0E3F24]/55 md:to-transparent"
          aria-hidden="true"
        />

        {/* Smooth bottom fade into Natural White background */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background via-background/45 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto flex min-h-[540px] max-w-6xl flex-col justify-end px-4 pt-12 pb-14 sm:px-6 md:min-h-[88vh] md:justify-center md:pt-28 md:pb-20 lg:px-8">
          <div className="max-w-2xl space-y-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/85 sm:text-xs">
              Discover · Explore · Experience
            </p>

            <h1 className="text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Discover the
              <br />
              Untamed Beauty of
              <br />
              <span className="text-lime">Sonadia Island</span>
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-white/90 sm:text-lg">
              Where endless shores, coastal nature and local life meet.
            </p>

            {/* Search Pill */}
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              aria-label="Search Sonadia sites and pages"
              className="flex w-full max-w-xl items-center rounded-full bg-white p-1.5 shadow-xl"
            >
              <label htmlFor="hero-search" className="sr-only">
                Search Sonadia sites, views, or local providers
              </label>
              <svg
                viewBox="0 0 24 24"
                className="ml-3.5 h-4 w-4 shrink-0 text-foreground/45"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="m20 20-3.5-3.5" />
              </svg>
              <input
                id="hero-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Sonadia sites (North, South), providers, or conditions..."
                className="w-full min-w-0 bg-transparent px-3 py-2.5 text-sm text-foreground placeholder:text-foreground/50 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest text-white transition-colors hover:bg-emerald focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path strokeLinecap="round" d="m20 20-3.5-3.5" />
                </svg>
              </button>
            </form>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <Link
                href="/sonadia"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-forest shadow-md transition-colors hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Explore Sonadia
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/plan"
                className="inline-flex items-center justify-center rounded-full border border-white/45 bg-foreground/30 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-foreground/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Plan Your Trip
              </Link>
            </div>

            {/* Desktop frosted glass category chips */}
            <div className="hidden flex-wrap gap-2.5 pt-2 md:flex">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.label}
                  href={cat.href}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-foreground/40 px-4 py-2 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-foreground/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {cat.icon}
                  <span>{cat.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Wikimedia attribution */}
        <p className="absolute right-4 bottom-6 z-10 hidden text-[10px] text-foreground/65 sm:block">
          Photo: Zislam1968 · Wikimedia Commons (CC BY-SA 4.0)
        </p>
      </div>

      {/* Mobile category tiles */}
      <div className="mx-auto -mt-5 max-w-6xl px-4 pb-4 md:hidden">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.label}
              href={cat.href}
              className="flex items-center gap-2.5 rounded-2xl border border-border-subtle bg-background p-3.5 text-xs font-semibold text-foreground shadow-sm transition-colors hover:border-forest"
            >
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-surface-soft">
                {cat.icon}
              </span>
              <span>{cat.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
