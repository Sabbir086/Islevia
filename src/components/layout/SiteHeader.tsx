"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { DemoRole } from "@/domain/requests";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { registerServiceWorker } from "@/lib/offline/sw-register";
import { syncQueuedSonadiaInquiries } from "@/lib/storage/sonadia-inquiry-store";

export interface SiteHeaderProps {
  overHero?: boolean;
  role?: DemoRole;
  isOnline?: boolean;
  requestCount?: number;
  pendingCount?: number;
  swUpdateAvailable?: boolean;
  onApplySwUpdate?: () => void;
  onChangeRole?: (role: DemoRole) => void;
}

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/islands", label: "Islands" },
  { href: "/routes", label: "Routes" },
  { href: "/conditions", label: "Conditions" },
  { href: "/providers", label: "Providers" },
  { href: "/requests", label: "My Requests" },
] as const;

export function SiteHeader(props: SiteHeaderProps = {}) {
  const {
    overHero = false,
    swUpdateAvailable = false,
    onApplySwUpdate,
  } = props;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [syncToast, setSyncToast] = useState<string | null>(null);
  const [internalSwUpdate, setInternalSwUpdate] = useState<(() => void) | null>(
    null,
  );

  const hasSwUpdate = swUpdateAvailable || internalSwUpdate !== null;
  const applySwUpdate = onApplySwUpdate ?? internalSwUpdate ?? undefined;

  useEffect(() => {
    registerServiceWorker({
      onUpdateAvailable: (apply) => {
        setInternalSwUpdate(() => apply);
      },
    });

    const handleOnline = async () => {
      setIsOnline(true);
      const summary = await syncQueuedSonadiaInquiries();
      if (summary.synced > 0) {
        setSyncToast(
          `Submitted ${summary.synced} offline inquiry(ies) to Supabase.`,
        );
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      setSyncToast(null);
    };

    const initialOnline =
      typeof navigator !== "undefined" ? navigator.onLine : true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsOnline(initialOnline);
    if (initialOnline) {
      void syncQueuedSonadiaInquiries();
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const headerClasses = overHero
    ? "relative z-30 w-full border-b border-border-subtle bg-background md:absolute md:inset-x-0 md:top-0 md:border-b-0 md:bg-transparent"
    : "sticky top-0 z-30 w-full border-b border-border-subtle bg-background/95 backdrop-blur-sm";

  return (
    <header className={headerClasses}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="Islevia home"
          className={`flex shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
            overHero ? "md:bg-white/95 md:px-3 md:py-1 md:shadow-sm" : ""
          }`}
        >
          <BrandLogo className="h-8 w-auto sm:h-9" />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-4 md:flex lg:gap-6"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap text-xs font-medium transition-colors lg:text-sm focus-visible:outline-2 focus-visible:outline-offset-4 ${
                overHero
                  ? "text-white/95 hover:text-lime drop-shadow-xs focus-visible:outline-white"
                  : "text-foreground/80 hover:text-forest focus-visible:outline-forest"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <span
            role="status"
            aria-label={isOnline ? "Browser is online" : "Browser is offline"}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
              isOnline
                ? overHero
                  ? "border-emerald/40 bg-surface-soft text-forest md:border-white/25 md:bg-forest/75 md:text-white md:backdrop-blur-xs"
                  : "border-emerald/40 bg-surface-soft text-forest"
                : "border-amber-400/70 bg-amber-50 text-amber-900"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isOnline ? "bg-emerald" : "bg-amber-600"
              }`}
              aria-hidden="true"
            />
            <span>{isOnline ? "Online" : "Offline"}</span>
          </span>

          {hasSwUpdate && applySwUpdate && (
            <button
              type="button"
              onClick={applySwUpdate}
              className="hidden rounded-lg border border-forest bg-surface-soft px-2.5 py-1 text-xs font-semibold text-forest hover:bg-forest hover:text-background sm:inline-flex"
            >
              Update app
            </button>
          )}

          <Link
            href="/plan"
            className={`hidden whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:inline-flex ${
              overHero
                ? "bg-white text-forest shadow-sm hover:bg-surface-soft focus-visible:outline-white"
                : "bg-forest text-background hover:bg-forest/90 focus-visible:outline-forest"
            }`}
          >
            Plan Journey
          </Link>

          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={
              mobileMenuOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-background text-foreground transition-colors hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest md:hidden"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {mobileMenuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="border-t border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-950"
        >
          You&apos;re offline. Showing cached pages saved on this device.
        </div>
      )}

      {isOnline && syncToast && (
        <div
          role="status"
          aria-live="polite"
          className="border-t border-emerald/30 bg-surface-soft px-4 py-2 text-center text-xs font-medium text-forest"
        >
          <span>{syncToast}</span>
          <button
            type="button"
            onClick={() => setSyncToast(null)}
            className="ml-3 underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {mobileMenuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-border-subtle bg-background px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-soft hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="pt-2">
              <Link
                href="/plan"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl bg-forest px-4 py-2.5 text-center text-sm font-semibold text-background"
              >
                Plan Journey
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
