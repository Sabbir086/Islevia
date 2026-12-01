"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type {
  DestinationRow,
  DestinationSiteRow,
  IslandRouteRow,
  LocalProviderRow,
  ProviderServiceRow,
  SiteViewRow,
} from "@/lib/supabase";
import {
  classifyInquirySyncHttpOutcome,
  saveLocalSonadiaInquiry,
  type LocalSonadiaInquiryRecord,
} from "@/lib/storage/sonadia-inquiry-store";
import { applyIslandChange, resolveInitialPlanSelection } from "./plan-helpers";

interface VesperaPlanWizardProps {
  islands: readonly DestinationRow[];
  sites: readonly DestinationSiteRow[];
  views: readonly SiteViewRow[];
  routes: readonly IslandRouteRow[];
  providers: readonly LocalProviderRow[];
  services: readonly ProviderServiceRow[];
  initialIslandSlug?: string;
  initialSiteId?: string;
  initialRouteSlug?: string;
  initialProviderId?: string;
}

const STEPS = [
  { id: 1, label: "Destination" },
  { id: 2, label: "Site" },
  { id: 3, label: "Route" },
  { id: 4, label: "Details" },
  { id: 5, label: "Review" },
  { id: 6, label: "Status" },
] as const;

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `idem-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function VesperaPlanWizard({
  islands,
  sites,
  views,
  routes,
  providers,
  services,
  initialIslandSlug,
  initialSiteId,
  initialRouteSlug,
  initialProviderId,
}: VesperaPlanWizardProps) {
  const initialSelection = useMemo(
    () =>
      resolveInitialPlanSelection({
        islands,
        sites,
        routes,
        providers,
        initialIslandSlug,
        initialSiteId,
        initialRouteSlug,
        initialProviderId,
      }),
    [
      initialIslandSlug,
      initialProviderId,
      initialRouteSlug,
      initialSiteId,
      islands,
      providers,
      routes,
      sites,
    ],
  );

  const [step, setStep] = useState<number>(1);
  const [islandId, setIslandId] = useState<string>(initialSelection.islandId);
  const [siteId, setSiteId] = useState<string>(initialSelection.siteId);
  const [viewId, setViewId] = useState<string>(initialSelection.viewId);
  const [routeId, setRouteId] = useState<string>(initialSelection.routeId);
  const [providerId, setProviderId] = useState<string>(
    initialSelection.providerId,
  );

  const [travelDate, setTravelDate] = useState<string>(() => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return tomorrow.toISOString().slice(0, 10);
  });
  const [visitorCount, setVisitorCount] = useState<number>(2);
  const [tripType, setTripType] = useState<"day" | "overnight">("day");
  const [needsBoat, setNeedsBoat] = useState<boolean>(true);
  const [needsCamping, setNeedsCamping] = useState<boolean>(false);
  const [needsAccommodation, setNeedsAccommodation] = useState<boolean>(false);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [visitorName, setVisitorName] = useState<string>("");
  const [visitorPhone, setVisitorPhone] = useState<string>("");
  const [preferredContact, setPreferredContact] = useState<
    "phone" | "whatsapp"
  >("phone");
  const [message, setMessage] = useState<string>("");

  const [stepError, setStepError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [resultRecord, setResultRecord] =
    useState<LocalSonadiaInquiryRecord | null>(null);

  const minDate = getTodayDateString();
  const selectedIsland = islands.find((i) => i.id === islandId) ?? islands[0];
  const islandSites = sites.filter((s) => s.destination_id === islandId);
  const selectedSite =
    islandSites.find((s) => s.id === siteId) ?? islandSites[0];
  const siteViews = views.filter((v) => v.site_id === siteId);
  const islandRoutes = routes.filter((r) => r.destination_id === islandId);
  const selectedRoute =
    islandRoutes.find((r) => r.id === routeId) ?? islandRoutes[0] ?? null;

  const compatibleProviders = useMemo(() => {
    const routeSlugs = new Set(islandRoutes.map((r) => r.slug));
    const siteIds = new Set(islandSites.map((s) => s.id));
    return providers.filter(
      (p) =>
        (p.site_id && siteIds.has(p.site_id)) ||
        (p.route_slugs ?? []).some((slug) => routeSlugs.has(slug)) ||
        p.site_id === null,
    );
  }, [islandRoutes, islandSites, providers]);

  const selectedProvider =
    providers.find((p) => p.id === providerId) ?? null;
  const providerServices = providerId
    ? services.filter((s) => s.provider_id === providerId)
    : [];

  function handleSelectIsland(newIslandId: string) {
    const next = applyIslandChange({
      newIslandId,
      sites,
      routes,
      providers,
      currentProviderId: providerId,
    });
    setIslandId(next.islandId);
    setSiteId(next.siteId);
    setViewId(next.viewId);
    setRouteId(next.routeId);
    setProviderId(next.providerId);
    setSelectedServices([]);
    setStepError(null);
  }

  function toggleService(name: string) {
    setSelectedServices((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name],
    );
  }

  function validateJourneyStep(): string | null {
    if (!siteId) return "Please select a landing site on your chosen island.";
    if (!travelDate || travelDate < minDate) {
      return "Travel date must be today or in the future.";
    }
    if (!Number.isInteger(visitorCount) || visitorCount < 1 || visitorCount > 100) {
      return "Group size must be a whole number between 1 and 100.";
    }
    if (visitorName.trim().length < 2) {
      return "Please enter your name (at least 2 characters).";
    }
    if (visitorPhone.trim().length < 6) {
      return "Please enter a contact number (at least 6 characters).";
    }
    return null;
  }

  function handleNext() {
    setStepError(null);
    if (step === 1 && !islandId) {
      setStepError("Please choose a Vespera island.");
      return;
    }
    if (step === 2 && !siteId) {
      setStepError("Please choose a landing zone on this island.");
      return;
    }
    if (step === 4) {
      const err = validateJourneyStep();
      if (err) {
        setStepError(err);
        return;
      }
    }
    setStep((prev) => Math.min(5, prev + 1));
  }

  async function handleSubmit() {
    if (isSubmitting) return;
    const err = validateJourneyStep();
    if (err) {
      setStepError(err);
      setStep(4);
      return;
    }

    setStepError(null);
    setIsSubmitting(true);

    const nowIso = new Date().toISOString();
    const idempotencyKey = createIdempotencyKey();
    const serviceTags = Array.from(
      new Set([
        ...selectedServices,
        ...(needsBoat ? ["boat_crossing"] : []),
        ...(needsCamping ? ["camping"] : []),
        ...(needsAccommodation ? ["accommodation"] : []),
        ...(selectedRoute ? [`route:${selectedRoute.slug}`] : []),
      ]),
    );

    const baseRecord: LocalSonadiaInquiryRecord = {
      idempotencyKey,
      referenceCode: null,
      islandSlug: selectedIsland?.slug ?? null,
      islandName: selectedIsland?.name ?? null,
      siteId,
      siteName: selectedSite?.name ?? "Vespera Site",
      viewId: viewId || null,
      providerId: providerId || null,
      providerName: selectedProvider?.business_name ?? null,
      travelDate,
      visitorCount,
      tripType,
      requestedServices: serviceTags,
      needsBoat,
      needsCamping,
      needsAccommodation,
      visitorName: visitorName.trim(),
      visitorPhone: visitorPhone.trim(),
      preferredContact,
      message: message.trim() || null,
      state: "queued_offline",
      lastError: null,
      attempts: 0,
      lastAttemptAt: null,
      nextRetryAt: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const online =
      typeof navigator !== "undefined" ? navigator.onLine : true;

    if (!online) {
      await saveLocalSonadiaInquiry(baseRecord);
      setResultRecord(baseRecord);
      setStep(6);
      setIsSubmitting(false);
      return;
    }

    await saveLocalSonadiaInquiry({
      ...baseRecord,
      state: "submitting",
      attempts: 1,
      lastAttemptAt: nowIso,
    });

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          siteId,
          viewId: baseRecord.viewId,
          providerId: baseRecord.providerId,
          travelDate,
          visitorCount,
          tripType,
          requestedServices: serviceTags,
          needsBoat,
          needsCamping,
          needsAccommodation,
          visitorName: baseRecord.visitorName,
          visitorPhone: baseRecord.visitorPhone,
          preferredContact,
          message: baseRecord.message,
        }),
      });

      const payload = (await res.json()) as {
        ok?: boolean;
        referenceCode?: string;
        message?: string;
        errors?: string[];
      };

      const outcome = classifyInquirySyncHttpOutcome(res.status, payload);
      const finalRecord: LocalSonadiaInquiryRecord = {
        ...baseRecord,
        referenceCode: outcome.referenceCode,
        state: outcome.nextState,
        lastError: outcome.errorMessage,
        attempts: 1,
        lastAttemptAt: nowIso,
        updatedAt: new Date().toISOString(),
      };
      await saveLocalSonadiaInquiry(finalRecord);
      setResultRecord(finalRecord);
      setStep(6);
    } catch {
      const failedRecord: LocalSonadiaInquiryRecord = {
        ...baseRecord,
        state: "failed",
        lastError: "Could not reach the server. Saved locally for retry.",
        attempts: 1,
        lastAttemptAt: nowIso,
        updatedAt: new Date().toISOString(),
      };
      await saveLocalSonadiaInquiry(failedRecord);
      setResultRecord(failedRecord);
      setStep(6);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Progress Stepper */}
      <nav aria-label="Trip planner steps">
        <ol className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {STEPS.map((item) => {
            const isCurrent = step === item.id;
            const isComplete = step > item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  disabled={item.id === 6 && !resultRecord}
                  onClick={() => {
                    if (item.id < 6) {
                      setStepError(null);
                      setStep(item.id);
                    }
                  }}
                  className={`flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    isCurrent
                      ? "border-forest bg-forest text-white"
                      : isComplete
                        ? "border-emerald/40 bg-surface-soft text-forest"
                        : "border-border-subtle bg-background text-foreground/60"
                  }`}
                >
                  <span>{item.id}.</span>
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {stepError && (
        <p
          role="alert"
          className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-900"
        >
          {stepError}
        </p>
      )}

      {/* Step 1: Island */}
      {step === 1 && (
        <section className="rounded-3xl border border-border-subtle bg-background p-6 shadow-xs sm:p-8">
          <h2 className="text-xl font-bold text-foreground">
            Step 1 — Choose your Vespera destination
          </h2>
          <p className="mt-1 text-xs text-foreground/75">
            All four islands are fictional demo destinations. Changing your
            island updates available sites and routes automatically.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {islands.map((island) => {
              const selected = island.id === islandId;
              return (
                <button
                  key={island.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleSelectIsland(island.id)}
                  className={`rounded-2xl border p-4 text-left transition-all ${
                    selected
                      ? "border-forest bg-surface-soft ring-2 ring-forest/20"
                      : "border-border-subtle bg-background hover:border-forest/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-bold text-foreground">
                      {island.name}
                    </span>
                    <span className="rounded-full bg-background px-2.5 py-0.5 text-[11px] font-semibold text-forest">
                      Fictional Demo
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-foreground/75">
                    {island.summary}
                  </p>
                </button>
              );
            })}
          </div>
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              className="rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest/90"
            >
              Continue to Site →
            </button>
          </div>
        </section>
      )}

      {/* Step 2: Site & Highlight */}
      {step === 2 && (
        <section className="rounded-3xl border border-border-subtle bg-background p-6 shadow-xs sm:p-8">
          <h2 className="text-xl font-bold text-foreground">
            Step 2 — Select a landing site on {selectedIsland?.name}
          </h2>
          <p className="mt-1 text-xs text-foreground/75">
            Only published sites belonging to {selectedIsland?.name} are shown.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {islandSites.map((site) => {
              const selected = site.id === siteId;
              return (
                <button
                  key={site.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setSiteId(site.id);
                    setViewId("");
                  }}
                  className={`rounded-2xl border p-4 text-left transition-all ${
                    selected
                      ? "border-forest bg-surface-soft ring-2 ring-forest/20"
                      : "border-border-subtle bg-background hover:border-forest/40"
                  }`}
                >
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-forest">
                    {site.direction} Zone
                  </span>
                  <h3 className="mt-1 text-sm font-bold text-foreground">
                    {site.name}
                  </h3>
                  <p className="mt-1 text-xs text-foreground/75">
                    {site.short_description}
                  </p>
                </button>
              );
            })}
          </div>

          {siteViews.length > 0 && (
            <div className="mt-5">
              <label
                htmlFor="plan-view-select"
                className="block text-xs font-semibold text-foreground"
              >
                Optional ecosystem highlight
              </label>
              <select
                id="plan-view-select"
                value={viewId}
                onChange={(e) => setViewId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3 py-2 text-sm text-foreground"
              >
                <option value="">No specific highlight</option>
                {siteViews.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.category.replace("_", " ")})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="mt-6 flex justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-full border border-border-subtle px-5 py-2 text-xs font-semibold text-foreground hover:bg-surface-soft"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest/90"
            >
              Continue to Route →
            </button>
          </div>
        </section>
      )}

      {/* Step 3: Route & Optional Demo Operator */}
      {step === 3 && (
        <section className="rounded-3xl border border-border-subtle bg-background p-6 shadow-xs sm:p-8">
          <h2 className="text-xl font-bold text-foreground">
            Step 3 — Choose route &amp; optional simulated operator
          </h2>
          <p className="mt-1 text-xs text-foreground/75">
            Routes are associated at the island destination level. Demo
            operators are simulated only.
          </p>

          <div className="mt-5 space-y-3">
            {islandRoutes.map((route) => {
              const selected = route.id === routeId;
              return (
                <button
                  key={route.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setRouteId(route.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition-all ${
                    selected
                      ? "border-forest bg-surface-soft ring-2 ring-forest/20"
                      : "border-border-subtle bg-background hover:border-forest/40"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-foreground">
                      {route.name}
                    </span>
                    <span className="text-xs font-semibold text-forest">
                      ~{route.duration_minutes} min (Simulated)
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-foreground/75">
                    Stops: {route.stop_names.join(" → ")}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-6">
            <label
              htmlFor="plan-provider-select"
              className="block text-xs font-semibold text-foreground"
            >
              Optional simulated demo operator
            </label>
            <select
              id="plan-provider-select"
              value={providerId}
              onChange={(e) => {
                setProviderId(e.target.value);
                setSelectedServices([]);
              }}
              className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3 py-2 text-sm text-foreground"
            >
              <option value="">General inquiry (no operator preselected)</option>
              {compatibleProviders.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.business_name} (Simulated)
                </option>
              ))}
            </select>
          </div>

          {providerServices.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {providerServices.map((svc) => {
                const active = selectedServices.includes(svc.service_name);
                return (
                  <button
                    key={svc.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleService(svc.service_name)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      active
                        ? "bg-forest text-white"
                        : "border border-border-subtle bg-surface-soft text-forest"
                    }`}
                  >
                    {svc.service_name}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-6 flex justify-between">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="rounded-full border border-border-subtle px-5 py-2 text-xs font-semibold text-foreground hover:bg-surface-soft"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest/90"
            >
              Continue to Details →
            </button>
          </div>
        </section>
      )}

      {/* Step 4: Journey Details */}
      {step === 4 && (
        <section className="rounded-3xl border border-border-subtle bg-background p-6 shadow-xs sm:p-8">
          <h2 className="text-xl font-bold text-foreground">
            Step 4 — Journey &amp; contact details
          </h2>
          <p className="mt-1 text-xs text-foreground/75">
            Password-free inquiry. Only fields validated by the inquiry API are
            collected.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="plan-travel-date"
                className="block text-xs font-semibold text-foreground"
              >
                Travel Date
              </label>
              <input
                id="plan-travel-date"
                type="date"
                min={minDate}
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>

            <div>
              <label
                htmlFor="plan-visitor-count"
                className="block text-xs font-semibold text-foreground"
              >
                Group Size (1–100)
              </label>
              <input
                id="plan-visitor-count"
                type="number"
                min={1}
                max={100}
                value={visitorCount}
                onChange={(e) =>
                  setVisitorCount(Number.parseInt(e.target.value || "1", 10))
                }
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-foreground">
                Trip Type
              </span>
              <div className="mt-1.5 flex gap-2">
                {(["day", "overnight"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={tripType === t}
                    onClick={() => setTripType(t)}
                    className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold capitalize ${
                      tripType === t
                        ? "border-forest bg-forest text-white"
                        : "border-border-subtle bg-background text-foreground"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-foreground">
                Requested Needs
              </span>
              <div className="mt-2 flex flex-wrap gap-3 text-xs">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={needsBoat}
                    onChange={(e) => setNeedsBoat(e.target.checked)}
                  />
                  Boat
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={needsCamping}
                    onChange={(e) => setNeedsCamping(e.target.checked)}
                  />
                  Camping
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={needsAccommodation}
                    onChange={(e) => setNeedsAccommodation(e.target.checked)}
                  />
                  Stay
                </label>
              </div>
            </div>

            <div>
              <label
                htmlFor="plan-visitor-name"
                className="block text-xs font-semibold text-foreground"
              >
                Your Name
              </label>
              <input
                id="plan-visitor-name"
                type="text"
                placeholder="e.g. Amina Rahman"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>

            <div>
              <label
                htmlFor="plan-visitor-phone"
                className="block text-xs font-semibold text-foreground"
              >
                Contact Phone / WhatsApp
              </label>
              <input
                id="plan-visitor-phone"
                type="tel"
                placeholder="e.g. +8801700000000"
                value={visitorPhone}
                onChange={(e) => setVisitorPhone(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>

            <div>
              <label
                htmlFor="plan-preferred-contact"
                className="block text-xs font-semibold text-foreground"
              >
                Preferred Contact
              </label>
              <select
                id="plan-preferred-contact"
                value={preferredContact}
                onChange={(e) =>
                  setPreferredContact(e.target.value as "phone" | "whatsapp")
                }
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3 py-2 text-sm text-foreground"
              >
                <option value="phone">Phone</option>
                <option value="whatsapp">WhatsApp</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="plan-message"
                className="block text-xs font-semibold text-foreground"
              >
                Optional Note
              </label>
              <input
                id="plan-message"
                type="text"
                placeholder="Optional timing or itinerary notes"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-between">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="rounded-full border border-border-subtle px-5 py-2 text-xs font-semibold text-foreground hover:bg-surface-soft"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest/90"
            >
              Review Inquiry →
            </button>
          </div>
        </section>
      )}

      {/* Step 5: Review */}
      {step === 5 && (
        <section className="rounded-3xl border border-border-subtle bg-background p-6 shadow-xs sm:p-8">
          <h2 className="text-xl font-bold text-foreground">
            Step 5 — Review your Vespera inquiry
          </h2>

          <div
            role="note"
            className="mt-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950"
          >
            <strong>Simulated Demo Notice:</strong> Submitting creates a demo
            trip inquiry in Islevia; it does not confirm a real-world boat
            booking.
          </div>

          <dl className="mt-5 grid gap-4 rounded-2xl border border-border-subtle bg-surface-soft/50 p-5 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-foreground/60">Island</dt>
              <dd className="font-semibold text-foreground">
                {selectedIsland?.name} (Fictional)
              </dd>
            </div>
            <div>
              <dt className="text-foreground/60">Landing Site</dt>
              <dd className="font-semibold text-foreground">
                {selectedSite?.name}
              </dd>
            </div>
            <div>
              <dt className="text-foreground/60">Selected Route</dt>
              <dd className="font-semibold text-foreground">
                {selectedRoute
                  ? `${selectedRoute.name} (~${selectedRoute.duration_minutes} min)`
                  : "No route selected"}
              </dd>
            </div>
            <div>
              <dt className="text-foreground/60">Simulated Operator</dt>
              <dd className="font-semibold text-foreground">
                {selectedProvider?.business_name ?? "General inquiry"}
              </dd>
            </div>
            <div>
              <dt className="text-foreground/60">Date &amp; Group</dt>
              <dd className="font-semibold text-foreground">
                {travelDate} · {visitorCount} visitor(s) · {tripType}
              </dd>
            </div>
            <div>
              <dt className="text-foreground/60">Contact</dt>
              <dd className="font-semibold text-foreground">
                {visitorName} · {visitorPhone} ({preferredContact})
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex justify-between">
            <button
              type="button"
              onClick={() => setStep(4)}
              className="rounded-full border border-border-subtle px-5 py-2 text-xs font-semibold text-foreground hover:bg-surface-soft"
            >
              ← Edit Details
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void handleSubmit()}
              className="rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest/90 disabled:opacity-60"
            >
              {isSubmitting ? "Submitting..." : "Submit Inquiry →"}
            </button>
          </div>
        </section>
      )}

      {/* Step 6: Confirmation / Offline Queue Result */}
      {step === 6 && resultRecord && (
        <section className="rounded-3xl border border-border-subtle bg-background p-6 shadow-xs sm:p-8">
          {resultRecord.state === "submitted" && resultRecord.referenceCode ? (
            <div className="space-y-4">
              <span className="inline-flex rounded-full bg-surface-soft px-3 py-1 text-xs font-semibold text-forest">
                Server Confirmed · Submitted
              </span>
              <h2 className="text-2xl font-bold text-foreground">
                Inquiry submitted successfully
              </h2>
              <p className="text-sm text-foreground/80">
                Your server-generated inquiry reference code is:
              </p>
              <p className="inline-block rounded-2xl border border-forest/30 bg-surface-soft px-4 py-2 font-mono text-lg font-bold text-forest">
                {resultRecord.referenceCode}
              </p>
              <p className="text-xs text-foreground/70">
                This records your inquiry as <strong>submitted</strong> for
                review; it is not an operator booking confirmation.
              </p>
              <div className="pt-2">
                <Link
                  href={`/requests?ref=${resultRecord.referenceCode}`}
                  className="inline-flex rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest/90"
                >
                  Track Inquiry Status →
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                {resultRecord.state === "queued_offline"
                  ? "Saved Locally · Pending Synchronization"
                  : resultRecord.state === "needs_attention"
                    ? "Needs Attention"
                    : "Saved Locally · Retry Available"}
              </span>
              <h2 className="text-2xl font-bold text-foreground">
                {resultRecord.state === "queued_offline"
                  ? "Inquiry saved locally on this device"
                  : "Inquiry could not be confirmed by the server yet"}
              </h2>
              <p className="text-sm text-foreground/80">
                {resultRecord.lastError ??
                  "You are currently offline. Your inquiry is safely queued in IndexedDB and will synchronize automatically when connectivity returns."}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/requests"
                  className="inline-flex rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest/90"
                >
                  Manage &amp; Sync in My Requests →
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setResultRecord(null);
                    setStep(5);
                  }}
                  className="rounded-full border border-border-subtle px-5 py-2.5 text-xs font-semibold text-foreground hover:bg-surface-soft"
                >
                  Back to Review
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
