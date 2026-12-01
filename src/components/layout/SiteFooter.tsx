import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border-subtle bg-surface-soft/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-10 text-xs text-foreground/75 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-2">
          <BrandLogo className="h-8 w-auto" />
          <p className="text-sm font-semibold text-foreground">
            Islevia — The Digital Intelligence Platform for Vespera Archipelago
          </p>
          <p>Discover Beyond the Shore. Simulated fictional island ecosystem.</p>
        </div>

        <div className="flex flex-col gap-2.5 sm:items-end sm:text-right">
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-4">
            <Link href="/" className="font-medium text-forest hover:underline">
              Home
            </Link>
            <Link
              href="/islands"
              className="font-medium text-forest hover:underline"
            >
              Islands
            </Link>
            <Link
              href="/routes"
              className="font-medium text-forest hover:underline"
            >
              Routes
            </Link>
            <Link
              href="/conditions"
              className="font-medium text-forest hover:underline"
            >
              Conditions
            </Link>
            <Link
              href="/providers"
              className="font-medium text-forest hover:underline"
            >
              Providers
            </Link>
            <Link
              href="/plan"
              className="font-medium text-forest hover:underline"
            >
              Plan Journey
            </Link>
            <Link
              href="/requests"
              className="font-medium text-forest hover:underline"
            >
              My Requests
            </Link>
          </nav>
          <p className="max-w-md leading-relaxed">
            All Vespera islands, routes, operators, and environmental conditions
            are simulated fictional demo data — not a real-world maritime
            navigation system or safety clearance.
          </p>
        </div>
      </div>
    </footer>
  );
}
