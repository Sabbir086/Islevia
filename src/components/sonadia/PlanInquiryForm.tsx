"use client";

import { useState } from "react";
import Link from "next/link";
import type {
  DestinationSiteRow,
  LocalProviderRow,
  ProviderServiceRow,
  SiteViewRow,
} from "@/lib/supabase";
import {
  saveLocalSonadiaInquiry,
  type LocalSonadiaInquiryRecord,
} from "@/lib/storage/sonadia-inquiry-store";

interface PlanInquiryFormProps {
  sites: readonly DestinationSiteRow[];
  views: readonly SiteViewRow[];
  providers: readonly LocalProviderRow[];
  services: readonly ProviderServiceRow[];
  initialSiteId?: string;
  initialProviderId?: string;
}

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `idem-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function PlanInquiryForm({
  sites,
  views,
  providers,
  services,
  initialSiteId,
  initialProviderId,
}: PlanInquiryFormProps) {
  const defaultSiteId =
    sites.find((s) => s.id === initialSiteId)?.id ?? sites[0]?.id ?? "";
  const defaultProviderId =
    providers.find((p) => p.id === initialProviderId)?.id ?? "";

  const [siteId, setSiteId] = useState<string>(defaultSiteId);
  const [viewId, setViewId] = useState<string>("");
  const [providerId, setProviderId] = useState<string>(defaultProviderId);
  const [travelDate, setTravelDate] = useState<string>(() => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return tomorrow.toISOString().slice(0, 10);
  });
  const [visitorCount, setVisitorCount] = useState<number>(2);
  const [tripType, setTripType] = useState<"day" | "overnight">("day");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [needsBoat, setNeedsBoat] = useState<boolean>(true);
  const [needsCamping, setNeedsCamping] = useState<boolean>(false);
  const [needsAccommodation, setNeedsAccommodation] = useState<boolean>(false);
  const [visitorName, setVisitorName] = useState<string>("");
  const [visitorPhone, setVisitorPhone] = useState<string>("");
  const [preferredContact, setPreferredContact] = useState<
    "phone" | "whatsapp"
  >("phone");
  const [message, setMessage] = useState<string>("");

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] =
    useState<LocalSonadiaInquiryRecord | null>(null);

  const minDate = getTodayDateString();
  const siteViews = views.filter((v) => v.site_id === siteId);
  const siteProviders = providers.filter(
    (p) => p.site_id === siteId || p.site_id === null,
  );
  const providerServices = providerId
    ? services.filter((s) => s.provider_id === providerId)
    : [];

  const selectedSite = sites.find((s) => s.id === siteId) ?? sites[0];
  const selectedProvider =
    providers.find((p) => p.id === providerId) ?? null;

  function toggleService(serviceName: string) {
    setSelectedServices((prev) =>
      prev.includes(serviceName)
        ? prev.filter((item) => item !== serviceName)
        : [...prev, serviceName],
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);

    if (!siteId) {
      setSubmitError("Please select a Sonadia directional site.");
      return;
    }
    if (!travelDate || travelDate < minDate) {
      setSubmitError("Please select a valid travel date (today or later).");
      return;
    }
    if (!Number.isInteger(visitorCount) || visitorCount < 1 || visitorCount > 100) {
      setSubmitError("Group size must be between 1 and 100 visitors.");
      return;
    }
    if (visitorName.trim().length < 2) {
      setSubmitError("Please enter your name (at least 2 characters).");
      return;
    }
    if (visitorPhone.trim().length < 6) {
      setSubmitError("Please enter a valid phone or WhatsApp number.");
      return;
    }

    setIsSubmitting(true);
    const nowIso = new Date().toISOString();
    const idempotencyKey = createIdempotencyKey();

    const baseRecord: LocalSonadiaInquiryRecord = {
      idempotencyKey,
      referenceCode: null,
      siteId,
      siteName: selectedSite?.name ?? "Sonadia Site",
      viewId: viewId || null,
      providerId: providerId || null,
      providerName: selectedProvider?.business_name ?? null,
      travelDate,
      visitorCount,
      tripType,
      requestedServices: selectedServices,
      needsBoat,
      needsCamping,
      needsAccommodation,
      visitorName: visitorName.trim(),
      visitorPhone: visitorPhone.trim(),
      preferredContact,
      message: message.trim() || null,
      state: "queued_offline",
      lastError: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const isOnline = typeof navigator !== "undefined" ? navigator.onLine : true;

    if (!isOnline) {
      await saveLocalSonadiaInquiry(baseRecord);
      setSubmittedRecord(baseRecord);
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          siteId,
          viewId: viewId || null,
          providerId: providerId || null,
          travelDate,
          visitorCount,
          tripType,
          requestedServices: selectedServices,
          needsBoat,
          needsCamping,
          needsAccommodation,
          visitorName: visitorName.trim(),
          visitorPhone: visitorPhone.trim(),
          preferredContact,
          message: message.trim() || null,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        referenceCode?: string;
        message?: string;
        errors?: string[];
      };

      if (response.ok && payload.ok && payload.referenceCode) {
        const saved: LocalSonadiaInquiryRecord = {
          ...baseRecord,
          referenceCode: payload.referenceCode,
          state: "submitted",
          updatedAt: new Date().toISOString(),
        };
        await saveLocalSonadiaInquiry(saved);
        setSubmittedRecord(saved);
      } else {
        const errorText =
          payload.message ||
          payload.errors?.[0] ||
          "Could not submit inquiry right now.";
        setSubmitError(errorText);
      }
    } catch {
      await saveLocalSonadiaInquiry(baseRecord);
      setSubmittedRecord(baseRecord);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (submittedRecord) {
    const isQueued = submittedRecord.state === "queued_offline";

    return (
      <div className="rounded-3xl border border-border-subtle bg-surface-soft/80 p-6 sm:p-8">
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
            isQueued
              ? "bg-amber-100 text-amber-900"
              : "bg-forest text-background"
          }`}
        >
          {isQueued ? "Queued offline" : "Inquiry Submitted"}
        </span>

        <h2 className="mt-4 text-2xl font-semibold text-foreground">
          {isQueued
            ? "Saved on this device while offline"
            : "Your Sonadia inquiry has been recorded"}
        </h2>

        {submittedRecord.referenceCode && (
          <div className="mt-4 rounded-2xl border border-forest/30 bg-background p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-foreground/70">
              Your Inquiry Reference Code
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-forest">
              {submittedRecord.referenceCode}
            </p>
            <p className="mt-1 text-xs text-foreground/75">
              Save this reference code to check status updates on the My
              Requests page.
            </p>
          </div>
        )}

        <p className="mt-4 text-sm leading-relaxed text-foreground/80">
          {isQueued
            ? "You are currently offline. Your inquiry is stored safely in this browser's IndexedDB queue and will submit to Supabase when connectivity returns."
            : "This is an inquiry/quote request—it is not a confirmed booking until the relevant local provider confirms availability."}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={
              submittedRecord.referenceCode
                ? `/requests?ref=${encodeURIComponent(submittedRecord.referenceCode)}`
                : "/requests"
            }
            className="rounded-xl bg-forest px-5 py-2.5 text-sm font-medium text-background hover:bg-forest/90"
          >
            Track Inquiry Status →
          </Link>
          <button
            type="button"
            onClick={() => {
              setSubmittedRecord(null);
              setMessage("");
            }}
            className="rounded-xl border border-border-subtle bg-background px-5 py-2.5 text-sm font-medium text-foreground hover:bg-surface-soft"
          >
            Submit Another Inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="grid gap-8 lg:grid-cols-12"
    >
      <div className="space-y-6 rounded-3xl border border-border-subtle bg-background p-5 sm:p-8 lg:col-span-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="plan-site"
              className="block text-sm font-medium text-foreground"
            >
              Sonadia directional site
            </label>
            <select
              id="plan-site"
              value={siteId}
              onChange={(e) => {
                setSiteId(e.target.value);
                setViewId("");
              }}
              className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
            >
              {sites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name} ({site.direction})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="plan-provider"
              className="block text-sm font-medium text-foreground"
            >
              Local provider / boat operator
            </label>
            <select
              id="plan-provider"
              value={providerId}
              onChange={(e) => {
                setProviderId(e.target.value);
                setSelectedServices([]);
              }}
              className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
            >
              <option value="">General site inquiry (no specific provider)</option>
              {siteProviders.map((prov) => (
                <option key={prov.id} value={prov.id}>
                  {prov.business_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {siteViews.length > 0 && (
          <div>
            <label
              htmlFor="plan-view"
              className="block text-sm font-medium text-foreground"
            >
              View / attraction of interest (optional)
            </label>
            <select
              id="plan-view"
              value={viewId}
              onChange={(e) => setViewId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
            >
              <option value="">Any attraction on this side</option>
              {siteViews.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.category} view)
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="plan-date"
              className="block text-sm font-medium text-foreground"
            >
              Travel date
            </label>
            <input
              id="plan-date"
              type="date"
              min={minDate}
              required
              value={travelDate}
              onChange={(e) => setTravelDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
            />
          </div>

          <div>
            <label
              htmlFor="plan-count"
              className="block text-sm font-medium text-foreground"
            >
              Number of visitors
            </label>
            <input
              id="plan-count"
              type="number"
              min={1}
              max={100}
              required
              value={Number.isNaN(visitorCount) ? "" : visitorCount}
              onChange={(e) => {
                const parsed = Number.parseInt(e.target.value, 10);
                setVisitorCount(Number.isNaN(parsed) ? 0 : parsed);
              }}
              className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-foreground">
              Trip plan
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {(["day", "overnight"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={tripType === t}
                  onClick={() => setTripType(t)}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-semibold capitalize transition-colors ${
                    tripType === t
                      ? "border-forest bg-forest text-background"
                      : "border-border-subtle bg-surface-soft text-foreground"
                  }`}
                >
                  {t === "day" ? "Day trip" : "Overnight"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Service Requirements */}
        <fieldset className="space-y-3 border-t border-border-subtle pt-5">
          <legend className="text-sm font-medium text-foreground">
            Inquiry requirements (subject to local provider availability)
          </legend>
          <div className="flex flex-wrap gap-3">
            <label className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface-soft/60 px-3.5 py-2 text-xs font-medium text-foreground">
              <input
                type="checkbox"
                checked={needsBoat}
                onChange={(e) => setNeedsBoat(e.target.checked)}
                className="h-4 w-4 accent-forest"
              />
              Boat crossing needed
            </label>
            <label className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface-soft/60 px-3.5 py-2 text-xs font-medium text-foreground">
              <input
                type="checkbox"
                checked={needsCamping}
                onChange={(e) => setNeedsCamping(e.target.checked)}
                className="h-4 w-4 accent-forest"
              />
              Tent / camping inquiry
            </label>
            <label className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface-soft/60 px-3.5 py-2 text-xs font-medium text-foreground">
              <input
                type="checkbox"
                checked={needsAccommodation}
                onChange={(e) => setNeedsAccommodation(e.target.checked)}
                className="h-4 w-4 accent-forest"
              />
              Accommodation inquiry
            </label>
          </div>

          {providerServices.length > 0 && (
            <div className="pt-2">
              <p className="text-xs font-medium text-foreground/75">
                Verified services offered by {selectedProvider?.business_name}:
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {providerServices.map((srv) => (
                  <label
                    key={srv.id}
                    className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-background px-3 py-1.5 text-xs text-foreground"
                  >
                    <input
                      type="checkbox"
                      checked={selectedServices.includes(srv.service_name)}
                      onChange={() => toggleService(srv.service_name)}
                      className="h-3.5 w-3.5 accent-forest"
                    />
                    {srv.service_name}
                  </label>
                ))}
              </div>
            </div>
          )}
        </fieldset>

        {/* Visitor Contact Details (No login required) */}
        <div className="grid gap-5 border-t border-border-subtle pt-5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="plan-name"
              className="block text-sm font-medium text-foreground"
            >
              Your name
            </label>
            <input
              id="plan-name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              placeholder="Full name"
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
            />
          </div>

          <div>
            <label
              htmlFor="plan-phone"
              className="block text-sm font-medium text-foreground"
            >
              Phone / WhatsApp number
            </label>
            <input
              id="plan-phone"
              type="tel"
              required
              minLength={6}
              maxLength={30}
              placeholder="+880..."
              value={visitorPhone}
              onChange={(e) => setVisitorPhone(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
            />
          </div>

          <div>
            <label
              htmlFor="plan-contact-pref"
              className="block text-sm font-medium text-foreground"
            >
              Preferred contact
            </label>
            <select
              id="plan-contact-pref"
              value={preferredContact}
              onChange={(e) =>
                setPreferredContact(e.target.value as "phone" | "whatsapp")
              }
              className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
            >
              <option value="phone">Phone Call</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="plan-message"
            className="block text-sm font-medium text-foreground"
          >
            Additional message or quote request (optional)
          </label>
          <textarea
            id="plan-message"
            rows={3}
            maxLength={1000}
            placeholder="Share timing preferences, pickup questions, or special requests..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-forest"
          />
        </div>

        {submitError && (
          <p
            role="alert"
            className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-900"
          >
            {submitError}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-forest px-6 py-3.5 text-sm font-semibold text-background transition-colors hover:bg-forest/90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          {isSubmitting ? "Submitting Inquiry..." : "Submit Trip Inquiry"}
        </button>
      </div>

      {/* Summary Sidebar */}
      <aside className="space-y-4 lg:col-span-4">
        <div className="rounded-3xl border border-border-subtle bg-surface-soft/80 p-6">
          <h2 className="text-base font-semibold text-foreground">
            Inquiry Summary
          </h2>
          <dl className="mt-4 space-y-3 border-t border-border-subtle pt-4 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-foreground/70">Destination</dt>
              <dd className="font-medium text-foreground">Sonadia Island</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-foreground/70">Site</dt>
              <dd className="font-medium text-foreground">
                {selectedSite?.name ?? "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-foreground/70">Provider</dt>
              <dd className="text-right font-medium text-foreground">
                {selectedProvider?.business_name ?? "General Inquiry"}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-foreground/70">Date</dt>
              <dd className="font-medium text-foreground">{travelDate}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-foreground/70">Group</dt>
              <dd className="font-medium text-foreground">
                {visitorCount} {visitorCount === 1 ? "visitor" : "visitors"}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-foreground/70">Plan</dt>
              <dd className="font-medium text-foreground">
                {tripType === "day" ? "Day trip" : "Overnight"}
              </dd>
            </div>
          </dl>

          <p className="mt-5 border-t border-border-subtle pt-4 text-xs leading-relaxed text-foreground/70">
            No login required. Submitting creates an inquiry record—not a
            confirmed booking. Your contact details are never exposed publicly.
          </p>
        </div>
      </aside>
    </form>
  );
}
