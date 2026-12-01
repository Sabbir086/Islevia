import { ISLANDS, OPERATORS, ROUTES, type OperatorId } from "../../data/index";
import type {
  BoatRequest,
  CreateBoatRequestInput,
  RequestServiceResult,
  RequestStatus,
} from "./request-types";

export const REQUEST_STATUS_META: Readonly<
  Record<RequestStatus, { readonly label: string; readonly description: string }>
> = {
  pending: {
    label: "Pending",
    description: "Waiting for the demo boat operator to respond.",
  },
  confirmed: {
    label: "Confirmed",
    description: "The demo operator confirmed this request.",
  },
  declined: {
    label: "Declined",
    description: "The demo operator declined this request.",
  },
  queued_offline: {
    label: "Queued offline",
    description: "Saved on this device. It has not reached an operator yet.",
  },
  sync_failed: {
    label: "Sync failed",
    description: "Could not deliver to the local demo operator inbox.",
  },
};

function defaultIdGenerator(now: Date): string {
  const stamp = now.getTime().toString(36);
  const rand = Math.random().toString(36).slice(2, 7);
  return `req-${stamp}-${rand}`;
}

function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parsed = Date.parse(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed);
}

export interface CreateBoatRequestOptions {
  readonly now: Date;
  readonly minDate?: string;
  readonly isOnline?: boolean;
  readonly idGenerator?: (now: Date) => string;
}

/**
 * Validates and creates a new local demo boat request.
 * Online requests start as `pending`; offline requests start as `queued_offline`.
 */
export function createBoatRequest(
  input: CreateBoatRequestInput,
  options: CreateBoatRequestOptions,
): RequestServiceResult {
  const { now, minDate, isOnline = true, idGenerator = defaultIdGenerator } = options;

  const island = ISLANDS.find((item) => item.id === input.destinationId);
  if (!island) {
    return {
      ok: false,
      errorCode: "INVALID_DESTINATION",
      message: "Selected destination island was not found in the Vespera dataset.",
    };
  }

  const route = ROUTES.find((item) => item.id === input.routeId);
  if (!route || route.destinationId !== island.id) {
    return {
      ok: false,
      errorCode: "INVALID_ROUTE",
      message: "Selected route does not serve the chosen destination island.",
    };
  }

  const operator = OPERATORS.find((item) => item.id === input.operatorId);
  if (!operator) {
    return {
      ok: false,
      errorCode: "INVALID_OPERATOR",
      message: "Selected boat operator was not found in the demo dataset.",
    };
  }

  if (!operator.routeIds.includes(route.id)) {
    return {
      ok: false,
      errorCode: "OPERATOR_ROUTE_MISMATCH",
      message: `${operator.displayName} does not operate on ${route.name}.`,
    };
  }

  if (!isValidDateString(input.travelDate)) {
    return {
      ok: false,
      errorCode: "INVALID_DATE",
      message: "Please provide a valid travel date (YYYY-MM-DD).",
    };
  }

  if (minDate && isValidDateString(minDate) && input.travelDate < minDate) {
    return {
      ok: false,
      errorCode: "INVALID_DATE",
      message: "Travel date cannot be in the past.",
    };
  }

  if (!Number.isInteger(input.groupSize) || input.groupSize < 1) {
    return {
      ok: false,
      errorCode: "INVALID_GROUP_SIZE",
      message: "Group size must be a whole number of at least 1 traveller.",
    };
  }

  if (input.groupSize > operator.capacity) {
    return {
      ok: false,
      errorCode: "CAPACITY_EXCEEDED",
      message: `Group size (${input.groupSize}) exceeds ${operator.displayName}'s capacity (${operator.capacity} seats).`,
    };
  }

  const isoNow = now.toISOString();
  const id = idGenerator(now);
  const initialStatus: RequestStatus = isOnline ? "pending" : "queued_offline";
  const initialActor = isOnline
    ? "Visitor (Demo)"
    : "Visitor (Offline Device)";
  const initialNote = isOnline
    ? "Submitted to local demo operator inbox."
    : "Saved on this device while offline. It has not reached an operator yet.";

  const request: BoatRequest = {
    id,
    destinationId: island.id,
    routeId: route.id,
    operatorId: operator.id,
    travelDate: input.travelDate,
    groupSize: input.groupSize,
    tripType: input.tripType,
    createdAt: isoNow,
    updatedAt: isoNow,
    status: initialStatus,
    idempotencyKey: `idem-${id}`,
    lastSyncError: null,
    statusHistory: [
      {
        status: initialStatus,
        timestamp: isoNow,
        actorLabel: initialActor,
        note: initialNote,
      },
    ],
    isDemoRequest: true,
  };

  return { ok: true, request };
}

/**
 * Transitions a `queued_offline` or `sync_failed` request into `pending`
 * inside the same-browser local demo operator inbox.
 * Idempotent: if already `pending`, `confirmed`, or `declined`, returns it unchanged.
 */
export function syncQueuedBoatRequest(
  request: BoatRequest,
  options: { readonly now: Date },
): BoatRequest {
  if (
    request.status !== "queued_offline" &&
    request.status !== "sync_failed"
  ) {
    return request;
  }

  const isoNow = options.now.toISOString();
  const route = ROUTES.find((item) => item.id === request.routeId);
  const operator = OPERATORS.find((item) => item.id === request.operatorId);

  if (
    !route ||
    route.destinationId !== request.destinationId ||
    !operator ||
    !operator.routeIds.includes(route.id) ||
    request.groupSize < 1 ||
    request.groupSize > operator.capacity
  ) {
    const reason = !operator
      ? "Assigned demo operator no longer exists in seeded data."
      : !route || !operator.routeIds.includes(route.id)
        ? "Assigned route is not served by the selected operator."
        : `Group size (${request.groupSize}) exceeds operator capacity (${operator.capacity}).`;

    return {
      ...request,
      status: "sync_failed",
      updatedAt: isoNow,
      lastSyncError: reason,
      statusHistory: [
        ...request.statusHistory,
        {
          status: "sync_failed",
          timestamp: isoNow,
          actorLabel: "Local Demo Sync",
          note: reason,
        },
      ],
    };
  }

  return {
    ...request,
    status: "pending",
    updatedAt: isoNow,
    lastSyncError: null,
    statusHistory: [
      ...request.statusHistory,
      {
        status: "pending",
        timestamp: isoNow,
        actorLabel: "Local Demo Sync",
        note: "Local demo sync complete — added to this device's operator inbox.",
      },
    ],
  };
}

export interface DecideBoatRequestOptions {
  readonly operatorId: OperatorId;
  readonly now: Date;
}

/**
 * Transitions a `pending` request to `confirmed` or `declined`.
 * Prevents duplicate/conflicting decisions and enforces operator, route, and capacity validity.
 */
export function decideBoatRequest(
  request: BoatRequest,
  decision: "confirm" | "decline",
  options: DecideBoatRequestOptions,
): RequestServiceResult {
  if (request.status !== "pending") {
    return {
      ok: false,
      errorCode: "INVALID_STATUS_TRANSITION",
      message: `Request is already ${request.status} and cannot be decided again.`,
    };
  }

  if (request.operatorId !== options.operatorId) {
    return {
      ok: false,
      errorCode: "UNAUTHORIZED_DEMO_OPERATOR",
      message: "Only the assigned demo boat operator can respond to this request.",
    };
  }

  const operator = OPERATORS.find((item) => item.id === options.operatorId);
  if (!operator) {
    return {
      ok: false,
      errorCode: "INVALID_OPERATOR",
      message: "Demo operator record could not be found.",
    };
  }

  if (!operator.routeIds.includes(request.routeId)) {
    return {
      ok: false,
      errorCode: "OPERATOR_ROUTE_MISMATCH",
      message: "Assigned operator no longer serves this route.",
    };
  }

  if (decision === "confirm" && request.groupSize > operator.capacity) {
    return {
      ok: false,
      errorCode: "CAPACITY_EXCEEDED",
      message: `Cannot confirm: group size (${request.groupSize}) exceeds operator capacity (${operator.capacity}).`,
    };
  }

  const nextStatus: RequestStatus =
    decision === "confirm" ? "confirmed" : "declined";
  const isoNow = options.now.toISOString();

  const updated: BoatRequest = {
    ...request,
    status: nextStatus,
    updatedAt: isoNow,
    statusHistory: [
      ...request.statusHistory,
      {
        status: nextStatus,
        timestamp: isoNow,
        actorLabel: operator.displayName,
        note:
          nextStatus === "confirmed"
            ? "Confirmed in local demo operator inbox."
            : "Declined in local demo operator inbox.",
      },
    ],
  };

  return { ok: true, request: updated };
}
