"use client";

import { ISLANDS, OPERATORS, ROUTES } from "@/data";
import { REQUEST_STATUS_META, type BoatRequest } from "@/domain/requests";
import { RequestStatusBadge } from "@/components/ui/RequestStatusBadge";

interface MyRequestsSectionProps {
  requests: readonly BoatRequest[];
  currentAdvisoryLabel: string;
  isOnline: boolean;
  onRetrySync: () => void;
  onSwitchToOperator: () => void;
}

export function MyRequestsSection({
  requests,
  currentAdvisoryLabel,
  isOnline,
  onRetrySync,
  onSwitchToOperator,
}: MyRequestsSectionProps) {
  return (
    <section
      id="my-requests"
      aria-labelledby="my-requests-heading"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-16 sm:px-6 lg:px-8"
    >
      <div className="rounded-3xl border border-border-subtle bg-surface-soft/60 p-5 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-forest">
              Step 4 · Request Tracker
            </p>
            <h2
              id="my-requests-heading"
              className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
            >
              My Requests
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-foreground/75">
              Track local demo boat requests submitted in this browser.
              Conditions shown elsewhere do not automatically rewrite an
              operator&apos;s decision.
            </p>
          </div>

          <button
            type="button"
            onClick={onSwitchToOperator}
            className="self-start rounded-xl border border-forest bg-background px-4 py-2 text-xs font-semibold text-forest transition-colors hover:bg-forest hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            Open Boat Operator Inbox →
          </button>
        </div>

        {requests.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-border-subtle bg-background p-8 text-center">
            <p className="text-sm font-medium text-foreground">
              No demo boat requests yet.
            </p>
            <p className="mt-1 text-xs text-foreground/70">
              Use the Trip Planner above to submit a request to a seeded demo
              operator.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {requests.map((req) => {
              const island = ISLANDS.find((i) => i.id === req.destinationId);
              const route = ROUTES.find((r) => r.id === req.routeId);
              const operator = OPERATORS.find((o) => o.id === req.operatorId);
              const statusMeta = REQUEST_STATUS_META[req.status];

              return (
                <article
                  key={req.id}
                  className="rounded-2xl border border-border-subtle bg-background p-5 shadow-2xs"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-base font-semibold text-foreground">
                          {island?.name ?? req.destinationId} ·{" "}
                          {route?.name ?? req.routeId}
                        </h3>
                        <RequestStatusBadge status={req.status} />
                      </div>

                      <p className="mt-1 text-sm text-foreground/80">
                        {statusMeta.description}
                      </p>

                      {req.status === "sync_failed" && (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="text-xs text-red-800">
                            {req.lastSyncError ?? "Local sync failed."}
                          </span>
                          <button
                            type="button"
                            disabled={!isOnline}
                            onClick={onRetrySync}
                            className="rounded-lg border border-red-300 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-900 hover:bg-red-100 disabled:opacity-50"
                          >
                            Retry local sync
                          </button>
                        </div>
                      )}

                      <p className="mt-2 text-xs text-foreground/70">
                        Operator: {operator?.displayName ?? req.operatorId} ·
                        Date: {req.travelDate} · Party: {req.groupSize} ·{" "}
                        {req.tripType === "day" ? "Day trip" : "Overnight"}
                      </p>
                    </div>

                    <div className="shrink-0 rounded-xl bg-surface-soft px-3 py-2 text-xs text-foreground/75">
                      <p>
                        Current demo advisory:{" "}
                        <strong className="text-foreground">
                          {currentAdvisoryLabel}
                        </strong>
                      </p>
                      <p className="mt-0.5 text-[11px]">
                        Request ID: {req.id}
                      </p>
                    </div>
                  </div>

                  <details className="mt-4 border-t border-border-subtle pt-3">
                    <summary className="cursor-pointer text-xs font-semibold text-forest">
                      Status history ({req.statusHistory.length})
                    </summary>
                    <ol className="mt-2 space-y-1.5 text-xs text-foreground/75">
                      {req.statusHistory.map((entry, idx) => (
                        <li key={`${entry.timestamp}-${idx}`}>
                          <span className="font-medium text-foreground">
                            {REQUEST_STATUS_META[entry.status].label}
                          </span>{" "}
                          by {entry.actorLabel} ·{" "}
                          {new Date(entry.timestamp).toLocaleString("en-US", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                          {entry.note ? ` — ${entry.note}` : ""}
                        </li>
                      ))}
                    </ol>
                  </details>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
