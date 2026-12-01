"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  buildIslandConditionReading,
  ISLANDS,
  OPERATORS,
  ROUTES,
  type ConditionScenarioId,
  type IslandId,
  type OperatorId,
  type RouteId,
} from "@/data";
import { evaluateAdvisory } from "@/domain/advisory";
import {
  createBoatRequest,
  decideBoatRequest,
  type BoatRequest,
  type DemoRole,
} from "@/domain/requests";
import {
  loadDemoSession,
  saveDemoSession,
} from "@/lib/storage/request-storage";
import {
  loadCachedSnapshotMeta,
  loadDurableRequests,
  saveCachedSnapshotMeta,
  saveDurableRequest,
} from "@/lib/storage/indexeddb";
import {
  enqueueOfflineRequest,
  runLocalQueueSync,
} from "@/lib/offline/queue-processor";
import { registerServiceWorker } from "@/lib/offline/sw-register";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { HeroSection } from "@/components/islands/HeroSection";
import { FeaturedIslandsSection } from "@/components/islands/FeaturedIslandsSection";
import {
  TripPlannerSection,
  type TripType,
} from "@/components/trip-planner/TripPlannerSection";
import { ConditionsAdvisorySection } from "@/components/conditions/ConditionsAdvisorySection";
import { RoutePreviewSection } from "@/components/routes/RoutePreviewSection";
import { MyRequestsSection } from "@/components/requests/MyRequestsSection";
import { OperatorWorkspace } from "@/components/operator/OperatorWorkspace";

const INITIAL_BASELINE_ISO = "2026-11-30T12:00:00.000Z";
const INITIAL_TRAVEL_DATE = "2026-12-01";
const INITIAL_MIN_DATE = "2026-11-30";

export function VisitorExperience() {
  const [role, setRole] = useState<DemoRole>("visitor");
  const [activeOperatorId, setActiveOperatorId] = useState<OperatorId>(
    OPERATORS[0].id,
  );
  const [requests, setRequests] = useState<BoatRequest[]>([]);
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [lastCachedAt, setLastCachedAt] = useState<string | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const applySwUpdateRef = useRef<(() => void) | null>(null);
  const [swUpdateAvailable, setSwUpdateAvailable] = useState<boolean>(false);

  const [selectedIslandId, setSelectedIslandId] =
    useState<IslandId>("island-niltir");
  const [selectedRouteId, setSelectedRouteId] =
    useState<RouteId>("route-haven-niltir");
  const [selectedOperatorId, setSelectedOperatorId] = useState<OperatorId>(
    OPERATORS[0].id,
  );
  const [travelDate, setTravelDate] = useState<string>(INITIAL_TRAVEL_DATE);
  const [minDate] = useState<string>(INITIAL_MIN_DATE);
  const [groupSize, setGroupSize] = useState<number>(2);
  const [tripType, setTripType] = useState<TripType>("day");
  const [scenarioId, setScenarioId] = useState<ConditionScenarioId>("calm");
  const [evaluatedNow, setEvaluatedNow] = useState<Date>(
    () => new Date(INITIAL_BASELINE_ISO),
  );

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [lastSubmittedRequest, setLastSubmittedRequest] =
    useState<BoatRequest | null>(null);
  const [operatorFeedback, setOperatorFeedback] = useState<string | null>(null);

  const performQueueSync = useCallback(async () => {
    const summary = await runLocalQueueSync(new Date());
    if (summary.processedCount > 0) {
      setRequests([...summary.updatedRequests]);
      if (summary.syncedCount > 0 && summary.failedCount === 0) {
        setSyncNotice(
          `Local demo sync complete — ${summary.syncedCount} queued request(s) added to this device's operator inbox. This prototype does not send requests to real boat operators or sync between devices.`,
        );
      } else if (summary.failedCount > 0) {
        setSyncNotice(
          `Local demo sync finished with ${summary.failedCount} failed item(s). Review My Requests to retry.`,
        );
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    registerServiceWorker({
      onUpdateAvailable: (applyUpdate) => {
        if (!cancelled) {
          applySwUpdateRef.current = applyUpdate;
          setSwUpdateAvailable(true);
        }
      },
    });

    async function hydrateOfflineState() {
      const onlineNow =
        typeof navigator !== "undefined" ? navigator.onLine : true;
      const [durableRequests, session, snapshotMeta] = await Promise.all([
        loadDurableRequests(),
        Promise.resolve(loadDemoSession()),
        loadCachedSnapshotMeta(),
      ]);

      if (cancelled) {
        return;
      }

      setIsOnline(onlineNow);
      setRequests(durableRequests);
      setRole(session.role);
      setActiveOperatorId(session.activeOperatorId);

      if (onlineNow) {
        const cachedIso = new Date().toISOString();
        setLastCachedAt(cachedIso);
        void saveCachedSnapshotMeta({
          key: "latest",
          cachedAt: cachedIso,
          scenarioId: "calm",
        });
        await performQueueSync();
      } else if (snapshotMeta) {
        setLastCachedAt(snapshotMeta.cachedAt);
      }
    }

    void hydrateOfflineState();

    function handleOnline() {
      setIsOnline(true);
      const cachedIso = new Date().toISOString();
      setLastCachedAt(cachedIso);
      void saveCachedSnapshotMeta({
        key: "latest",
        cachedAt: cachedIso,
        scenarioId: "calm",
      });
      void performQueueSync();
    }

    function handleOffline() {
      setIsOnline(false);
      setSyncNotice(null);
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      cancelled = true;
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [performQueueSync]);

  const selectedIsland =
    ISLANDS.find((island) => island.id === selectedIslandId) ?? ISLANDS[0];

  const matchingRoutes = ROUTES.filter(
    (route) => route.destinationId === selectedIsland.id,
  );
  const effectiveRoute =
    matchingRoutes.find((route) => route.id === selectedRouteId) ??
    matchingRoutes[0];

  const matchingRouteIds = new Set(matchingRoutes.map((route) => route.id));
  const matchingOperators = OPERATORS.filter((operator) =>
    operator.routeIds.some((routeId) => matchingRouteIds.has(routeId)),
  );
  const routeOperators = effectiveRoute
    ? matchingOperators.filter((op) => op.routeIds.includes(effectiveRoute.id))
    : matchingOperators;
  const effectiveOperator =
    routeOperators.find((op) => op.id === selectedOperatorId) ??
    routeOperators[0];

  const conditionReading = buildIslandConditionReading(
    scenarioId,
    selectedIsland.id,
    evaluatedNow,
  );
  const advisoryResult = evaluateAdvisory(conditionReading, {
    now: evaluatedNow,
  });

  const pendingCount = requests.filter((r) => r.status === "pending").length;

  function scrollToPlanner() {
    const el = document.getElementById("plan-trip");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleSelectIsland(id: IslandId) {
    setSelectedIslandId(id);
    const nextRoute = ROUTES.find((route) => route.destinationId === id);
    if (nextRoute) {
      setSelectedRouteId(nextRoute.id);
      const nextOp = OPERATORS.find((op) => op.routeIds.includes(nextRoute.id));
      if (nextOp) {
        setSelectedOperatorId(nextOp.id);
      }
    }
    setSubmitError(null);
  }

  function handleSelectRoute(id: RouteId) {
    setSelectedRouteId(id);
    const nextOp = OPERATORS.find((op) => op.routeIds.includes(id));
    if (nextOp) {
      setSelectedOperatorId(nextOp.id);
    }
    setSubmitError(null);
  }

  function handleExploreIsland(id: IslandId) {
    handleSelectIsland(id);
    scrollToPlanner();
  }

  function handleSelectScenario(id: ConditionScenarioId) {
    setScenarioId(id);
    setEvaluatedNow(new Date());
    if (isOnline) {
      const cachedIso = new Date().toISOString();
      setLastCachedAt(cachedIso);
      void saveCachedSnapshotMeta({
        key: "latest",
        cachedAt: cachedIso,
        scenarioId: id,
      });
    }
  }

  function handleChangeRole(nextRole: DemoRole) {
    setRole(nextRole);
    setOperatorFeedback(null);
    saveDemoSession({ role: nextRole, activeOperatorId });
  }

  function handleSelectActiveOperator(id: OperatorId) {
    setActiveOperatorId(id);
    setOperatorFeedback(null);
    saveDemoSession({ role, activeOperatorId: id });
  }

  async function handleSubmitRequest() {
    if (!effectiveRoute || !effectiveOperator) {
      setSubmitError("Please select a valid route and seeded boat operator.");
      return;
    }

    const onlineNow =
      typeof navigator !== "undefined" ? navigator.onLine : isOnline;

    const result = createBoatRequest(
      {
        destinationId: selectedIsland.id,
        routeId: effectiveRoute.id,
        operatorId: effectiveOperator.id,
        travelDate,
        groupSize,
        tripType,
      },
      {
        now: new Date(),
        minDate,
        isOnline: onlineNow,
      },
    );

    if (!result.ok) {
      setSubmitError(result.message);
      return;
    }

    if (result.request.status === "queued_offline") {
      await enqueueOfflineRequest(result.request);
    } else {
      await saveDurableRequest(result.request);
    }

    setRequests((prev) => [result.request, ...prev]);
    setSubmitError(null);
    setLastSubmittedRequest(result.request);
  }

  async function handleDecideRequest(
    requestId: string,
    decision: "confirm" | "decline",
  ) {
    const target = requests.find((r) => r.id === requestId);
    if (!target) {
      return;
    }

    const result = decideBoatRequest(target, decision, {
      operatorId: activeOperatorId,
      now: new Date(),
    });

    if (!result.ok) {
      setOperatorFeedback(result.message);
      return;
    }

    await saveDurableRequest(result.request);
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? result.request : r)),
    );
    setOperatorFeedback(
      `Request ${result.request.id} marked as ${result.request.status.toUpperCase()} in the local demo inbox.`,
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-forest focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-background"
      >
        Skip to main content
      </a>
      <SiteHeader
        role={role}
        isOnline={isOnline}
        requestCount={requests.length}
        pendingCount={pendingCount}
        swUpdateAvailable={swUpdateAvailable}
        onApplySwUpdate={() => applySwUpdateRef.current?.()}
        onChangeRole={handleChangeRole}
      />

      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-center text-xs font-medium text-amber-950"
        >
          You&apos;re offline. Showing information saved on this device. New
          requests are saved locally as <strong>Queued offline</strong> until
          connectivity returns.
        </div>
      )}

      {syncNotice && isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="border-b border-emerald/30 bg-surface-soft px-4 py-2.5 text-center text-xs font-medium text-forest"
        >
          <span>{syncNotice}</span>
          <button
            type="button"
            onClick={() => setSyncNotice(null)}
            className="ml-3 underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}

      <main id="main-content" className="flex-1">
        {role === "visitor" ? (
          <>
            <HeroSection
              islands={ISLANDS}
              selectedIslandId={selectedIsland.id}
              travelDate={travelDate}
              onSelectIsland={handleSelectIsland}
              onChangeDate={setTravelDate}
              onQuickPlan={scrollToPlanner}
            />

            <FeaturedIslandsSection
              islands={ISLANDS}
              selectedIslandId={selectedIsland.id}
              onExploreIsland={handleExploreIsland}
            />

            <TripPlannerSection
              islands={ISLANDS}
              selectedIsland={selectedIsland}
              selectedRouteId={effectiveRoute?.id ?? matchingRoutes[0].id}
              selectedOperatorId={
                effectiveOperator?.id ?? matchingOperators[0].id
              }
              travelDate={travelDate}
              minDate={minDate}
              groupSize={groupSize}
              tripType={tripType}
              matchingRoutes={matchingRoutes}
              matchingOperators={matchingOperators}
              submitError={submitError}
              lastSubmittedRequest={lastSubmittedRequest}
              onSelectIsland={handleSelectIsland}
              onSelectRoute={handleSelectRoute}
              onSelectOperator={setSelectedOperatorId}
              onChangeDate={setTravelDate}
              onChangeGroupSize={setGroupSize}
              onChangeTripType={setTripType}
              onSubmitRequest={() => void handleSubmitRequest()}
              onSwitchToOperator={() => {
                if (effectiveOperator) {
                  setActiveOperatorId(effectiveOperator.id);
                  saveDemoSession({
                    role: "operator",
                    activeOperatorId: effectiveOperator.id,
                  });
                }
                setRole("operator");
              }}
            />

            <ConditionsAdvisorySection
              selectedIsland={selectedIsland}
              scenarioId={scenarioId}
              reading={conditionReading}
              advisory={advisoryResult}
              isOnline={isOnline}
              lastCachedAt={lastCachedAt}
              onSelectScenario={handleSelectScenario}
            />

            <RoutePreviewSection
              selectedIsland={selectedIsland}
              routes={matchingRoutes}
              operators={matchingOperators}
              groupSize={groupSize}
            />

            <MyRequestsSection
              requests={requests}
              currentAdvisoryLabel={advisoryResult.statusLabel}
              isOnline={isOnline}
              onRetrySync={() => void performQueueSync()}
              onSwitchToOperator={() => handleChangeRole("operator")}
            />
          </>
        ) : (
          <OperatorWorkspace
            activeOperatorId={activeOperatorId}
            requests={requests}
            actionFeedback={operatorFeedback}
            onSelectOperator={handleSelectActiveOperator}
            onDecideRequest={(id, decision) =>
              void handleDecideRequest(id, decision)
            }
            onSwitchToVisitor={() => handleChangeRole("visitor")}
          />
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
