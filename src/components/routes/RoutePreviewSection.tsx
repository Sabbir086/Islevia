"use client";

import {
  HARBOURS,
  ISLANDS,
  type BoatOperator,
  type Island,
  type Route,
  type StopId,
} from "@/data";

interface RoutePreviewSectionProps {
  selectedIsland: Island;
  routes: readonly Route[];
  operators: readonly BoatOperator[];
  groupSize: number;
}

function resolveStopLabel(stopId: StopId): { name: string; kind: string } {
  const harbour = HARBOURS.find((h) => h.id === stopId);
  if (harbour) {
    return { name: harbour.name, kind: "Harbour" };
  }
  const island = ISLANDS.find((i) => i.id === stopId);
  if (island) {
    return { name: island.name, kind: "Island" };
  }
  return { name: stopId, kind: "Stop" };
}

export function RoutePreviewSection({
  selectedIsland,
  routes,
  operators,
  groupSize,
}: RoutePreviewSectionProps) {
  const primaryRoute = routes[0];

  return (
    <section
      id="route-preview"
      aria-labelledby="route-preview-heading"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-6 pb-16 sm:px-6 lg:px-8"
    >
      <div className="rounded-3xl border border-border-subtle bg-background p-5 shadow-xs sm:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-forest">
              Step 3 · Route Preview
            </p>
            <h2
              id="route-preview-heading"
              className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
            >
              Seeded crossing to {selectedIsland.name}
            </h2>
          </div>
          <span className="text-xs text-foreground/65">
            Demo estimate only · Not a live navigation route
          </span>
        </div>

        {primaryRoute ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Ordered Stop Sequence */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-foreground">
                  {primaryRoute.name}
                </h3>
                <span className="rounded-full bg-surface-soft px-3 py-1 text-xs font-medium text-forest">
                  Demo estimate: ~{primaryRoute.durationMinutes} min
                </span>
              </div>

              <p className="mt-2 text-sm text-foreground/75">
                {primaryRoute.routeNote}
              </p>

              <ol
                aria-label="Ordered route stops"
                className="mt-6 space-y-4 border-l-2 border-forest/30 pl-5"
              >
                {primaryRoute.stops.map((stopId, index) => {
                  const stop = resolveStopLabel(stopId);
                  const isOrigin = index === 0;
                  const isDestination = index === primaryRoute.stops.length - 1;
                  const roleLabel = isOrigin
                    ? "Origin"
                    : isDestination
                      ? "Destination"
                      : "Stopover";

                  return (
                    <li key={stopId} className="relative">
                      <span
                        className={`absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-background ${
                          isDestination
                            ? "bg-forest"
                            : isOrigin
                              ? "bg-emerald"
                              : "bg-lime"
                        }`}
                        aria-hidden="true"
                      />
                      <div className="rounded-xl border border-border-subtle bg-surface-soft/60 px-4 py-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-foreground">
                            {stop.name}
                          </span>
                          <span className="rounded-full bg-background px-2.5 py-0.5 text-[11px] font-medium text-forest">
                            {roleLabel} · {stop.kind}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Eligible Seeded Operators */}
            <div className="lg:col-span-5">
              <h3 className="text-base font-semibold text-foreground">
                Seeded demo boat operators
              </h3>
              <p className="mt-1 text-xs text-foreground/70">
                Fictional operators serving this route. Request submission
                opens in Step 5.
              </p>

              <div className="mt-4 space-y-3">
                {operators.map((op) => {
                  const fitsParty = groupSize >= 1 && op.capacity >= groupSize;

                  return (
                    <div
                      key={op.id}
                      className="rounded-2xl border border-border-subtle bg-surface-soft/50 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-foreground">
                          {op.displayName}
                        </p>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                            fitsParty
                              ? "bg-forest/10 text-forest"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {fitsParty
                            ? `Fits ${groupSize}`
                            : `Max ${op.capacity}`}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-foreground/75">
                        {op.availabilityNote}
                      </p>
                      <p className="mt-2 text-xs font-medium text-foreground/80">
                        Capacity: {op.capacity} seats · Windows:{" "}
                        {op.availableSlots.map((s) => s.windowLabel).join(", ")}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-6 text-sm text-foreground/75">
            No seeded routes available for {selectedIsland.name}.
          </p>
        )}
      </div>
    </section>
  );
}
