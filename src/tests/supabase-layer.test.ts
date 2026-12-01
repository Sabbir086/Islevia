import assert from "node:assert/strict";
import test from "node:test";
import {
  fetchSiteDetailByDirection,
  fetchSonadiaCatalog,
  getSupabaseEnvStatus,
  validateInquirySubmission,
} from "../lib/supabase/index";

const VALID_SITE_UUID = "00000000-0000-4000-8000-000000000101";

test("1. Supabase env validation reports unconfigured gracefully when env vars are missing", () => {
  const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const prevAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const prevPub = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  const status = getSupabaseEnvStatus();
  assert.equal(status.configured, false);
  assert.equal(status.env, null);
  assert.equal(status.missing.length, 2);

  if (prevUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
  if (prevAnon !== undefined) process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevAnon;
  if (prevPub !== undefined) process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = prevPub;
});

test("2. Draft fallback returns 1 Sonadia destination and 4 unverified directional sites", async () => {
  const catalog = await fetchSonadiaCatalog();
  assert.equal(catalog.source, "draft_fallback");
  assert.equal(catalog.destination.slug, "sonadia");
  assert.equal(catalog.destination.name, "Sonadia Island");
  assert.equal(catalog.sites.length, 4);
  assert.deepEqual(
    catalog.sites.map((s) => s.direction),
    ["north", "south", "east", "west"],
  );
  assert.ok(catalog.sites.every((s) => s.is_verified === false));

  const north = await fetchSiteDetailByDirection("north");
  assert.equal(north.source, "draft_fallback");
  assert.equal(north.site?.direction, "north");
  assert.equal(north.views.length, 0);
  assert.equal(north.providers.length, 0);
});

test("3. Inquiry validation accepts valid Sonadia submission and locks status to submitted", () => {
  const res = validateInquirySubmission(
    {
      idempotencyKey: "idem-sonadia-001",
      siteId: VALID_SITE_UUID,
      travelDate: "2026-12-10",
      visitorCount: 4,
      tripType: "day",
      requestedServices: ["boat_crossing"],
      needsBoat: true,
      needsCamping: false,
      needsAccommodation: false,
      visitorName: "Amina Rahman",
      visitorPhone: "+8801700000000",
      preferredContact: "whatsapp",
      message: "Looking for a morning boat quote for 4 visitors.",
    },
    { minDate: "2026-12-01", now: new Date("2026-12-01T10:00:00.000Z") },
  );

  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.data.status, "submitted");
    assert.equal(res.data.visitor_count, 4);
    assert.match(res.data.reference_code, /^ISL-20261201-[0-9A-F]{12}$/);
  }
});

test("4. Inquiry validation rejects invalid UUIDs, past dates, invalid counts, and short contact info", () => {
  const res = validateInquirySubmission(
    {
      idempotencyKey: "short",
      siteId: "not-a-uuid",
      travelDate: "2026-11-01",
      visitorCount: 0,
      tripType: "invalid",
      visitorName: "A",
      visitorPhone: "123",
      preferredContact: "email",
    },
    { minDate: "2026-12-01" },
  );

  assert.equal(res.ok, false);
  if (!res.ok) {
    assert.ok(res.errors.length >= 6);
  }
});
