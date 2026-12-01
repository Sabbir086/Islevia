export function SiteFooter() {
  return (
    <footer className="border-t border-border-subtle bg-surface-soft/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-xs text-foreground/75 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-semibold text-foreground">
            DwipPath — Vespera Edition
          </p>
          <p className="mt-1">
            Illustrative island visuals and seeded demo data only.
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
