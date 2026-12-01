-- Islevia — Vespera Archipelago Restoration
-- Migration 0004: Additive, backward-compatible schema extensions for multi-island
-- fictional Vespera destinations, routes, simulated providers, and view categories.
-- Preserves all existing tables, Sonadia records, trip_inquiries, and RLS policies.

-- 1. Extend public.destinations for fictional archipelago metadata
ALTER TABLE public.destinations
  ADD COLUMN IF NOT EXISTS region_label text,
  ADD COLUMN IF NOT EXISTS is_fictional boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS category_tags text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS natural_highlights text[] NOT NULL DEFAULT '{}';

CREATE INDEX IF NOT EXISTS idx_destinations_fictional_published
  ON public.destinations (is_fictional, is_published);

-- 2. Safely expand site_views.category CHECK constraint for Vespera ecosystems
ALTER TABLE public.site_views
  DROP CONSTRAINT IF EXISTS site_views_category_check;

ALTER TABLE public.site_views
  ADD CONSTRAINT site_views_category_check
  CHECK (
    category IN (
      'beach',
      'forest',
      'hill',
      'lagoon',
      'mangrove',
      'tidal_flat',
      'waterfall',
      'other'
    )
  );

-- 3. Extend public.local_providers for simulated demo operator metadata
ALTER TABLE public.local_providers
  ADD COLUMN IF NOT EXISTS is_simulated boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS capacity integer CHECK (capacity IS NULL OR capacity >= 1),
  ADD COLUMN IF NOT EXISTS route_slugs text[] NOT NULL DEFAULT '{}';

CREATE INDEX IF NOT EXISTS idx_local_providers_simulated_published
  ON public.local_providers (is_simulated, is_published);

-- 4. Create public.island_routes for fictional archipelago crossings
CREATE TABLE IF NOT EXISTS public.island_routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  origin_label text NOT NULL,
  destination_id uuid NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
  stop_names text[] NOT NULL DEFAULT '{}',
  duration_minutes integer NOT NULL CHECK (duration_minutes >= 1),
  route_note text NOT NULL,
  is_fictional boolean NOT NULL DEFAULT true,
  is_published boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_island_routes_destination
  ON public.island_routes (destination_id, sort_order);

DROP TRIGGER IF EXISTS trg_island_routes_updated_at ON public.island_routes;
CREATE TRIGGER trg_island_routes_updated_at
  BEFORE UPDATE ON public.island_routes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. RLS and least-privilege grants for public.island_routes
ALTER TABLE public.island_routes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published island routes" ON public.island_routes;
CREATE POLICY "Public read published island routes"
  ON public.island_routes FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

GRANT SELECT ON public.island_routes TO anon, authenticated;
