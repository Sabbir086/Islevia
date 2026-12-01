import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SonadiaConditionsClient } from "@/components/sonadia/SonadiaConditionsClient";

export const metadata: Metadata = {
  title: "Conditions & Travel Awareness — Sonadia Island | Islevia",
  description:
    "Transparent rule-based travel advisory for Sonadia Island. Live marine weather is unavailable unless a verified source is connected.",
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
              Weather &amp; Travel Awareness
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Sonadia Island Conditions
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-foreground/75 sm:text-base">
              Evaluated by Islevia&apos;s deterministic rule engine. No live
              Sonadia weather feed is connected yet; illustrative demo profiles
              are provided only to demonstrate advisory behavior.
            </p>
          </header>

          <div className="mt-8">
            <SonadiaConditionsClient />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
