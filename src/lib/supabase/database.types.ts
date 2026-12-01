export type SiteDirection = "north" | "south" | "east" | "west";
export type ViewCategory =
  | "beach"
  | "forest"
  | "hill"
  | "lagoon"
  | "mangrove"
  | "tidal_flat"
  | "waterfall"
  | "other";
export type ProviderCategory =
  | "boat_operator"
  | "tour_guide"
  | "tent_camping"
  | "accommodation"
  | "other";
export type InquiryTripType = "day" | "overnight";
export type PreferredContactMethod = "phone" | "whatsapp";
export type InquiryStatus =
  | "submitted"
  | "pending_provider"
  | "confirmed"
  | "declined";

export type DestinationRow = {
  id: string;
  slug: string;
  name: string;
  country: string;
  region_label?: string | null;
  summary: string;
  description: string;
  hero_image_url: string | null;
  category_tags?: string[];
  natural_highlights?: string[];
  is_fictional?: boolean;
  is_published: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
};

export type DestinationSiteRow = {
  id: string;
  destination_id: string;
  direction: SiteDirection;
  slug: string;
  name: string;
  short_description: string;
  access_notes: string | null;
  facilities_summary: string | null;
  cover_image_url: string | null;
  latitude: number | null;
  longitude: number | null;
  sort_order: number;
  is_published: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
};

export type SiteViewRow = {
  id: string;
  site_id: string;
  category: ViewCategory;
  slug: string;
  name: string;
  description: string;
  practical_notes: string | null;
  image_url: string | null;
  sort_order: number;
  is_published: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
};

export type LocalProviderRow = {
  id: string;
  site_id: string | null;
  category: ProviderCategory;
  business_name: string;
  short_description: string;
  phone: string | null;
  whatsapp: string | null;
  availability_notes: string | null;
  image_url: string | null;
  capacity?: number | null;
  route_slugs?: string[];
  is_simulated?: boolean;
  is_published: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
};

export type IslandRouteRow = {
  id: string;
  slug: string;
  name: string;
  origin_label: string;
  destination_id: string;
  stop_names: string[];
  duration_minutes: number;
  route_note: string;
  is_fictional: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type ProviderServiceRow = {
  id: string;
  provider_id: string;
  service_name: string;
  description: string | null;
  capacity_limit: number | null;
  indicative_price_bdt: number | null;
  price_unit: string | null;
  is_published: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
};

export type TripInquiryInsert = {
  reference_code: string;
  idempotency_key: string;
  site_id: string;
  view_id?: string | null;
  provider_id?: string | null;
  travel_date: string;
  visitor_count: number;
  trip_type: InquiryTripType;
  requested_services: string[];
  needs_boat: boolean;
  needs_camping: boolean;
  needs_accommodation: boolean;
  visitor_name: string;
  visitor_phone: string;
  preferred_contact: PreferredContactMethod;
  message?: string | null;
  status?: "submitted";
};

export type TripInquiryRow = TripInquiryInsert & {
  id: string;
  created_at: string;
  updated_at: string;
  status: InquiryStatus;
};

export type TripInquiryPublicStatus = {
  reference_code: string;
  status: InquiryStatus;
  travel_date: string;
  visitor_count: number;
  trip_type: InquiryTripType;
  site_id: string;
  provider_id: string | null;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      destinations: {
        Row: DestinationRow;
        Insert: Partial<DestinationRow>;
        Update: Partial<DestinationRow>;
        Relationships: [];
      };
      destination_sites: {
        Row: DestinationSiteRow;
        Insert: Partial<DestinationSiteRow>;
        Update: Partial<DestinationSiteRow>;
        Relationships: [];
      };
      site_views: {
        Row: SiteViewRow;
        Insert: Partial<SiteViewRow>;
        Update: Partial<SiteViewRow>;
        Relationships: [];
      };
      local_providers: {
        Row: LocalProviderRow;
        Insert: Partial<LocalProviderRow>;
        Update: Partial<LocalProviderRow>;
        Relationships: [];
      };
      island_routes: {
        Row: IslandRouteRow;
        Insert: Partial<IslandRouteRow>;
        Update: Partial<IslandRouteRow>;
        Relationships: [];
      };
      provider_services: {
        Row: ProviderServiceRow;
        Insert: Partial<ProviderServiceRow>;
        Update: Partial<ProviderServiceRow>;
        Relationships: [];
      };
      trip_inquiries: {
        Row: TripInquiryRow;
        Insert: TripInquiryInsert;
        Update: Partial<TripInquiryInsert>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_inquiry_status_by_reference: {
        Args: { p_reference_code: string };
        Returns: TripInquiryPublicStatus[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
