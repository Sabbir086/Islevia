import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  fetchSonadiaCatalog,
  fetchVerifiedProviders,
  fetchVerifiedViewsForSonadia,
} from "@/lib/supabase";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PlanInquiryForm } from "@/components/sonadia/PlanInquiryForm";

export const metadata: Metadata = {
  title: "Plan Your Trip — Sonadia Island | Islevia",
  description:
    "Submit a password-free trip or boat inquiry for Sonadia Island, Bangladesh.",
};

async function PlanPageContent({
  searchParams,
}: {
  searchParams: Promise<{ site?: string; provider?: string }>;
}) {
  const [{ site, provider }, { sites }, { providers, services }, views] =
    await Promise.all([
      searchParams,
      fetchSonadiaCatalog(),
      fetchVerifiedProviders(),
      fetchVerifiedViewsForSonadia(),
    ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-xs text-foreground/70">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="hover:text-forest hover:underline">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-foreground">Plan Your Trip</li>
        </ol>
      </nav>

      <header className="mt-4 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-forest">
          Password-Free Trip Inquiry
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Plan your Sonadia Island visit
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-foreground/75 sm:text-base">
          Choose a directional site, group size, and optional local provider to
          request availability or a quote. Offline inquiries are saved locally
          until connectivity returns.
        </p>
      </header>

      <div className="mt-8">
        <PlanInquiryForm
          sites={sites}
          views={views}
          providers={providers}
          services={services}
          initialSiteId={site}
          initialProviderId={provider}
        />
      </div>
    </div>
  );
}

export default function PlanPage({
  searchParams,
}: {
  searchParams: Promise<{ site?: string; provider?: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-foreground/70 sm:px-6 lg:px-8">
              Loading trip planner...
            </div>
          }
        >
          <PlanPageContent searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
