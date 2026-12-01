import { OPERATORS, type OperatorId } from "../../data/index";
import type { BoatRequest, DemoRole } from "../../domain/requests/index";

/**
 * Local storage abstraction for Step 5 demo state.
 * Limitation: localStorage is single-browser/single-device only and not durable
 * for offline background queues; Step 6 will harden persistence with IndexedDB.
 */

const REQUESTS_STORAGE_KEY = "dwippath.vespera.demoRequests.v1";
const SESSION_STORAGE_KEY = "dwippath.vespera.demoSession.v1";

export interface DemoSessionState {
  readonly role: DemoRole;
  readonly activeOperatorId: OperatorId;
}

const DEFAULT_SESSION: DemoSessionState = {
  role: "visitor",
  activeOperatorId: OPERATORS[0].id,
};

let memoryRequestsFallback: BoatRequest[] = [];
let memorySessionFallback: DemoSessionState = DEFAULT_SESSION;

function isValidBoatRequest(candidate: unknown): candidate is BoatRequest {
  if (!candidate || typeof candidate !== "object") {
    return false;
  }
  const r = candidate as Partial<BoatRequest>;
  return (
    typeof r.id === "string" &&
    typeof r.destinationId === "string" &&
    typeof r.routeId === "string" &&
    typeof r.operatorId === "string" &&
    typeof r.travelDate === "string" &&
    typeof r.groupSize === "number" &&
    (r.tripType === "day" || r.tripType === "overnight") &&
    typeof r.status === "string" &&
    Array.isArray(r.statusHistory)
  );
}

export function loadStoredRequests(): BoatRequest[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(REQUESTS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isValidBoatRequest);
  } catch {
    return memoryRequestsFallback;
  }
}

export function saveStoredRequests(requests: readonly BoatRequest[]): void {
  memoryRequestsFallback = [...requests];
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(requests));
  } catch {
    // Fallback already updated in memory.
  }
}

export function loadDemoSession(): DemoSessionState {
  if (typeof window === "undefined") {
    return DEFAULT_SESSION;
  }
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_SESSION;
    }
    const parsed = JSON.parse(raw) as Partial<DemoSessionState>;
    const validRole: DemoRole =
      parsed.role === "operator" ? "operator" : "visitor";
    const validOperator = OPERATORS.some(
      (op) => op.id === parsed.activeOperatorId,
    )
      ? (parsed.activeOperatorId as OperatorId)
      : DEFAULT_SESSION.activeOperatorId;
    return { role: validRole, activeOperatorId: validOperator };
  } catch {
    return memorySessionFallback;
  }
}

export function saveDemoSession(session: DemoSessionState): void {
  memorySessionFallback = session;
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Fallback already updated in memory.
  }
}
