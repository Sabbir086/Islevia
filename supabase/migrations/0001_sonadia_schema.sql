-- Islevia — Sonadia Island Edition
-- Migration 0001: Core schema, constraints, indexes, RLS policies, and safe status RPC.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Shared updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 1. Destinations (single active record: Sonadia Island)
CREATE TABLE IF NOT EXISTS public.destinations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  country text NOT NULL DEFAULT 'Bangladesh',
  summary text NOT NULL,
  description text NOT NULL,
  hero_image_url text,
  is_published boolean NOT NULL DEFAULT false,
  is_verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_destinations_updated_at
  BEFORE UPDATE ON public.destinations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Directional Sites within Sonadia (north, south, east, west)
CREATE TABLE IF NOT EXISTS public.destination_sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id uuid NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
  direction text NOT NULL CHECK (direction IN ('north', 'south', 'east', 'west')),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  short_description text NOT NULL,
  access_notes text,
  facilities_summary text,
  cover_image_url text,
  latitude double precision,
  longitude double precision,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT false,
  is_verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (destination_id, direction)
);

CREATE INDEX IF NOT EXISTS idx_destination_sites_destination
  ON public.destination_sites (destination_id, sort_order);

CREATE TRIGGER trg_destination_sites_updated_at
  BEFORE UPDATE ON public.destination_sites
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Data-driven View / Attraction Categories linked to a Site
CREATE TABLE IF NOT EXISTS public.site_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES public.destination_sites(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN ('beach', 'forest', 'hill', 'other')),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text NOT NULL,
  practical_notes text,
  image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT false,
  is_verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_site_views_site
  ON public.site_views (site_id, sort_order);

CREATE TRIGGER trg_site_views_updated_at
  BEFORE UPDATE ON public.site_views
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. Local Boat Operators & Tourism Providers
CREATE TABLE IF NOT EXISTS public.local_providers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid REFERENCES public.destination_sites(id) ON DELETE SET NULL,
  category text NOT NULL CHECK (
    category IN ('boat_operator', 'tour_guide', 'tent_camping', 'accommodation', 'other')
  ),
  business_name text NOT NULL,
  short_description text NOT NULL,
  phone text,
  whatsapp text,
  availability_notes text,
  image_url text,
  is_published boolean NOT NULL DEFAULT false,
  is_verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_local_providers_site
  ON public.local_providers (site_id, category);

CREATE TRIGGER trg_local_providers_updated_at
  BEFORE UPDATE ON public.local_providers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Provider Services (verified offerings, optional indicative pricing)
CREATE TABLE IF NOT EXISTS public.provider_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL REFERENCES public.local_providers(id) ON DELETE CASCADE,
  service_name text NOT NULL,
  description text,
  capacity_limit integer CHECK (capacity_limit IS NULL OR capacity_limit >= 1),
  indicative_price_bdt numeric(10, 2) CHECK (indicative_price_bdt IS NULL OR indicative_price_bdt >= 0),
  price_unit text,
  is_published boolean NOT NULL DEFAULT false,
  is_verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_provider_services_provider
  ON public.provider_services (provider_id);

CREATE TRIGGER trg_provider_services_updated_at
  BEFORE UPDATE ON public.provider_services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. Unified Visitor Trip & Boat Inquiries (password-free submission)
CREATE TABLE IF NOT EXISTS public.trip_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code text NOT NULL UNIQUE,
  idempotency_key text NOT NULL UNIQUE,
  site_id uuid NOT NULL REFERENCES public.destination_sites(id) ON DELETE RESTRICT,
  view_id uuid REFERENCES public.site_views(id) ON DELETE SET NULL,
  provider_id uuid REFERENCES public.local_providers(id) ON DELETE SET NULL,
  travel_date date NOT NULL,
  visitor_count integer NOT NULL CHECK (visitor_count >= 1 AND visitor_count <= 100),
  trip_type text NOT NULL CHECK (trip_type IN ('day', 'overnight')),
  requested_services text[] NOT NULL DEFAULT '{}',
  needs_boat boolean NOT NULL DEFAULT false,
  needs_camping boolean NOT NULL DEFAULT false,
  needs_accommodation boolean NOT NULL DEFAULT false,
  visitor_name text NOT NULL,
  visitor_phone text NOT NULL,
  preferred_contact text NOT NULL CHECK (preferred_contact IN ('phone', 'whatsapp')),
  message text,
  status text NOT NULL DEFAULT 'submitted' CHECK (
    status IN ('submitted', 'pending_provider', 'confirmed', 'declined')
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_trip_inquiries_site_date
  ON public.trip_inquiries (site_id, travel_date);

CREATE INDEX IF NOT EXISTS idx_trip_inquiries_provider
  ON public.trip_inquiries (provider_id);

CREATE TRIGGER trg_trip_inquiries_updated_at
  BEFORE UPDATE ON public.trip_inquiries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destination_sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.local_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.provider_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_inquiries ENABLE ROW LEVEL SECURITY;

-- Public read access ONLY for published catalog records
CREATE POLICY "Public read published destinations"
  ON public.destinations FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

CREATE POLICY "Public read published destination sites"
  ON public.destination_sites FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

CREATE POLICY "Public read published site views"
  ON public.site_views FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

CREATE POLICY "Public read published local providers"
  ON public.local_providers FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

CREATE POLICY "Public read published provider services"
  ON public.provider_services FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

-- Inquiries: NO public SELECT/UPDATE/DELETE to protect visitor PII.
-- Constrained public INSERT only (status locked to 'submitted').
CREATE POLICY "Public insert constrained trip inquiries"
  ON public.trip_inquiries FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'submitted'
    AND visitor_count >= 1
    AND visitor_count <= 100
    AND char_length(trim(visitor_name)) >= 2
    AND char_length(trim(visitor_phone)) >= 6
    AND char_length(trim(reference_code)) >= 6
    AND char_length(trim(idempotency_key)) >= 8
  );

-- ============================================================
-- SECURE REFERENCE-BASED STATUS LOOKUP RPC
-- Returns ONLY non-private status metadata; never exposes
-- visitor_name, visitor_phone, or message.
-- ============================================================
CREATE OR REPLACE FUNCTION public.get_inquiry_status_by_reference(
  p_reference_code text
)
RETURNS TABLE (
  reference_code text,
  status text,
  travel_date date,
  visitor_count integer,
  trip_type text,
  site_id uuid,
  provider_id uuid,
  created_at timestamptz,
  updated_at timestamptz
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    ti.reference_code,
    ti.status,
    ti.travel_date,
    ti.visitor_count,
    ti.trip_type,
    ti.site_id,
    ti.provider_id,
    ti.created_at,
    ti.updated_at
  FROM public.trip_inquiries ti
  WHERE ti.reference_code = trim(p_reference_code)
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_inquiry_status_by_reference(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_inquiry_status_by_reference(text) TO anon, authenticated;
