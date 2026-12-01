import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { VesperaConditionsClient } from "@/components/vespera/VesperaConditionsClient";

export const metadata: Metadata = {
  title: "Conditions & Environmental Intelligence — Vespera Archipelago | Islevia",
  description:
    "Explore deterministic simulated weather and sea-state advisories across Niltir, Mossreach, Tideglass, and Rainhaven.",
};

export default function ConditionsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs text-foreground/70">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="hover:text-forest hover:underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-medium text-foreground">
                Conditions &amp; Advisory
              </li>
            </ol>
          </nav>

          <header className="mt-4 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-forest">
              Environmental Intelligence · Simulated Demo
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Vespera Conditions &amp; Advisory
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-foreground/75 sm:text-base">
              Test how Islevia&apos;s deterministic rule engine evaluates Calm,
              Monsoon, Storm, and Stale / Missing scenarios across all four
              fictional Vespera islands.
            </p>
          </header>

          <div className="mt-8">
            <VesperaConditionsClient />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
