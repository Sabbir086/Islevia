import { BrandLogo } from "@/components/ui/BrandLogo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border-subtle bg-surface-soft/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-xs text-foreground/75 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-1.5">
          <BrandLogo className="h-8 w-auto" />
          <p className="text-sm font-semibold text-foreground">
            Islevia — Vespera Edition
          </p>
          <p>
            Discover Beyond the Shore. Illustrative island visuals and seeded
            demo data only.
          </p>
        </div>
        <p className="max-w-md leading-relaxed sm:text-right">
          Simulated prototype using fictional Vespera islands, routes,
          operators, and weather profiles. Not a maritime navigation system,
          weather service, or safety clearance.
        </p>
      </div>
    </footer>
  );
}
