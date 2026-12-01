import { NextResponse } from "next/server";
import {
  fetchInquiryStatusByReference,
  getSupabaseClient,
  validateInquirySubmission,
  type RawInquirySubmission,
} from "@/lib/supabase";

/**
 * Simple in-memory per-IP rate limiter for single-instance protection.
 * Note: In serverless multi-instance deployments, complement with edge/WAF rate limiting.
 */
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const ipRequestLog = new Map<string, number[]>();

function isRateLimited(ip: string, nowMs: number): boolean {
  const recent = (ipRequestLog.get(ip) ?? []).filter(
    (ts) => nowMs - ts < RATE_LIMIT_WINDOW_MS,
  );
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRequestLog.set(ip, recent);
    return true;
  }
  recent.push(nowMs);
  ipRequestLog.set(ip, recent);
  return false;
}

export async function POST(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const clientIp = forwarded?.split(",")[0]?.trim() || "local";
  if (isRateLimited(clientIp, Date.now())) {
    return NextResponse.json(
      {
        ok: false,
        error: "RATE_LIMITED",
        message: "Too many inquiry submissions. Please wait a few minutes.",
      },
      { status: 429 },
    );
  }

  let body: RawInquirySubmission;
  try {
    body = (await request.json()) as RawInquirySubmission;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "INVALID_JSON",
        message: "Request body must be valid JSON.",
      },
      { status: 400 },
    );
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const validation = validateInquirySubmission(body, { minDate: todayIso });
  if (!validation.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: "VALIDATION_ERROR",
        errors: validation.errors,
      },
      { status: 400 },
    );
  }

  const client = getSupabaseClient();
  if (!client) {
    return NextResponse.json(
      {
        ok: false,
        error: "SUPABASE_NOT_CONFIGURED",
        message:
          "Supabase credentials are not configured on this server yet. Your inquiry was not saved to a remote database.",
      },
      { status: 503 },
    );
  }

  const { error } = await client
    .from("trip_inquiries")
    .insert(validation.data);

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        {
          ok: false,
          error: "DUPLICATE_INQUIRY",
          message:
            "An inquiry with this idempotency key has already been submitted.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        ok: false,
        error: "INSERT_FAILED",
        message: "Could not save inquiry to Supabase.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      referenceCode: validation.data.reference_code,
      status: "submitted",
    },
    { status: 201 },
  );
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ref = searchParams.get("ref")?.trim() ?? "";

  if (ref.length < 6 || ref.length > 40) {
    return NextResponse.json(
      {
        ok: false,
        error: "INVALID_REFERENCE",
        message: "Provide a valid inquiry reference code (?ref=ISL-...).",
      },
      { status: 400 },
    );
  }

  const client = getSupabaseClient();
  if (!client) {
    return NextResponse.json(
      {
        ok: false,
        error: "SUPABASE_NOT_CONFIGURED",
        message: "Supabase credentials are not configured on this server yet.",
      },
      { status: 503 },
    );
  }

  const statusRecord = await fetchInquiryStatusByReference(ref);
  if (!statusRecord) {
    return NextResponse.json(
      {
        ok: false,
        error: "NOT_FOUND",
        message: "No inquiry found for that reference code.",
      },
      { status: 404 },
    );
  }

  return NextResponse.json({
    ok: true,
    inquiry: statusRecord,
  });
}
