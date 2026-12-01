-- Islevia — Sonadia Island Edition
-- Migration 0003: Grant least-privilege table permissions to anon/authenticated
-- so RLS policies can evaluate SELECT on public catalog tables and INSERT on trip_inquiries.

GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON
  public.destinations,
  public.destination_sites,
  public.site_views,
  public.local_providers,
  public.provider_services
TO anon, authenticated;

GRANT INSERT ON public.trip_inquiries TO anon, authenticated;
