"use client";

import {
  ISLANDS,
  OPERATORS,
  ROUTES,
  type OperatorId,
} from "@/data";
import { REQUEST_STATUS_META, type BoatRequest } from "@/domain/requests";
import { RequestStatusBadge } from "@/components/ui/RequestStatusBadge";

interface OperatorWorkspaceProps {
  activeOperatorId: OperatorId;
  requests: readonly BoatRequest[];
  actionFeedback: string | null;
  onSelectOperator: (id: OperatorId) => void;
  onDecideRequest: (requestId: string, decision: "confirm" | "decline") => void;
  onSwitchToVisitor: () => void;
}

export function OperatorWorkspace({
  activeOperatorId,
  requests,
  actionFeedback,
  onSelectOperator,
  onDecideRequest,
  onSwitchToVisitor,
}: OperatorWorkspaceProps) {
  const activeOperator =
    OPERATORS.find((op) => op.id === activeOperatorId) ?? OPERATORS[0];

  const operatorRoutes = ROUTES.filter((route) =>
    activeOperator.routeIds.includes(route.id),
  );
  const operatorRequests = requests.filter(
    (req) => req.operatorId === activeOperator.id,
  );
  const otherOperatorRequestCount = requests.length - operatorRequests.length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Demo Operator Header */}
      <div className="rounded-3xl border border-border-subtle bg-surface-soft/80 p-5 sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-forest/30 bg-background px-3 py-1 text-xs font-semibold text-forest">
              Demo Boat Operator Mode · Local Browser Inbox
            </span>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {activeOperator.displayName}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-foreground/75">
              Review incoming local demo requests, inspect seeded route
              capacity, and confirm or decline pending trips. Confirming a
              request updates the visitor view in this browser—it is not a real
              booking or safety clearance.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div>
              <label
                htmlFor="operator-identity-select"
                className="block text-xs font-medium text-foreground/75"
              >
                Active demo operator
              </label>
              <select
                id="operator-identity-select"
                value={activeOperator.id}
                onChange={(e) => onSelectOperator(e.target.value as OperatorId)}
                className="mt-1 rounded-xl border border-border-subtle bg-background px-3.5 py-2 text-sm font-medium text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
              >
                {OPERATORS.map((op) => (
                  <option key={op.id} value={op.id}>
                    {op.displayName}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onSwitchToVisitor}
              className="rounded-xl border border-forest bg-background px-4 py-2 text-sm font-medium text-forest transition-colors hover:bg-forest hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              Back to Visitor View
            </button>
          </div>
        </div>

        {/* Seeded Operator Route & Capacity Summary */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-border-subtle bg-background p-4">
            <p className="text-xs font-medium text-foreground/65">
              Vessel capacity (seeded)
            </p>
            <p className="mt-1 text-xl font-semibold text-foreground">
              {activeOperator.capacity} seats
            </p>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-background p-4">
            <p className="text-xs font-medium text-foreground/65">
              Assigned routes
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {operatorRoutes.map((r) => r.name).join(" · ")}
            </p>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-background p-4">
            <p className="text-xs font-medium text-foreground/65">
              Operating windows (demo)
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {activeOperator.availableSlots
                .map((s) => `${s.windowLabel} (${s.seatsRemaining} seats)`)
                .join(" · ")}
            </p>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {actionFeedback && (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 rounded-2xl border border-emerald/40 bg-surface-soft px-5 py-3.5 text-sm font-medium text-forest"
        >
          {actionFeedback}
        </div>
      )}

      {/* Incoming Request Inbox */}
      <section aria-labelledby="operator-inbox-heading" className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="operator-inbox-heading"
            className="text-xl font-semibold tracking-tight text-foreground"
          >
            Incoming Requests ({operatorRequests.length})
          </h2>
          {otherOperatorRequestCount > 0 && (
            <p className="text-xs text-foreground/70">
              {otherOperatorRequestCount} request(s) belong to other demo
              operators (switch operator above to inspect).
            </p>
          )}
        </div>

        {operatorRequests.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-border-subtle bg-background p-10 text-center">
            <p className="text-base font-medium text-foreground">
              No incoming requests for {activeOperator.displayName}.
            </p>
            <p className="mt-1.5 text-sm text-foreground/70">
              Switch to Visitor mode to submit a request for one of this
              operator&apos;s routes, or select another demo operator above.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {operatorRequests.map((req) => {
              const island = ISLANDS.find((i) => i.id === req.destinationId);
              const route = ROUTES.find((r) => r.id === req.routeId);
              const statusMeta = REQUEST_STATUS_META[req.status];
              const isPending = req.status === "pending";

              return (
                <article
                  key={req.id}
                  className="rounded-2xl border border-border-subtle bg-background p-5 shadow-2xs"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-base font-semibold text-foreground">
                          {island?.name ?? req.destinationId} —{" "}
                          {route?.name ?? req.routeId}
                        </h3>
                        <RequestStatusBadge status={req.status} />
                      </div>

                      <p className="text-sm text-foreground/80">
                        Date: <strong>{req.travelDate}</strong> · Party:{" "}
                        <strong>{req.groupSize}</strong> (capacity{" "}
                        {activeOperator.capacity}) · Type:{" "}
                        <strong>
                          {req.tripType === "day" ? "Day trip" : "Overnight"}
                        </strong>
                      </p>

                      <p className="text-xs text-foreground/65">
                        Submitted:{" "}
                        {new Date(req.createdAt).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}{" "}
                        · ID: {req.id}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {isPending ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onDecideRequest(req.id, "confirm")}
                            className="rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-background transition-colors hover:bg-forest/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                          >
                            Confirm Request
                          </button>
                          <button
                            type="button"
                            onClick={() => onDecideRequest(req.id, "decline")}
                            className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-800 transition-colors hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                          >
                            Decline
                          </button>
                        </>
                      ) : (
                        <span className="rounded-xl border border-border-subtle bg-surface-soft px-3.5 py-2 text-xs font-medium text-foreground/75">
                          Decision recorded ({statusMeta.label})
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
