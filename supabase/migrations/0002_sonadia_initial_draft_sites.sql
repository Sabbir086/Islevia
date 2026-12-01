-- Islevia — Sonadia Island Edition
-- Migration 0002: Initial Sonadia destination and 4 directional site placeholders.
-- All directional descriptions are marked is_verified = false (draft) until verified by the owner.

WITH inserted_dest AS (
  INSERT INTO public.destinations (
    slug,
    name,
    country,
    summary,
    description,
    hero_image_url,
    is_published,
    is_verified
  )
  VALUES (
    'sonadia',
    'Sonadia Island',
    'Bangladesh',
    'Coastal island destination in Bangladesh. Detailed site information is being verified with local sources.',
    'Sonadia Island is the primary destination on Islevia. Directional site descriptions, verified access notes, and local provider listings are managed progressively as verified details are confirmed.',
    NULL,
    true,
    false
  )
  ON CONFLICT (slug) DO UPDATE
    SET name = EXCLUDED.name
  RETURNING id
)
INSERT INTO public.destination_sites (
  destination_id,
  direction,
  slug,
  name,
  short_description,
  access_notes,
  facilities_summary,
  cover_image_url,
  sort_order,
  is_published,
  is_verified
)
SELECT
  inserted_dest.id,
  site.direction,
  site.slug,
  site.name,
  site.short_description,
  NULL,
  NULL,
  NULL,
  site.sort_order,
  true,
  false
FROM inserted_dest,
(
  VALUES
    ('north', 'sonadia-north', 'North Side', 'Draft placeholder for the North Side of Sonadia Island. Verified site details pending owner confirmation.', 1),
    ('south', 'sonadia-south', 'South Side', 'Draft placeholder for the South Side of Sonadia Island. Verified site details pending owner confirmation.', 2),
    ('east',  'sonadia-east',  'East Side',  'Draft placeholder for the East Side of Sonadia Island. Verified site details pending owner confirmation.', 3),
    ('west',  'sonadia-west',  'West Side',  'Draft placeholder for the West Side of Sonadia Island. Verified site details pending owner confirmation.', 4)
) AS site(direction, slug, name, short_description, sort_order)
ON CONFLICT (slug) DO NOTHING;
