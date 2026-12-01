# Islevia — Sonadia Island Edition
## Product Change Specification & AI Agent Implementation Prompt

**Document purpose:** Replace the fictional multi-island Vespera demo with a single-destination Sonadia Island experience, add directional site discovery, introduce Supabase as the database, and add local tourism/boat contact and inquiry workflows.

**Project brand:** Islevia  
**Project title:** Islevia — Sonadia Island Discovery & Trip Planner  
**Tagline:** Discover Beyond the Shore.  
**Primary destination:** Sonadia Island, Bangladesh

---

# PART A — PRODUCT CHANGE SPECIFICATION

## 1. Overall direction

Transform the existing Islevia application into a destination-focused tourism and trip-planning platform for **Sonadia Island only**.

The application should no longer present Vespera or multiple fictional islands as destinations. Sonadia Island becomes the single main destination. Within Sonadia, visitors choose a site/side of the island and explore its detailed views, natural features, services, local contacts, and trip options.

Keep the existing overall product workflow, visual quality, responsive behavior, advisory experience, route/boat request concepts, and offline-first approach wherever they remain relevant. This is an evolution of the existing project, not a ground-up rewrite.

## 2. Single destination: Sonadia Island

Remove the existing multi-island destination catalogue from the visitor-facing experience and replace it with one destination:

- Sonadia Island

The main destination page should introduce Sonadia Island with a strong hero image, concise overview, location/context information, highlights, and clear actions to explore its sites or plan a visit.

Do not keep Niltir, Mossreach, Tideglass, Rainhaven, Vespera, or fictional island routes as active visitor destinations.

Historical references may remain in Git history. Remove obsolete content from the active UI, active seed data, and current project documentation.

## 3. Site / side selection within Sonadia

Visitors must be able to choose which part of Sonadia Island they want to explore.

The initial directional site structure is:

1. North Side
2. South Side
3. East Side
4. West Side

Use these as the initial site categories requested for the product. Before publishing real-world descriptions, coordinates, access information, facilities, or claims about what exists in each direction, verify them from reliable local/official sources or from information supplied by the project owner. If a site's details have not yet been verified, label them as draft/unverified in the management data and do not invent facts.

### Site discovery experience

Show the four directional sites as visually distinct cards or a clear island-side selector. Each should have:

- Site name and direction
- Cover image
- Short verified description
- Available views/attractions
- Available facilities/services, if verified
- Local providers relevant to that site
- Boat/access information, if verified
- A clear “Explore this site” action

Selecting a site must navigate to a **separate detail page/route**, not open a popup or modal.

Suggested routes:

- `/sonadia`
- `/sonadia/north`
- `/sonadia/south`
- `/sonadia/east`
- `/sonadia/west`

Use the project's existing routing conventions if they differ, but preserve the separate-page behavior.

## 4. View types and attractions

Within a site, visitors should be able to explore different view/experience categories, such as:

- Beach View
- Forest View
- Hill View

These are view/experience categories, not additional islands and not necessarily four separate geographic directions.

Important:
- A site may have one or more view categories.
- Do not assume every direction has every view category.
- The relationship between a site and its views must be data-driven.
- Only display a view category when there is a corresponding verified attraction/content record.
- The user should be able to open a view/attraction and see its detail page or dedicated detail section with photos, description, practical information, and related local services.

Suggested data hierarchy:

`Sonadia Island → Directional Site → View / Attraction → Related Local Services`

## 5. Landing page and page flow

The landing page is an informational introduction only. It should not contain the full booking/request form or popup-based workflows.

### Landing page content

The landing page should contain:

- Islevia branding and navigation
- Sonadia Island hero section
- Short destination introduction
- A few key highlights
- Directional site previews
- What visitors can do on Islevia
- Weather/travel-awareness explanation
- Local community/provider introduction
- Clear navigation actions

### Navigation behavior

The landing page's primary actions must navigate to separate pages:

- “Explore Sonadia” → Sonadia destination page
- “Explore North/South/East/West” → relevant site detail page
- “Plan Your Trip” → trip-planning page
- “Contact Local Providers” → local services/providers page or relevant site section

Do not use popups for the main application workflows. Forms and detailed information should live on their own pages.

## 6. Trip planning and request workflow

Keep the existing trip-planning concept and adapt it to Sonadia.

Visitors should be able to provide the information required for an inquiry/request, such as:

- Selected site/side
- Selected view/attraction, where relevant
- Travel date
- Number of visitors
- Day trip or overnight plan, if applicable
- Required services
- Boat requirement, if applicable
- Tent/camping requirement, if offered and verified
- Accommodation/resort requirement, if offered and verified
- Additional message or special request
- Visitor name and contact number
- Preferred contact method

Only show service choices that have been added and verified in the database.

A visitor submission should create a persistent inquiry/request record in Supabase and show a clear confirmation/reference number.

Do not describe a request as a confirmed booking. It remains an inquiry/request until the relevant local provider or boat operator confirms it through the agreed process.

## 7. Local providers, boat operators, and negotiation/contact

A key product capability is connecting visitors with people who actually provide services around Sonadia.

The platform should support records for local providers such as:

- Boat operators / boat owners
- Local tour guides or destination helpers
- Tent/camping providers
- Resorts/accommodation providers, only where verified and offered
- Other locally available tourism services, when approved

Each provider profile/listing may contain:

- Provider/business name
- Service category
- Site/area served
- Short description
- Contact phone number
- WhatsApp contact, if supplied
- Available services
- Capacity or service limits, if supplied
- Indicative price/rate, only if supplied and clearly labelled as indicative
- Availability/contact notes, if supplied
- Images, if supplied and licensed
- Published/verified status

### Visitor-to-provider interaction

Visitors must be able to:

1. Browse relevant local providers.
2. Open a provider's details.
3. Contact the provider using the verified phone/WhatsApp details, where available.
4. Submit an inquiry/request for a group, for example a request for four visitors.
5. State their requirements and ask for a quote.
6. Discuss/negotiate directly with the provider using the provider's supplied contact channel.

The platform must not invent prices, availability, phone numbers, or provider identities.

If a provider contact channel is unavailable, show “Contact details not yet available” rather than a fake button or fake number.

### Request routing

A request may be associated with:
- A specific boat operator, or
- A selected local provider, or
- A general site-level inquiry when the visitor has not selected a provider.

Store the selected provider/site/service association in the request record.

### No login requirement in this phase

Do not build a visitor login or password requirement. Visitors should be able to browse and submit requests without creating an account.

The current instruction also says not to add a provider/boat-operator login page at this stage. Therefore:
- No login page for visitors.
- No login page for local providers or boat operators in this phase.
- Do not create an insecure public provider dashboard.
- Provider responses/negotiation should initially happen through the provider's verified external contact channel or a manually managed workflow.
- Keep the database model extensible for authenticated provider dashboards in a later phase, but do not implement authentication now.

## 8. Supabase database integration

Replace the current purely local seeded-data-only architecture for persistent destination/provider/request records with Supabase.

The project owner will create the Supabase project and provide the project URL and the appropriate public client key through a local environment file when requested.

### Credentials required from the owner

When implementation reaches the Supabase connection stage, ask the owner for:

- Supabase Project URL
- Supabase publishable key or legacy anon/public key

Use environment variable names consistent with the installed Supabase SDK, preferably:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

If the project uses the newer publishable-key convention, use a clearly named variable such as `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` consistently.

Do not ask the owner to paste a service-role key into frontend code. Never expose a service-role key through a `NEXT_PUBLIC_` variable, browser bundle, source code, logs, screenshots, or Git.

If a privileged server-side operation genuinely requires a service-role key, explain why and request it separately only after approval; store it only in a server-only environment variable. Prefer Row Level Security and least-privilege policies.

Do not fabricate Supabase credentials or create a fake `.env` file containing made-up values.

### Suggested database tables

Inspect the existing code and design the smallest appropriate schema. The following is a starting point, not a requirement to create unnecessary tables:

1. `destinations`
   - One active record for Sonadia Island.
   - Name, slug, summary, description, hero image, location metadata, published status.

2. `destination_sites`
   - Four directional site records: north, south, east, west.
   - Destination foreign key, name, direction, slug, description, cover image, coordinates only if verified, published/verified status, sort order.

3. `site_views` or `attractions`
   - View/attraction records linked to a site.
   - Category such as beach, forest, hill, other.
   - Name, description, image, practical notes, verification status, sort order.

4. `local_providers`
   - Provider/business details, category, contact channels, area/site served, published status, verification status.

5. `provider_services`
   - Services offered by a provider, service details, indicative price only if supplied, capacity/availability notes only if supplied.

6. `trip_inquiries`
   - Visitor contact details, selected site/view/provider, travel date, party size, trip type, requested services, message, preferred contact method, status, reference number, timestamps.

7. `boat_requests` or a unified request table
   - Reuse the existing request model if practical. Avoid duplicate request systems if one unified request table can represent boat and local-service inquiries cleanly.

8. `condition_observations` (optional)
   - Only if the existing conditions/advisory workflow needs persistent observations. Keep the current demo condition data clearly labelled as simulated unless a verified real data source is later supplied.

Use UUID primary keys, timestamps, foreign keys, constraints, and indexes where appropriate. Add migrations in the project's established Supabase migration location.

### Security and Row Level Security

Enable RLS on tables that are exposed through the Supabase client.

At minimum:
- Public visitors may read only published destination/site/view/provider/service records.
- Public visitors may submit an inquiry through a carefully constrained insert policy or a server-side validated endpoint.
- Public visitors must not be able to read all visitors' private contact details or inquiry records.
- Public users must not be able to update/delete provider records or change request statuses.
- Provider/admin write operations must not be made public merely because login is not implemented yet.
- Do not expose private contact data beyond what the provider explicitly chooses to publish.

If a safe public insert policy cannot be implemented with the current architecture, use a server-side route with validation and rate limiting rather than opening broad table permissions.

Document the access model and its current limitations.

## 9. Offline and synchronization behavior

Preserve the existing PWA and offline-first behavior.

Adapt it carefully for the new Supabase-backed architecture:

- Cache public Sonadia destination/site/view/provider data for offline browsing.
- Show cached-data timestamps and stale-data notices.
- Allow a visitor to prepare an inquiry while offline.
- Store offline submissions in IndexedDB.
- When connectivity returns, submit queued requests to Supabase through the approved secure path.
- Prevent duplicate submissions using a stable client-generated idempotency key.
- Show accurate states such as `Queued offline`, `Submitting`, `Submitted`, `Failed`, and `Needs attention`.
- Do not label a request as submitted until Supabase confirms it.
- If the backend cannot be reached, preserve the request locally and explain the state.

Do not silently claim successful synchronization.

## 10. Weather and travel-awareness behavior

Preserve the existing advisory feature and its four states:

- Favourable
- Caution
- Unfavourable
- Cannot assess

However:
- Remove fictional Vespera condition profiles and island-specific assumptions.
- Do not invent real Sonadia weather, tide, wave, wind, or marine safety data.
- Unless the owner supplies a verified data source and authorizes its integration, keep conditions explicitly labelled as demo/simulated or unavailable.
- Never present illustrative thresholds as official maritime safety standards.
- Do not claim that Islevia guarantees a safe journey.
- Keep the advisory logic transparent and deterministic.

The product can later integrate a verified real weather/marine source, but that is not authorized by this specification.

## 11. Images and visual assets

The owner plans to replace the current images separately.

For this implementation:
- Remove the four fictional island identities and their image associations from active content.
- Prepare the UI and database to support a distinct image for Sonadia Island, each directional site, each attraction/view, and each provider.
- Use existing safe image fallbacks until the owner supplies approved Sonadia images.
- Do not reuse fictional Vespera island photos as if they depict Sonadia.
- Do not scrape or hotlink random images.
- Do not invent image filenames or source URLs.
- Record image attribution/licensing when assets are supplied.

## 12. Preserve the existing features

Unless explicitly replaced above, retain the existing project capabilities and quality:

- Responsive nature-first design
- Landing page and clear navigation
- Destination discovery
- Trip planning
- Conditions and advisory explanations
- Route/access preview where verified data exists
- Boat request concept
- Request status tracking
- Local provider contact/inquiry
- Offline/PWA support
- Accessible status labels and keyboard navigation
- Loading, error, empty, and success states
- Existing tests and code quality standards

Remove/replace only the parts that are explicitly changed:
- Multiple fictional islands → one Sonadia Island
- Fictional island cards → Sonadia directional sites
- Fictional routes/operators/conditions → Sonadia data model and verified or explicitly unavailable records
- Local-only persistence for new persistent records → Supabase-backed storage, while retaining IndexedDB for offline cache/queue
