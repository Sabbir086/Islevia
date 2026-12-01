"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type {
  DestinationSiteRow,
  TripInquiryPublicStatus,
} from "@/lib/supabase";
import {
  loadLocalSonadiaInquiries,
  retryLocalInquiry,
  syncQueuedSonadiaInquiries,
  type LocalSonadiaInquiryRecord,
} from "@/lib/storage/sonadia-inquiry-store";

interface InquiryLookupClientProps {
  sites: readonly DestinationSiteRow[];
  initialRef?: string;
}

const STATUS_LABELS: Readonly<Record<string, string>> = {
  submitted: "Submitted (awaiting local provider review)",
  pending_provider: "Pending Provider Response",
  confirmed: "Confirmed by Provider",
  declined: "Declined by Provider",
};

export function InquiryLookupClient({
  sites,
  initialRef = "",
}: InquiryLookupClientProps) {
  const [refInput, setRefInput] = useState<string>(initialRef);
  const [lookupLoading, setLookupLoading] = useState<boolean>(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] =
    useState<TripInquiryPublicStatus | null>(null);

  const [localRecords, setLocalRecords] = useState<
    LocalSonadiaInquiryRecord[]
  >([]);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const siteMap = new Map(sites.map((s) => [s.id, s.name]));

  const runLookup = useCallback(async (code: string) => {
    const trimmed = code.trim();
    if (trimmed.length < 6) {
      setLookupError("Enter a valid inquiry reference code (e.g. ISL-...).");
      setLookupResult(null);
      return;
    }

    setLookupLoading(true);
    setLookupError(null);
    setLookupResult(null);

    try {
      const res = await fetch(
        `/api/inquiries?ref=${encodeURIComponent(trimmed)}`,
      );
      const data = (await res.json()) as {
        ok?: boolean;
        inquiry?: TripInquiryPublicStatus;
        message?: string;
      };
      if (res.ok && data.ok && data.inquiry) {
        setLookupResult(data.inquiry);
      } else {
        setLookupError(
          data.message || "No inquiry found for that reference code.",
        );
      }
    } catch {
      setLookupError(
        "Unable to reach the server right now. Check your connection and try again.",
      );
    } finally {
      setLookupLoading(false);
    }
  }, []);

  const refreshAndSyncLocal = useCallback(async (manual = false) => {
    const existing = await loadLocalSonadiaInquiries();
    setLocalRecords(existing);

    const hasPending = existing.some(
      (r) =>
        r.state === "queued_offline" ||
        r.state === "failed" ||
        (manual && r.state === "needs_attention"),
    );
    if (
      hasPending &&
      typeof navigator !== "undefined" &&
      navigator.onLine
    ) {
      const summary = await syncQueuedSonadiaInquiries({ manual });
      const updated = await loadLocalSonadiaInquiries();
      setLocalRecords(updated);
      if (summary.synced > 0) {
        setSyncMessage(
          `Synchronized ${summary.synced} queued inquiry(ies) with the server.`,
        );
      } else if (summary.failed > 0 || summary.needsAttention > 0) {
        setSyncMessage(
          `${summary.failed + summary.needsAttention} inquiry(ies) could not be synchronized yet. Retry is available.`,
        );
      }
    }
  }, []);

  const handleRetrySingle = useCallback(async (idempotencyKey: string) => {
    const summary = await retryLocalInquiry(idempotencyKey);
    const updated = await loadLocalSonadiaInquiries();
    setLocalRecords(updated);
    if (summary.synced > 0) {
      setSyncMessage("Inquiry synchronized successfully.");
    } else {
      setSyncMessage("Retry did not succeed yet. Your inquiry remains saved locally.");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      const existing = await loadLocalSonadiaInquiries();
      if (cancelled) return;
      setLocalRecords(existing);

      const hasPending = existing.some(
        (r) => r.state === "queued_offline" || r.state === "failed",
      );
      if (
        hasPending &&
        typeof navigator !== "undefined" &&
        navigator.onLine
      ) {
        const summary = await syncQueuedSonadiaInquiries();
        const updated = await loadLocalSonadiaInquiries();
        if (cancelled) return;
        setLocalRecords(updated);
        if (summary.synced > 0) {
          setSyncMessage(
            `Submitted ${summary.synced} queued inquiry(ies) to Supabase.`,
          );
        } else if (summary.failed > 0) {
          setSyncMessage(
            `${summary.failed} queued inquiry(ies) could not be submitted yet.`,
          );
        }
      }

      if (initialRef.trim().length >= 6) {
        await runLookup(initialRef);
      }
    }

    void init();

    const handleOnline = () => {
      void refreshAndSyncLocal();
    };
    window.addEventListener("online", handleOnline);
    return () => {
      cancelled = true;
      window.removeEventListener("online", handleOnline);
    };
  }, [initialRef, refreshAndSyncLocal, runLookup]);

  return (
    <div className="space-y-10">
      {/* Reference Code Lookup */}
      <section
        aria-labelledby="lookup-heading"
        className="rounded-3xl border border-border-subtle bg-background p-6 shadow-xs sm:p-8"
      >
        <h2
          id="lookup-heading"
          className="text-xl font-semibold text-foreground"
        >
          Check status by reference code
        </h2>
        <p className="mt-1 text-sm text-foreground/75">
          Only non-private status metadata is returned for your reference code;
          personal contact details are never exposed.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runLookup(refInput);
          }}
          className="mt-5 flex flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="ref-code-input" className="sr-only">
            Inquiry Reference Code
          </label>
          <input
            id="ref-code-input"
            type="text"
            placeholder="e.g. ISL-20261201-A3F9C21B4E8D"
            value={refInput}
            onChange={(e) => setRefInput(e.target.value)}
            className="flex-1 rounded-xl border border-border-subtle bg-background px-4 py-2.5 font-mono text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
          />
          <button
            type="submit"
            disabled={lookupLoading}
            className="rounded-xl bg-forest px-6 py-2.5 text-sm font-medium text-background transition-colors hover:bg-forest/90 disabled:opacity-60"
          >
            {lookupLoading ? "Checking..." : "Check Status"}
          </button>
        </form>

        {lookupError && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-950"
          >
            {lookupError}
          </p>
        )}

        {lookupResult && (
          <div className="mt-5 rounded-2xl border border-emerald/40 bg-surface-soft/70 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-sm font-bold text-forest">
                {lookupResult.reference_code}
              </p>
              <span className="rounded-full bg-forest px-3 py-1 text-xs font-semibold text-background">
                {STATUS_LABELS[lookupResult.status] ?? lookupResult.status}
              </span>
            </div>

            <dl className="mt-4 grid gap-3 text-xs text-foreground/80 sm:grid-cols-4">
              <div>
                <dt className="text-foreground/60">Site</dt>
                <dd className="font-medium text-foreground">
                  {siteMap.get(lookupResult.site_id) ?? "Archived / Historical Site"}
                </dd>
              </div>
              <div>
                <dt className="text-foreground/60">Travel Date</dt>
                <dd className="font-medium text-foreground">
                  {lookupResult.travel_date}
                </dd>
              </div>
              <div>
                <dt className="text-foreground/60">Group Size</dt>
                <dd className="font-medium text-foreground">
                  {lookupResult.visitor_count}
                </dd>
              </div>
              <div>
                <dt className="text-foreground/60">Trip Type</dt>
                <dd className="font-medium capitalize text-foreground">
                  {lookupResult.trip_type}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </section>

      {/* Local Device History & Offline Queue */}
      <section
        aria-labelledby="local-queue-heading"
        className="rounded-3xl border border-border-subtle bg-surface-soft/60 p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="local-queue-heading"
              className="text-xl font-semibold text-foreground"
            >
              This Device&apos;s Saved Inquiries ({localRecords.length})
            </h2>
            <p className="mt-1 text-xs text-foreground/75">
              Stored in IndexedDB on this browser so queued offline inquiries
              survive page reloads.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refreshAndSyncLocal(true)}
            className="rounded-xl border border-forest bg-background px-4 py-2 text-xs font-semibold text-forest hover:bg-forest hover:text-background"
          >
            Sync Queued Inquiries
          </button>
        </div>

        {syncMessage && (
          <p
            role="status"
            className="mt-4 rounded-xl border border-emerald/40 bg-background px-4 py-2.5 text-xs font-medium text-forest"
          >
            {syncMessage}
          </p>
        )}

        {localRecords.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-border-subtle bg-background p-8 text-center">
            <p className="text-sm font-medium text-foreground">
              No inquiries saved on this device yet.
            </p>
            <Link
              href="/plan"
              className="mt-3 inline-flex text-xs font-semibold text-forest underline underline-offset-2"
            >
              Plan a Vespera journey →
            </Link>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {localRecords.map((rec) => (
              <article
                key={rec.idempotencyKey}
                className="rounded-2xl border border-border-subtle bg-background p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {rec.islandName ? `${rec.islandName} · ` : ""}
                      {rec.siteName}
                      {rec.providerName ? ` · ${rec.providerName}` : ""}
                    </p>
                    <p className="text-xs text-foreground/70">
                      Date: {rec.travelDate} · Visitors: {rec.visitorCount} ·{" "}
                      {rec.tripType === "day" ? "Day trip" : "Overnight"}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      rec.state === "submitted"
                        ? "bg-surface-soft text-forest"
                        : rec.state === "queued_offline"
                          ? "bg-amber-100 text-amber-900"
                          : rec.state === "failed" ||
                              rec.state === "needs_attention"
                            ? "bg-red-100 text-red-900"
                            : "bg-slate-100 text-slate-800"
                    }`}
                  >
                    {rec.state === "queued_offline"
                      ? "Saved locally · Queued offline"
                      : rec.state === "submitted"
                        ? "Synchronized · Submitted"
                        : rec.state === "submitting"
                          ? "Synchronizing..."
                          : rec.state === "needs_attention"
                            ? "Needs attention"
                            : "Sync failed · Retry available"}
                  </span>
                </div>

                {rec.referenceCode && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2 text-xs">
                    <span className="font-mono font-semibold text-forest">
                      Ref: {rec.referenceCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setRefInput(rec.referenceCode ?? "");
                        if (rec.referenceCode) void runLookup(rec.referenceCode);
                      }}
                      className="font-semibold text-forest hover:underline"
                    >
                      Check latest server status →
                    </button>
                  </div>
                )}

                {rec.lastError && (
                  <p className="mt-2 text-xs text-red-800">{rec.lastError}</p>
                )}

                {(rec.state === "failed" || rec.state === "queued_offline") && (
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={() => void handleRetrySingle(rec.idempotencyKey)}
                      className="text-xs font-semibold text-forest underline underline-offset-2 hover:text-forest/80"
                    >
                      Retry sync now
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
