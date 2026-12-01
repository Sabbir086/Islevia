"use client";

import type {
  BoatOperator,
  Island,
  IslandId,
  OperatorId,
  Route,
  RouteId,
} from "@/data";
import type { BoatRequest, RequestTripType } from "@/domain/requests";

export type TripType = RequestTripType;

interface TripPlannerSectionProps {
  islands: readonly Island[];
  selectedIsland: Island;
  selectedRouteId: RouteId;
  selectedOperatorId: OperatorId;
  travelDate: string;
  minDate: string;
  groupSize: number;
  tripType: TripType;
  matchingRoutes: readonly Route[];
  matchingOperators: readonly BoatOperator[];
  submitError: string | null;
  lastSubmittedRequest: BoatRequest | null;
  onSelectIsland: (id: IslandId) => void;
  onSelectRoute: (id: RouteId) => void;
  onSelectOperator: (id: OperatorId) => void;
  onChangeDate: (date: string) => void;
  onChangeGroupSize: (size: number) => void;
  onChangeTripType: (type: TripType) => void;
  onSubmitRequest: () => void;
  onSwitchToOperator: () => void;
}

export function TripPlannerSection({
  islands,
  selectedIsland,
  selectedRouteId,
  selectedOperatorId,
  travelDate,
  minDate,
  groupSize,
  tripType,
  matchingRoutes,
  matchingOperators,
  submitError,
  lastSubmittedRequest,
  onSelectIsland,
  onSelectRoute,
  onSelectOperator,
  onChangeDate,
  onChangeGroupSize,
  onChangeTripType,
  onSubmitRequest,
  onSwitchToOperator,
}: TripPlannerSectionProps) {
  const selectedRoute =
    matchingRoutes.find((r) => r.id === selectedRouteId) ?? matchingRoutes[0];

  const routeOperators = selectedRoute
    ? matchingOperators.filter((op) => op.routeIds.includes(selectedRoute.id))
    : matchingOperators;

  const selectedOperator =
    routeOperators.find((op) => op.id === selectedOperatorId) ??
    routeOperators[0];

  const maxOperatorCapacity = routeOperators.reduce(
    (max, op) => Math.max(max, op.capacity),
    0,
  );

  const dateError = !travelDate
    ? "Please choose a travel date."
    : travelDate < minDate
      ? "Travel date cannot be in the past."
      : null;

  const groupSizeError =
    !Number.isFinite(groupSize) || groupSize < 1
      ? "Group size must be at least 1 traveller."
      : selectedOperator && groupSize > selectedOperator.capacity
        ? `Group size (${groupSize}) exceeds ${selectedOperator.displayName}'s capacity (${selectedOperator.capacity} seats).`
        : maxOperatorCapacity > 0 && groupSize > maxOperatorCapacity
          ? `Group size exceeds the largest seeded vessel capacity (${maxOperatorCapacity} seats).`
          : null;

  const isPlanValid =
    !dateError &&
    !groupSizeError &&
    Boolean(selectedRoute) &&
    Boolean(selectedOperator);

  return (
    <section
      id="plan-trip"
      aria-labelledby="plan-trip-heading"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="rounded-3xl border border-border-subtle bg-surface-soft/75 p-5 sm:p-8 lg:p-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-forest">
            Step 1 · Trip Details &amp; Boat Request
          </p>
          <h2
            id="plan-trip-heading"
            className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
          >
            Plan your Vespera journey
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-foreground/75 sm:text-base">
            Choose your island, route, date, party size, and a seeded demo boat
            operator to send a local request.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitRequest();
          }}
          className="mt-8 grid gap-8 lg:grid-cols-12"
        >
          {/* Form fields */}
          <div className="space-y-5 rounded-2xl border border-border-subtle bg-background p-5 sm:p-6 lg:col-span-7">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="planner-island"
                  className="block text-sm font-medium text-foreground"
                >
                  Destination island
                </label>
                <select
                  id="planner-island"
                  value={selectedIsland.id}
                  onChange={(e) => onSelectIsland(e.target.value as IslandId)}
                  className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
                >
                  {islands.map((island) => (
                    <option key={island.id} value={island.id}>
                      {island.name} (
                      {island.regionLabel.replace(" (Simulated)", "")})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="planner-route"
                  className="block text-sm font-medium text-foreground"
                >
                  Seeded route
                </label>
                <select
                  id="planner-route"
                  value={selectedRoute?.id ?? ""}
                  onChange={(e) => onSelectRoute(e.target.value as RouteId)}
                  className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
                >
                  {matchingRoutes.map((route) => (
                    <option key={route.id} value={route.id}>
                      {route.name} (~{route.durationMinutes} min demo)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="planner-operator"
                className="block text-sm font-medium text-foreground"
              >
                Seeded demo boat operator
              </label>
              <select
                id="planner-operator"
                value={selectedOperator?.id ?? ""}
                onChange={(e) => onSelectOperator(e.target.value as OperatorId)}
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
              >
                {routeOperators.map((op) => (
                  <option key={op.id} value={op.id}>
                    {op.displayName} — up to {op.capacity} seats
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="planner-date"
                  className="block text-sm font-medium text-foreground"
                >
                  Travel date
                </label>
                <input
                  id="planner-date"
                  type="date"
                  min={minDate}
                  value={travelDate}
                  onChange={(e) => onChangeDate(e.target.value)}
                  aria-invalid={Boolean(dateError)}
                  aria-describedby={dateError ? "planner-date-error" : undefined}
                  className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
                />
                {dateError && (
                  <p
                    id="planner-date-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-700"
                  >
                    {dateError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="planner-group-size"
                  className="block text-sm font-medium text-foreground"
                >
                  Group size (travellers)
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease group size"
                    onClick={() => onChangeGroupSize(Math.max(1, groupSize - 1))}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface-soft text-base font-semibold text-foreground hover:bg-border-subtle/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  >
                    −
                  </button>
                  <input
                    id="planner-group-size"
                    type="number"
                    min={1}
                    max={30}
                    value={Number.isNaN(groupSize) ? "" : groupSize}
                    onChange={(e) => {
                      const parsed = Number.parseInt(e.target.value, 10);
                      onChangeGroupSize(Number.isNaN(parsed) ? 0 : parsed);
                    }}
                    aria-invalid={Boolean(groupSizeError)}
                    aria-describedby={
                      groupSizeError
                        ? "planner-group-error"
                        : "planner-group-hint"
                    }
                    className="w-full rounded-xl border border-border-subtle bg-background px-3 py-2 text-center text-sm font-medium text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
                  />
                  <button
                    type="button"
                    aria-label="Increase group size"
                    onClick={() => onChangeGroupSize(groupSize + 1)}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface-soft text-base font-semibold text-foreground hover:bg-border-subtle/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  >
                    +
                  </button>
                </div>
                {groupSizeError ? (
                  <p
                    id="planner-group-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-700"
                  >
                    {groupSizeError}
                  </p>
                ) : (
                  <p
                    id="planner-group-hint"
                    className="mt-1.5 text-xs text-foreground/65"
                  >
                    Selected vessel capacity:{" "}
                    {selectedOperator?.capacity ?? maxOperatorCapacity} seats.
                  </p>
                )}
              </div>
            </div>

            <fieldset>
              <legend className="block text-sm font-medium text-foreground">
                Trip type
              </legend>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {(
                  [
                    {
                      value: "day",
                      label: "Day trip",
                      detail: "Same-day crossing",
                    },
                    {
                      value: "overnight",
                      label: "Overnight",
                      detail: "Multi-day stay",
                    },
                  ] as const
                ).map((option) => {
                  const active = tripType === option.value;
                  return (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer flex-col rounded-xl border p-3.5 transition-colors ${
                        active
                          ? "border-forest bg-surface-soft ring-1 ring-forest"
                          : "border-border-subtle bg-background hover:bg-surface-soft/50"
                      }`}
                    >
                      <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <input
                          type="radio"
                          name="trip-type"
                          value={option.value}
                          checked={active}
                          onChange={() => onChangeTripType(option.value)}
                          className="h-4 w-4 accent-forest"
                        />
                        {option.label}
                      </span>
                      <span className="mt-1 pl-6 text-xs text-foreground/70">
                        {option.detail}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Live Plan Summary & Submit */}
          <aside
            aria-label="Current trip plan summary"
            className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-background p-5 sm:p-6 lg:col-span-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-foreground">
                  Trip Plan Summary
                </h3>
                <span className="rounded-full bg-surface-soft px-2.5 py-1 text-xs font-medium text-forest">
                  {isPlanValid ? "Ready to submit" : "Needs attention"}
                </span>
              </div>

              <dl className="mt-5 space-y-3 border-t border-border-subtle pt-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-foreground/65">Destination</dt>
                  <dd className="font-medium text-foreground">
                    {selectedIsland.name}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-foreground/65">Route</dt>
                  <dd className="text-right font-medium text-foreground">
                    {selectedRoute?.name ?? "None"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-foreground/65">Demo operator</dt>
                  <dd className="text-right font-medium text-foreground">
                    {selectedOperator?.displayName ?? "None"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-foreground/65">Travel date</dt>
                  <dd className="font-medium text-foreground">
                    {travelDate || "Not selected"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-foreground/65">Party size</dt>
                  <dd className="font-medium text-foreground">
                    {groupSize >= 1
                      ? `${groupSize} ${groupSize === 1 ? "traveller" : "travellers"}`
                      : "Invalid"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-foreground/65">Trip type</dt>
                  <dd className="font-medium text-foreground">
                    {tripType === "day" ? "Day trip" : "Overnight"}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 space-y-3">
              {submitError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
                >
                  {submitError}
                </p>
              )}

              {lastSubmittedRequest && (
                <div
                  role="status"
                  className={`rounded-xl border p-3.5 text-xs text-foreground ${
                    lastSubmittedRequest.status === "queued_offline"
                      ? "border-slate-400/60 bg-slate-100"
                      : "border-emerald/40 bg-surface-soft"
                  }`}
                >
                  <p className="font-semibold text-forest">
                    {lastSubmittedRequest.status === "queued_offline"
                      ? "Saved on this device while offline (Queued offline)"
                      : "Request added to local demo operator inbox (Pending)"}
                  </p>
                  <p className="mt-1 text-foreground/80">
                    ID: <code>{lastSubmittedRequest.id}</code>.{" "}
                    {lastSubmittedRequest.status === "queued_offline"
                      ? "It has not reached an operator yet and will sync locally to this browser's demo operator inbox when connectivity returns."
                      : "This is a local simulated prototype—no real boat has been booked."}
                  </p>
                  {lastSubmittedRequest.status !== "queued_offline" && (
                    <button
                      type="button"
                      onClick={onSwitchToOperator}
                      className="mt-2 font-semibold text-forest underline underline-offset-2 hover:text-emerald"
                    >
                      Switch to Boat Operator mode to respond →
                    </button>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={!isPlanValid}
                className="w-full rounded-xl bg-forest px-5 py-3 text-sm font-medium text-background transition-colors hover:bg-forest/90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                Submit Boat Request (Demo)
              </button>

              <p className="text-[11px] leading-relaxed text-foreground/65">
                Submits to the local demo operator inbox in this browser only.
                Not a live reservation.
              </p>
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
}
