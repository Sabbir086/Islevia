import type { IslandId, OperatorId, RouteId } from "../../data/index";

export type RequestStatus =
  | "pending"
  | "confirmed"
  | "declined"
  | "queued_offline"
  | "sync_failed";

export type RequestTripType = "day" | "overnight";

export type DemoRole = "visitor" | "operator";

export interface RequestStatusHistoryEntry {
  readonly status: RequestStatus;
  readonly timestamp: string;
  readonly actorLabel: string;
  readonly note?: string;
}

export interface BoatRequest {
  readonly id: string;
  readonly destinationId: IslandId;
  readonly routeId: RouteId;
  readonly operatorId: OperatorId;
  /** Date-only string (YYYY-MM-DD). */
  readonly travelDate: string;
  readonly groupSize: number;
  readonly tripType: RequestTripType;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly status: RequestStatus;
  readonly statusHistory: readonly RequestStatusHistoryEntry[];
  readonly idempotencyKey?: string;
  readonly lastSyncError?: string | null;
  readonly isDemoRequest: true;
}

export interface CreateBoatRequestInput {
  readonly destinationId: IslandId;
  readonly routeId: RouteId;
  readonly operatorId: OperatorId;
  readonly travelDate: string;
  readonly groupSize: number;
  readonly tripType: RequestTripType;
}

export interface RequestServiceSuccess {
  readonly ok: true;
  readonly request: BoatRequest;
}

export interface RequestServiceFailure {
  readonly ok: false;
  readonly errorCode:
    | "OFFLINE_UNSUPPORTED_STEP5"
    | "INVALID_DESTINATION"
    | "INVALID_ROUTE"
    | "INVALID_OPERATOR"
    | "OPERATOR_ROUTE_MISMATCH"
    | "INVALID_DATE"
    | "INVALID_GROUP_SIZE"
    | "CAPACITY_EXCEEDED"
    | "INVALID_STATUS_TRANSITION"
    | "UNAUTHORIZED_DEMO_OPERATOR";
  readonly message: string;
}

export type RequestServiceResult = RequestServiceSuccess | RequestServiceFailure;
