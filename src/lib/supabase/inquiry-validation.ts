import crypto from "node:crypto";
import type {
  InquiryTripType,
  PreferredContactMethod,
  TripInquiryInsert,
} from "./database.types";

export interface RawInquirySubmission {
  readonly idempotencyKey?: unknown;
  readonly siteId?: unknown;
  readonly viewId?: unknown;
  readonly providerId?: unknown;
  readonly travelDate?: unknown;
  readonly visitorCount?: unknown;
  readonly tripType?: unknown;
  readonly requestedServices?: unknown;
  readonly needsBoat?: unknown;
  readonly needsCamping?: unknown;
  readonly needsAccommodation?: unknown;
  readonly visitorName?: unknown;
  readonly visitorPhone?: unknown;
  readonly preferredContact?: unknown;
  readonly message?: unknown;
}

export type InquiryValidationResult =
  | { readonly ok: true; readonly data: TripInquiryInsert }
  | { readonly ok: false; readonly errors: readonly string[] };

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  return !Number.isNaN(Date.parse(`${value}T00:00:00.000Z`));
}

export function generateInquiryReferenceCode(now: Date = new Date()): string {
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = crypto.randomBytes(6).toString("hex").toUpperCase();
  return `ISL-${datePart}-${randPart}`;
}

export function validateInquirySubmission(
  raw: RawInquirySubmission,
  options: { readonly minDate?: string; readonly now?: Date } = {},
): InquiryValidationResult {
  const errors: string[] = [];
  const now = options.now ?? new Date();

  const siteId = typeof raw.siteId === "string" ? raw.siteId.trim() : "";
  if (!siteId || !UUID_REGEX.test(siteId)) {
    errors.push("A valid Sonadia directional site ID (UUID) is required.");
  }

  const viewId =
    typeof raw.viewId === "string" && raw.viewId.trim().length > 0
      ? raw.viewId.trim()
      : null;
  if (viewId && !UUID_REGEX.test(viewId)) {
    errors.push("Selected view/attraction ID must be a valid UUID.");
  }

  const providerId =
    typeof raw.providerId === "string" && raw.providerId.trim().length > 0
      ? raw.providerId.trim()
      : null;
  if (providerId && !UUID_REGEX.test(providerId)) {
    errors.push("Selected provider ID must be a valid UUID.");
  }

  const travelDate =
    typeof raw.travelDate === "string" ? raw.travelDate.trim() : "";
  if (!isValidDateString(travelDate)) {
    errors.push("Travel date must be in YYYY-MM-DD format.");
  } else if (options.minDate && travelDate < options.minDate) {
    errors.push("Travel date cannot be in the past.");
  }

  const visitorCount =
    typeof raw.visitorCount === "number"
      ? raw.visitorCount
      : typeof raw.visitorCount === "string"
        ? Number.parseInt(raw.visitorCount, 10)
        : Number.NaN;
  if (
    !Number.isInteger(visitorCount) ||
    visitorCount < 1 ||
    visitorCount > 100
  ) {
    errors.push("Visitor count must be a whole number between 1 and 100.");
  }

  const tripType: InquiryTripType =
    raw.tripType === "overnight" ? "overnight" : "day";
  if (raw.tripType !== "day" && raw.tripType !== "overnight") {
    errors.push("Trip type must be either 'day' or 'overnight'.");
  }

  const visitorName =
    typeof raw.visitorName === "string" ? raw.visitorName.trim() : "";
  if (visitorName.length < 2 || visitorName.length > 100) {
    errors.push("Visitor name must be between 2 and 100 characters.");
  }

  const visitorPhone =
    typeof raw.visitorPhone === "string" ? raw.visitorPhone.trim() : "";
  if (visitorPhone.length < 6 || visitorPhone.length > 30) {
    errors.push("Visitor contact phone must be between 6 and 30 characters.");
  }

  const preferredContact: PreferredContactMethod =
    raw.preferredContact === "whatsapp" ? "whatsapp" : "phone";
  if (
    raw.preferredContact !== "phone" &&
    raw.preferredContact !== "whatsapp"
  ) {
    errors.push("Preferred contact method must be 'phone' or 'whatsapp'.");
  }

  const idempotencyKey =
    typeof raw.idempotencyKey === "string"
      ? raw.idempotencyKey.trim()
      : "";
  if (idempotencyKey.length < 8 || idempotencyKey.length > 128) {
    errors.push("A valid idempotencyKey (8-128 characters) is required.");
  }

  const requestedServices = Array.isArray(raw.requestedServices)
    ? raw.requestedServices
        .filter((s): s is string => typeof s === "string" && s.trim().length > 0)
        .map((s) => s.trim().slice(0, 80))
        .slice(0, 20)
    : [];

  const message =
    typeof raw.message === "string" && raw.message.trim().length > 0
      ? raw.message.trim().slice(0, 1000)
      : null;

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      reference_code: generateInquiryReferenceCode(now),
      idempotency_key: idempotencyKey,
      site_id: siteId,
      view_id: viewId,
      provider_id: providerId,
      travel_date: travelDate,
      visitor_count: visitorCount,
      trip_type: tripType,
      requested_services: requestedServices,
      needs_boat: Boolean(raw.needsBoat),
      needs_camping: Boolean(raw.needsCamping),
      needs_accommodation: Boolean(raw.needsAccommodation),
      visitor_name: visitorName,
      visitor_phone: visitorPhone,
      preferred_contact: preferredContact,
      message,
      status: "submitted",
    },
  };
}
