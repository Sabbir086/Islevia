"use client";

import { useState } from "react";
import type { DemoRole } from "@/domain/requests";

interface SiteHeaderProps {
  role: DemoRole;
  isOnline: boolean;
  requestCount: number;
  pendingCount: number;
  swUpdateAvailable?: boolean;
  onApplySwUpdate?: () => void;
  onChangeRole: (role: DemoRole) => void;
}

const VISITOR_NAV_ITEMS = [
  { href: "#explore", label: "Explore" },
  { href: "#plan-trip", label: "Plan a Trip" },
  { href: "#conditions", label: "Conditions" },
  { href: "#my-requests", label: "My Requests" },
] as const;

export function SiteHeader({
  role,
  isOnline,
  requestCount,
  pendingCount,
  swUpdateAvailable = false,
  onApplySwUpdate,
  onChangeRole,
}: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 w-full border-b border-border-subtle bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <a
          href="#"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-sm font-semibold text-background"
            aria-hidden="true"
          >
            DP
          </span>
          <span className="text-lg font-semibold tracking-tight text-foreground">
            DwipPath
          </span>
        </a>

        {role === "visitor" ? (
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-5 lg:flex"
          >
            {VISITOR_NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-foreground/80 transition-colors hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
              >
                {item.label}
                {item.href === "#my-requests" && requestCount > 0 && (
                  <span className="ml-1.5 inline-flex items-center justify-center rounded-full bg-surface-soft px-2 py-0.5 text-xs font-semibold text-forest">
                    {requestCount}
                  </span>
                )}
              </a>
            ))}
          </nav>
        ) : (
          <p className="hidden text-sm font-medium text-forest lg:block">
            Boat Operator Demo Inbox ({pendingCount} pending)
          </p>
        )}

        <div className="flex items-center gap-2.5">
          {/* Persistent Online / Offline Status Indicator */}
          <span
            role="status"
            aria-label={isOnline ? "Browser is online" : "Browser is offline"}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
              isOnline
                ? "border-emerald/40 bg-surface-soft text-forest"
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

          {swUpdateAvailable && onApplySwUpdate && (
            <button
              type="button"
              onClick={onApplySwUpdate}
              className="hidden rounded-lg border border-forest bg-surface-soft px-2.5 py-1 text-xs font-semibold text-forest hover:bg-forest hover:text-background sm:inline-flex"
            >
              Update app
            </button>
          )}

          {/* Persistent Demo Role Switcher */}
          <div
            role="group"
            aria-label="Demo role switcher"
            className="inline-flex items-center rounded-xl border border-border-subtle bg-surface-soft p-1"
          >
            <button
              type="button"
              aria-pressed={role === "visitor"}
              onClick={() => onChangeRole("visitor")}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:px-3 ${
                role === "visitor"
                  ? "bg-forest text-background shadow-2xs"
                  : "text-foreground/80 hover:text-foreground"
              }`}
            >
              Visitor
            </button>
            <button
              type="button"
              aria-pressed={role === "operator"}
              onClick={() => onChangeRole("operator")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:px-3 ${
                role === "operator"
                  ? "bg-forest text-background shadow-2xs"
                  : "text-foreground/80 hover:text-foreground"
              }`}
            >
              <span className="sm:hidden">Operator</span>
              <span className="hidden sm:inline">Boat Operator</span>
              {pendingCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                    role === "operator"
                      ? "bg-background text-forest"
                      : "bg-forest/15 text-forest"
                  }`}
                >
                  {pendingCount}
                </span>
              )}
            </button>
          </div>

          {role === "visitor" && (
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-background text-foreground transition-colors hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest lg:hidden"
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
          )}
        </div>
      </div>

      {role === "visitor" && mobileMenuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-border-subtle bg-background px-4 py-3 lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {VISITOR_NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-soft hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  <span>{item.label}</span>
                  {item.href === "#my-requests" && requestCount > 0 && (
                    <span className="rounded-full bg-surface-soft px-2 py-0.5 text-xs font-semibold text-forest">
                      {requestCount}
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-2 border-t border-border-subtle pt-2 text-xs text-foreground/70">
            Demo Role Switcher · Local browser session only
          </p>
        </nav>
      )}
    </header>
  );
}
