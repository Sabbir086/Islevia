-- Islevia — Vespera Archipelago Restoration
-- Migration 0005: Idempotent seed of the four fictional Vespera islands,
-- directional island sites, highlights/views, routes, and simulated operators.
-- Unpublishes Sonadia from the active catalog without deleting any rows or inquiries.

-- 1. Unpublish Sonadia from active public catalog (preserves rows & historical inquiries)
UPDATE public.destinations
SET is_published = false
WHERE slug = 'sonadia';

-- 2. Seed the 4 fictional Vespera islands
INSERT INTO public.destinations (
  slug,
  name,
  country,
  region_label,
  summary,
  description,
  hero_image_url,
  category_tags,
  natural_highlights,
  is_fictional,
  is_published,
  is_verified
)
VALUES
  (
    'niltir',
    'Niltir',
    'Vespera Archipelago (Fictional)',
    'Inner Emerald Sound (Simulated)',
    'Sheltered coastal sanctuary known for quiet casuarina groves, shallow sandbars, and gentle morning crossings.',
    'Niltir is a fictional sheltered sanctuary island in Vespera''s Inner Emerald Sound. All terrain notes, crossing times, and local services are simulated demo data.',
    '/images/islands/niltir.webp',
    ARRAY['Calm waters', 'Birdlife', 'Day trip'],
    ARRAY['Casuarina dune ridge', 'Sheltered tidal sandbar', 'Migratory heron roost'],
    true,
    true,
    false
  ),
  (
    'mossreach',
    'Mossreach',
    'Vespera Archipelago (Fictional)',
    'Mistwood Estuary (Simulated)',
    'Dense mangrove channels and mossy limestone bluffs where freshwater creeks meet the brackish estuary.',
    'Mossreach is a fictional estuary island in Vespera''s Mistwood Estuary. All mangrove channels, creek boardwalks, and operator schedules are simulated demo data.',
    '/images/islands/mossreach.webp',
    ARRAY['Mangroves', 'Forest trails', 'Overnight'],
    ARRAY['Old-growth mangrove labyrinth', 'Moss-covered limestone overlook', 'Brackish creek boardwalk'],
    true,
    true,
    false
  ),
  (
    'tideglass',
    'Tideglass',
    'Vespera Archipelago (Fictional)',
    'Sunlit Shoals (Simulated)',
    'Wide, reflective tidal flats and clear shallow lagoons shaped by twice-daily currents and open sky.',
    'Tideglass is a fictional shoal and lagoon island in Vespera''s Sunlit Shoals. All lagoon depths, tidal flats, and operator listings are simulated demo data.',
    '/images/islands/tideglass.webp',
    ARRAY['Lagoons', 'Open horizon', 'Day trip'],
    ARRAY['Mirror-flat low-tide lagoon', 'Seagrass meadow shallows', 'West-facing sunset spit'],
    true,
    true,
    false
  ),
  (
    'rainhaven',
    'Rainhaven',
    'Vespera Archipelago (Fictional)',
    'Outer Monsoon Ridge (Simulated)',
    'Steep, mist-draped volcanic hills and seasonal waterfall valleys exposed to stronger outer-channel swells.',
    'Rainhaven is a fictional highland island on Vespera''s Outer Monsoon Ridge. All ridge trails, seasonal cascades, and crossing advisories are simulated demo data.',
    '/images/islands/rainhaven.webp',
    ARRAY['Highland mist', 'Waterfalls', 'Overnight'],
    ARRAY['Cloud-forest ridge trail', 'Seasonal monsoon cascades', 'Basalt sea-cliff viewpoint'],
    true,
    true,
    false
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  region_label = EXCLUDED.region_label,
  summary = EXCLUDED.summary,
  description = EXCLUDED.description,
  hero_image_url = EXCLUDED.hero_image_url,
  category_tags = EXCLUDED.category_tags,
  natural_highlights = EXCLUDED.natural_highlights,
  is_fictional = EXCLUDED.is_fictional,
  is_published = EXCLUDED.is_published,
  is_verified = EXCLUDED.is_verified;

-- 3. Seed meaningful directional landing/exploration sites for each Vespera island
WITH dest_map AS (
  SELECT id, slug FROM public.destinations
  WHERE slug IN ('niltir', 'mossreach', 'tideglass', 'rainhaven')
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
  d.id,
  s.direction,
  s.slug,
  s.name,
  s.short_description,
  s.access_notes,
  s.facilities_summary,
  s.cover_image_url,
  s.sort_order,
  true,
  false
FROM dest_map d
JOIN (
  VALUES
    ('niltir', 'north', 'niltir-north-dune', 'Casuarina Dune Landing (North)', 'Sheltered northern landing beneath casuarina groves facing Inner Emerald Sound (Simulated).', 'Calm morning small-craft approach from Vespera Mainland Landing (Demo).', 'Shaded timber shelter and birdwatching path (Simulated).', '/images/islands/niltir.webp', 1),
    ('niltir', 'south', 'niltir-south-sandbar', 'Tidal Sandbar Cove (South)', 'Shallow southern sandbar and heron roost zone (Simulated).', 'Accessible at mid-to-high tide via shallow-draft skiff (Demo).', 'No permanent structures; day-visit landing only (Simulated).', '/images/islands/niltir.webp', 2),

    ('mossreach', 'east', 'mossreach-east-estuary', 'Mistwood Estuary Jetty (East)', 'Brackish creek mouth and mangrove boardwalk entrance (Simulated).', '55-minute inner-channel crossing past Niltir (Demo).', 'Elevated creek boardwalk and ranger station placeholder (Simulated).', '/images/islands/mossreach.webp', 1),
    ('mossreach', 'west', 'mossreach-west-bluff', 'Limestone Bluff Overlook (West)', 'Moss-covered western ridge overlooking the mangrove labyrinth (Simulated).', 'Reached via forest trail from East Estuary Jetty (Demo).', 'Overnight eco-camp clearing (Simulated).', '/images/islands/mossreach.webp', 2),

    ('tideglass', 'west', 'tideglass-west-spit', 'Sunset Spit & Mirror Lagoon (West)', 'West-facing sand spit bordering the mirror-flat low-tide lagoon (Simulated).', '45-minute crossing across Sunlit Shoals (Demo).', 'Shallow-water wading zone; tide-dependent landing (Simulated).', '/images/islands/tideglass.webp', 1),
    ('tideglass', 'south', 'tideglass-south-shoal', 'Seagrass Meadow Shallows (South)', 'Clear southern shallows shaped by twice-daily tidal currents (Simulated).', 'Early-tide shallow-draft skiff access recommended (Demo).', 'Day-use anchorage only (Simulated).', '/images/islands/tideglass.webp', 2),

    ('rainhaven', 'north', 'rainhaven-north-ridge', 'Monsoon Ridge Landing (North)', 'Steep northern cove at the foot of the cloud-forest ridge trail (Simulated).', '85-minute outer-channel crossing via Tideglass; weather-sensitive (Demo).', 'Basecamp shelter and ridge trailhead (Simulated).', '/images/islands/rainhaven.webp', 1),
    ('rainhaven', 'east', 'rainhaven-east-cliff', 'Basalt Sea-Cliff & Cascades (East)', 'Eastern basalt headland and seasonal waterfall valley (Simulated).', 'Hike from Monsoon Ridge Landing; exposed to outer swells (Demo).', 'Viewpoint terrace; overnight pack-in camp (Simulated).', '/images/islands/rainhaven.webp', 2)
) AS s(dest_slug, direction, slug, name, short_description, access_notes, facilities_summary, cover_image_url, sort_order)
  ON d.slug = s.dest_slug
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  short_description = EXCLUDED.short_description,
  access_notes = EXCLUDED.access_notes,
  facilities_summary = EXCLUDED.facilities_summary,
  cover_image_url = EXCLUDED.cover_image_url,
  sort_order = EXCLUDED.sort_order,
  is_published = EXCLUDED.is_published,
  is_verified = EXCLUDED.is_verified;

-- 4. Seed island highlights / views into public.site_views
WITH site_map AS (
  SELECT id, slug FROM public.destination_sites
  WHERE slug IN (
    'niltir-north-dune', 'niltir-south-sandbar',
    'mossreach-east-estuary', 'mossreach-west-bluff',
    'tideglass-west-spit', 'tideglass-south-shoal',
    'rainhaven-north-ridge', 'rainhaven-east-cliff'
  )
)
INSERT INTO public.site_views (
  site_id,
  category,
  slug,
  name,
  description,
  practical_notes,
  image_url,
  sort_order,
  is_published,
  is_verified
)
SELECT
  sm.id,
  v.category,
  v.slug,
  v.name,
  v.description,
  v.practical_notes,
  v.image_url,
  v.sort_order,
  true,
  false
FROM site_map sm
JOIN (
  VALUES
    ('niltir-north-dune', 'forest', 'niltir-casuarina-ridge', 'Casuarina Dune Ridge', 'Wind-sheltered coastal woodland overlooking Inner Emerald Sound (Simulated).', 'Best visited on calm morning crossings (Demo).', '/images/islands/niltir.webp', 1),
    ('niltir-south-sandbar', 'tidal_flat', 'niltir-tidal-sandbar', 'Sheltered Tidal Sandbar', 'Gentle sandbar exposed at low tide with calm wading waters (Simulated).', 'Check simulated tide window before landing (Demo).', '/images/islands/niltir.webp', 2),
    ('niltir-south-sandbar', 'other', 'niltir-heron-roost', 'Migratory Heron Roost', 'Quiet estuarine roosting habitat for seasonal coastal birds (Simulated).', 'Observe from marked perimeter trail (Demo).', '/images/islands/niltir.webp', 3),

    ('mossreach-east-estuary', 'mangrove', 'mossreach-mangrove-labyrinth', 'Old-Growth Mangrove Labyrinth', 'Interlocking tidal channels shaded by dense estuary mangroves (Simulated).', 'Shallow-draft skiff or boardwalk access (Demo).', '/images/islands/mossreach.webp', 1),
    ('mossreach-west-bluff', 'hill', 'mossreach-limestone-overlook', 'Moss-Covered Limestone Overlook', 'Elevated limestone outcrop above the Mistwood canopy (Simulated).', 'Moderate forest trail climb (Demo).', '/images/islands/mossreach.webp', 2),
    ('mossreach-east-estuary', 'forest', 'mossreach-creek-boardwalk', 'Brackish Creek Boardwalk', 'Timber walkway following freshwater creeks into the estuary (Simulated).', 'Suitable for guided half-day walks (Demo).', '/images/islands/mossreach.webp', 3),

    ('tideglass-west-spit', 'lagoon', 'tideglass-mirror-lagoon', 'Mirror-Flat Low-Tide Lagoon', 'Reflective shallow lagoon prized for calm-day visibility (Simulated).', 'Calmest during slack tide (Demo).', '/images/islands/tideglass.webp', 1),
    ('tideglass-south-shoal', 'tidal_flat', 'tideglass-seagrass-shallows', 'Seagrass Meadow Shallows', 'Clear intertidal flats supporting coastal seagrass beds (Simulated).', 'Wading only; avoid anchor drag (Demo).', '/images/islands/tideglass.webp', 2),
    ('tideglass-west-spit', 'beach', 'tideglass-sunset-spit', 'West-Facing Sunset Spit', 'Open sandbar horizon facing the western shoals (Simulated).', 'Return before dusk if no overnight permit (Demo).', '/images/islands/tideglass.webp', 3),

    ('rainhaven-north-ridge', 'hill', 'rainhaven-cloud-ridge', 'Cloud-Forest Ridge Trail', 'Mist-draped volcanic ridge rising above the outer channel (Simulated).', 'Steep footing during monsoon fixtures (Demo).', '/images/islands/rainhaven.webp', 1),
    ('rainhaven-east-cliff', 'waterfall', 'rainhaven-monsoon-cascades', 'Seasonal Monsoon Cascades', 'Highland waterfall valley fed by seasonal coastal rains (Simulated).', 'Flow peaks in monsoon scenario (Demo).', '/images/islands/rainhaven.webp', 2),
    ('rainhaven-east-cliff', 'other', 'rainhaven-basalt-cliff', 'Basalt Sea-Cliff Viewpoint', 'Dramatic outer-channel cliff overlooking open swells (Simulated).', 'Exposed to gusts; check advisory first (Demo).', '/images/islands/rainhaven.webp', 3)
) AS v(site_slug, category, slug, name, description, practical_notes, image_url, sort_order)
  ON sm.slug = v.site_slug
ON CONFLICT (slug) DO UPDATE SET
  category = EXCLUDED.category,
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  practical_notes = EXCLUDED.practical_notes,
  image_url = EXCLUDED.image_url,
  sort_order = EXCLUDED.sort_order,
  is_published = EXCLUDED.is_published,
  is_verified = EXCLUDED.is_verified;

-- 5. Seed the 4 fictional Vespera boat routes
WITH dest_map AS (
  SELECT id, slug FROM public.destinations
  WHERE slug IN ('niltir', 'mossreach', 'tideglass', 'rainhaven')
)
INSERT INTO public.island_routes (
  slug,
  name,
  origin_label,
  destination_id,
  stop_names,
  duration_minutes,
  route_note,
  is_fictional,
  is_published,
  sort_order
)
SELECT
  r.slug,
  r.name,
  r.origin_label,
  d.id,
  r.stop_names,
  r.duration_minutes,
  r.route_note,
  true,
  true,
  r.sort_order
FROM dest_map d
JOIN (
  VALUES
    ('route-haven-niltir', 'Mainland Landing to Niltir', 'Vespera Mainland Landing', 'niltir', ARRAY['Vespera Mainland Landing', 'Niltir'], 35, 'Direct inner-sound crossing. Demo estimate only; actual crossing depends on local operator assessment.', 1),
    ('route-haven-mossreach', 'Mainland Landing to Mossreach', 'Vespera Mainland Landing', 'mossreach', ARRAY['Vespera Mainland Landing', 'Niltir', 'Mossreach'], 55, 'Follows the inner channel past Niltir before entering the Mistwood estuary. Demo estimate only.', 2),
    ('route-haven-tideglass', 'Mainland Landing to Tideglass', 'Vespera Mainland Landing', 'tideglass', ARRAY['Vespera Mainland Landing', 'Tideglass'], 45, 'Crosses open shoal waters toward Tideglass lagoon. Demo estimate only.', 3),
    ('route-outer-loop-rainhaven', 'Outer Ridge Crossing to Rainhaven', 'Vespera Mainland Landing', 'rainhaven', ARRAY['Vespera Mainland Landing', 'Tideglass', 'Rainhaven'], 85, 'Extended outer-channel crossing via Tideglass; more exposed to gusts and swell. Demo estimate only.', 4)
) AS r(slug, name, origin_label, dest_slug, stop_names, duration_minutes, route_note, sort_order)
  ON d.slug = r.dest_slug
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  origin_label = EXCLUDED.origin_label,
  destination_id = EXCLUDED.destination_id,
  stop_names = EXCLUDED.stop_names,
  duration_minutes = EXCLUDED.duration_minutes,
  route_note = EXCLUDED.route_note,
  is_fictional = EXCLUDED.is_fictional,
  is_published = EXCLUDED.is_published,
  sort_order = EXCLUDED.sort_order;

-- 6. Seed the 3 fictional Vespera local operators & their simulated services
INSERT INTO public.local_providers (
  id,
  site_id,
  category,
  business_name,
  short_description,
  phone,
  whatsapp,
  availability_notes,
  image_url,
  capacity,
  route_slugs,
  is_simulated,
  is_published,
  is_verified
)
VALUES
  (
    '10000000-0000-4000-8000-000000000001',
    (SELECT id FROM public.destination_sites WHERE slug = 'niltir-north-dune' LIMIT 1),
    'boat_operator',
    'Green Current Skiffs (Demo Operator)',
    'Simulated small-craft operator for inner-sound and estuary crossings.',
    NULL,
    NULL,
    'Morning (07:30-10:30) · Midday (12:00-15:00). Simulated demo schedule only.',
    '/images/islands/niltir.webp',
    12,
    ARRAY['route-haven-niltir', 'route-haven-mossreach'],
    true,
    true,
    false
  ),
  (
    '10000000-0000-4000-8000-000000000002',
    (SELECT id FROM public.destination_sites WHERE slug = 'rainhaven-north-ridge' LIMIT 1),
    'boat_operator',
    'Vespera Island Co-op Launch (Demo Operator)',
    'Simulated multi-island launch serving both inner shoals and outer ridge crossings.',
    NULL,
    NULL,
    'Morning (08:00-11:30) · Afternoon (14:00-17:30). Simulated demo schedule only.',
    '/images/islands/rainhaven.webp',
    20,
    ARRAY['route-haven-niltir', 'route-haven-tideglass', 'route-outer-loop-rainhaven'],
    true,
    true,
    false
  ),
  (
    '10000000-0000-4000-8000-000000000003',
    (SELECT id FROM public.destination_sites WHERE slug = 'tideglass-west-spit' LIMIT 1),
    'boat_operator',
    'Tideglass Lagoon Boats (Demo Operator)',
    'Simulated shallow-draft boat for lagoon and mangrove approaches.',
    NULL,
    NULL,
    'Early Tide (06:45-09:45) · Late Afternoon (15:30-18:00). Simulated demo schedule only.',
    '/images/islands/tideglass.webp',
    8,
    ARRAY['route-haven-tideglass', 'route-haven-mossreach'],
    true,
    true,
    false
  )
ON CONFLICT (id) DO UPDATE SET
  site_id = EXCLUDED.site_id,
  category = EXCLUDED.category,
  business_name = EXCLUDED.business_name,
  short_description = EXCLUDED.short_description,
  availability_notes = EXCLUDED.availability_notes,
  image_url = EXCLUDED.image_url,
  capacity = EXCLUDED.capacity,
  route_slugs = EXCLUDED.route_slugs,
  is_simulated = EXCLUDED.is_simulated,
  is_published = EXCLUDED.is_published,
  is_verified = EXCLUDED.is_verified;

INSERT INTO public.provider_services (
  id,
  provider_id,
  service_name,
  description,
  capacity_limit,
  indicative_price_bdt,
  price_unit,
  is_published,
  is_verified
)
VALUES
  (
    '20000000-0000-4000-8000-000000000001',
    '10000000-0000-4000-8000-000000000001',
    'Inner Sound Skiff Crossing (Demo)',
    'Simulated small-craft transfer between Mainland Landing, Niltir, and Mossreach.',
    12,
    NULL,
    'simulated demo',
    true,
    false
  ),
  (
    '20000000-0000-4000-8000-000000000002',
    '10000000-0000-4000-8000-000000000002',
    'Multi-Island Co-op Launch (Demo)',
    'Simulated group launch serving Niltir, Tideglass, and the Outer Ridge crossing to Rainhaven.',
    20,
    NULL,
    'simulated demo',
    true,
    false
  ),
  (
    '20000000-0000-4000-8000-000000000003',
    '10000000-0000-4000-8000-000000000003',
    'Shallow-Draft Lagoon & Mangrove Charter (Demo)',
    'Simulated shallow-draft boat tuned for Tideglass lagoon and Mistwood estuary creeks.',
    8,
    NULL,
    'simulated demo',
    true,
    false
  )
ON CONFLICT (id) DO UPDATE SET
  provider_id = EXCLUDED.provider_id,
  service_name = EXCLUDED.service_name,
  description = EXCLUDED.description,
  capacity_limit = EXCLUDED.capacity_limit,
  indicative_price_bdt = EXCLUDED.indicative_price_bdt,
  price_unit = EXCLUDED.price_unit,
  is_published = EXCLUDED.is_published,
  is_verified = EXCLUDED.is_verified;
