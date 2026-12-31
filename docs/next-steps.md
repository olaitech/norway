# Next Steps

## Required Reading For Major Tasks

Before making major design or content changes, future Codex/Copilot tasks must
read:

- [project-vision.md](./project-vision.md)
- [design-system.md](./design-system.md)
- [site-structure.md](./site-structure.md)
- [next-steps.md](./next-steps.md)

All major work should preserve the calm, cinematic Scandinavian direction
defined in `project-vision.md`: atmospheric, trustworthy, useful, visually
premium and never a generic tourism-template experience.

## Next major initiative: Norway trip planner (December 2026)

Phase 1 local foundation is implemented behind `TRAVEL_PLANNER_DEV_ENABLED=true`
in development only. See [travel-planner-roadmap.md](./travel-planner-roadmap.md)
section 0 and [travel-planner-phase1.md](./travel-planner-phase1.md) for evidence,
provider status and remaining production gates. This is not a public rollout.

Kartverket/Leaflet is the preferred development default after Phase 2.1 owner
testing; MapLibre/OpenFreeMap remains a selectable alternative. See
[Phase 2.1 evidence](./travel-planner-phase21.md). Use the [current Phase 2 plan](./travel-planner-phase2-plan.md) and
[competitive UX research](./travel-planner-competitive-ux.md) for the four
journeys, bounded implementation priorities and acceptance criteria. Preserve
the Phase 1 foundation and all provider/security/release gates.

Every task and milestone must also meet [SEO-STANDARD.md](./SEO-STANDARD.md).
The [focused baseline](./seo-standard-baseline-2026-12-30.md) records current
checks, targeted corrections and outstanding launch evidence. Continue the
authorized planner foundation; this standard does not authorize another phase.

The owner-approved [Phase 2 local implementation](./travel-planner-phase2.md) now
delivers bounded workspace/editor/discovery interactions. Live routing, network
detours and conditions remain provider-gated. The [commercial architecture](./travel-planner-commercial-architecture.md)
is future requirements only; free core planning is preserved. No production
replacement or deployment is approved. Use the current repository state at kickoff, not historical snapshots.
The prior work plan below is retained as historical baseline/checklist only;
recheck outstanding items and do not reopen resolved issues.

Read [project-vision.md](./project-vision.md),
[seo-pages.md](./seo-pages.md), [site-structure.md](./site-structure.md),
the design and UX guides, the security maintenance procedure, and the
minimal-change and code-review guides before implementation.

### Phase 0 — Baseline and feasibility (before writing planner code)

- Start with a fresh copy of the current branch and inspect the existing
  `/map` page, MapExplorer, map data, ferry-board implementation and current
  dependencies. Preserve unrelated changes and established functionality.
- Export Search Console page and query data for the map and site; compare
  equivalent periods and relevant intents, including road map, road trip,
  driving and directions. Keep the private metrics outside this public repo.
- Crawl the live site (Screaming Frog or an equivalent crawler). Audit
  status/redirects, canonical URLs, indexability, duplicate/near-duplicate
  content, metadata, internal links and orphan pages. Establish a baseline
  for existing SEO/AEO checks, mobile behavior and performance. Follow the
  SEO policy in [seo-pages.md](./seo-pages.md); report evidence before
  proposing deletions or noindex changes.
- Evaluate existing Leaflet versus MapLibre GL JS/vector maps; rendering
  library, tile/style provider, geocoding, routing and POI data are separate
  choices. Compare route quality, zoom detail, attribution, traffic quotas,
  caching/redistribution rights, commercial terms, mobile performance and
  realistic monthly cost. MapLibre is a candidate, not a provider or a
  commitment. Do not assume public demo or community endpoints are a
  production-ready free backend.
- Investigate NOBIL for chargers, OpenStreetMap and official Norwegian
  sources for POIs/trails/road network, Entur and the existing ferry board
  for ferry services, and relevant Norwegian road/toll data providers.
  Verify API availability, license, update frequency, geographic coverage,
  cost, credential requirements, data quality and permitted caching before
  integrating. No secrets in the browser or repository; protect server
  endpoints with validation, rate limits and quotas.
- Agree an operating budget, request limits, cache policies and cost
  alerts/hard caps where supported. No paid subscriptions or new external
  service commitments without approval. Record provider decisions, expected
  limitations and fallback behavior before implementation.
- Pilot on Helgelandskysten/Fv17, using a small set of verified journeys
  containing realistic stops and ferry crossings. Expand nationwide only
  after the pilot is useful, accurate, affordable and reliable.

### Phase 1 — Detailed map and exploration

- Retain `/map`, existing destination/route links and outbound planning
  options. Make map geography, roads, names, terrain and fjords readable.
- Show relevant data progressively with zoom/viewport, marker clustering,
  sensible category filters and deferred loading; do not request or draw
  every POI in Norway at once. Use a readable basemap (not necessarily dark)
  inside the premium Nordic interface.
- Add layers for EV chargers, fuel, trails/hikes, scenic viewpoints,
  attractions, beaches, camping, accommodation, restaurants, grocery stores,
  rest areas, parking, public toilets and ferry terminals, according to
  verified coverage. Later add road closures, roadworks, toll points and
  other transport/weather-relevant information when reliable sources exist.
- Allow category toggles and useful detail on tap without clutter; ensure
  touch targets, keyboard-friendly alternative lists, accessible labels,
  reduced motion, graceful loading and empty/error states. Avoid page
  scroll conflicts and preserve mobile speed.

### Phase 2 — Route planning

- Inputs for origin/destination and ordered optional waypoints; allow search,
  adding/removing/reordering stops, and recalculate route, distance and
  estimated time. Distinguish driving time, stop time and crossing/transfer
  time; support realistic buffers and departure date/time when needed.
- Discover POIs along the selected route using a bounded corridor and
  preferably actual added driving time rather than straight-line distance
  alone. Let travellers filter by distance/detour, category and available
  time. Show the effect of adding a stop before committing it.
- Provide route summary and accessible stop list, allow changing the
  route without losing existing stops, and retain external navigation as
  a fallback. Test a multi-stop Helgeland journey before national expansion
  (Bergen to Bodø is a later nationwide scenario).
- No silent assumptions about road/ferry availability; expose routing
  limitations and handle partial results or provider outages safely.

### Phase 3 — Norway-specific travel intelligence

- Reuse/extend the existing ferry data rather than introducing a redundant
  integration. Use date/time and route direction, planned departures and
  crossings, uncertainty in waits, and last successful fetch time.
- Calculate whether a proposed detour still fits the planned ferry departure
  with a visible buffer. Do not guarantee that users will catch a ferry;
  real queues, capacity, weather, changes and delays may invalidate estimates.
- Add estimated tolls, ferry fares, fuel/charging and total trip budget using
  vehicle class, applicable discounts, dates, distance and transparent user
  assumptions as data permits. Separate verified charges from estimates or
  unknown amounts; never display missing prices as zero. Accommodation and
  other travel costs can remain optional user estimates.
- Add traffic/closure and seasonal warnings only where trustworthy sources
  support them. Show source, coverage, last successful update and stale-data
  warnings; fail gracefully. This is planning guidance, not live navigation
  or a guarantee of safe passage.

### Phase 4 — Personalisation and sharing (after core validation)

- Explore preferences such as family travel, budget backpacker/surfing,
  accessible/slow trips and scenic journeys; filters should help, never
  hide essential warnings or fabricate suitability.
- Evaluate local saving, shareable routes and eventually passenger/driver
  collaboration on the same itinerary. Begin with a no-account flow where
  practical. Private or shared route state needs scoped authorization,
  non-guessable or access-controlled sharing, revocation and privacy review.
- Keep route-specific URLs and private plans out of search indexes and
  sitemaps; avoid recording precise user locations or itinerary details in
  analytics by default. See [site-structure.md](./site-structure.md).

### Acceptance gates and measurement

- Before each phase: identify exact scope, sources/terms, baseline and
  acceptance tests; implement in small reviewable changes on a feature
  branch. Do not begin the next phase before verifying the prior one.
- Test representative routes, closures/unavailable data, ferry timing and
  detour recalculation, unknown prices, slow/error responses, desktop and
  mobile, keyboard and reduced motion. Compare against independent reliable
  sources where available.
- Run relevant lint, TypeScript, production build, SEO/AEO, accessibility
  and live crawlability checks at an appropriate deployment checkpoint;
  compare existing canonical paths, rendered metadata and performance.
  Separate docs-only work from implementation and deployment approval.
- Measure consent-respecting map interactions, route starts/completions,
  stops added, useful filter engagement, saves/shares and returning visits;
  monitor latency, API errors/cache hits/cost and organic clicks, impressions,
  indexing and query intent. Compare before/after using consistent tracking.
- Publish gradually, with an explicit fallback/rollback plan for the map.
  Preserve the stable experience until the new one passes the pilot gates.
  Avoid expanding unrelated articles or indexing generated route/POI pages
  as a shortcut to traffic.

## Current Implementation Snapshot

The current workspace includes:

- A homepage flow of `PrismaHero`, `Coastal Memory` fisherman video,
  `WaysIntoNorway`, `AmbientDivider` and `FeaturedDestinations`.
- A shared global footer with links to destinations, routes, journal, map,
  responsible travel, guide pages and information/legal pages.
- Basic professional pages for about, contact, privacy policy, privacy
  settings and terms.
- SEO-friendly routes for `/norway-road-trip-routes`,
  `/lofoten-travel-guide` and `/fjords-of-norway`.
- Warm beige editorial card styling for homepage planning/archive cards and
  destination text panels.
- Adjusted homepage spacing to avoid large empty scroll areas between sections
  and above the footer.
- A cached Entur-powered Nordland ferry board with 14 grouped connections in
  the Norway Ferry Guide, with the former road-trip anchor retained as a link
  to the live section.

## Historical Work Plan (recheck at kickoff)

### 1. Stabilize The Project After Map Experiments

Goal: establish a reliable baseline before expanding features or content.

- Review the recent `/map` page and arrival-map changes together as one
  coherent user flow.
- Confirm that existing interactive map functionality, route links and
  destination links still work as intended.
- Check desktop and mobile layout behavior, overflow and reduced-motion
  presentation.
- Avoid further redesign work until warnings and obvious regressions are
  resolved.
- Keep unrelated refactors out of this stabilization pass.

Completion criteria:

- `/map` loads cleanly and remains usable.
- The arrival-map section supports rather than obscures travel planning.
- No known regressions from recent experiments remain unresolved.

### 2. Resolve Browser Warnings And Visible Text Issues

Goal: remove avoidable browser-console noise and correct visible copy before
additional page development.

Checklist:

- Fix the duplicate React child key warning involving `/routes`.
- Fix the logo image loading/priority warning using the appropriate current
  Next.js image API for the installed project version.
- Replace visible encoded Norwegian text such as `Bod\u00f8` and
  `Troms\u00f8` with real characters.
- Check related visible names such as `Vesterålen` for correct display.
- Run lint/build and inspect the affected views in the browser after fixes.

Required visible spellings:

- `Bodø`
- `Tromsø`
- `Vesterålen`

Completion criteria:

- No duplicate `/routes` key warning on the affected UI.
- No actionable logo image LCP/loading warning on the affected above-the-fold
  view.
- No escaped or corrupted Norwegian characters visible to users.

### 3. Improve The Map Page With The Real Map Image

Goal: make `/map` feel like a premium, credible travel-planning experience
rather than an abstract visual experiment.

Primary visual asset:

- `/images/map/map-norway.jpg`

Direction:

- Use the real map image as the foundation for the Northern Norway arrival-map
  presentation.
- Keep any overlay route lines, markers or motion restrained and geographically
  supportive.
- Preserve map readability; do not darken or cover important details.
- Retain useful OpenStreetMap and external route-planning functionality already
  present elsewhere on the page.
- Continue to respect reduced-motion preferences and mobile layout needs.

Completion criteria:

- The map feature is visually cinematic while remaining recognizably useful as
  a map.
- No abstract coastline substitute replaces the real image.
- Practical travel-planning links remain available.

### 4. Deepen SEO Content And Resolve Canonical Route Pairs

Goal: turn the current route shells/aliases into a clear, non-duplicative SEO
structure with useful practical content.

Recently completed or represented foundation pages:

- `/about`
- `/contact`
- `/privacy`
- `/privacy-settings`
- `/responsible-travel`
- `/terms`
- `/destinations`
- `/norway-road-trip-routes`
- `/lofoten-travel-guide`
- `/fjords-of-norway`

Before implementation:

- Confirm whether `/norway-road-trip-routes` should become canonical or
  whether `/routes` should remain canonical with redirects/canonical metadata.
- Confirm whether `/lofoten-travel-guide` should become canonical or whether
  `/lofoten` should remain canonical with redirects/canonical metadata.
- Review [seo-pages.md](./seo-pages.md) and avoid creating conflicting
  navigation or duplicated thin content.

Content priorities:

- A practical route-selection framework by region, season and trip length.
- Strong links to Lofoten, Helgeland, Northern Norway arrival gateways and the
  map experience.
- Realistic pacing, ferry/logistics awareness and weather flexibility.
- Human editorial writing that supports search intent without keyword filler.
- Fjord travel guidance with concrete regions, pacing and transport context.
- Planned one-week and ten-day itinerary pages that do not overpromise all of
  Norway in too little time.

Completion criteria:

- Canonical URL strategy is clear.
- Each page provides meaningful planning value, not only cinematic presentation.
- Internal links connect naturally to maps, routes, seasonal guidance and
  destinations.

## Historical Work Order

This sequence predates the December 2026 planner priority. Use the new phased initiative above; check these items only where still relevant:

1. Stabilize `/map` and assess current recent changes.
2. Resolve warnings and visible encoding issues.
3. Refine the real-image arrival-map presentation.
4. Resolve canonical strategy and deepen SEO guide content.
5. Continue broader content and editorial development only after the above
   baseline is reliable.

## Implementation Guardrails

- Keep the cinematic, quiet, Nordic identity intact.
- Prefer real landscape and map visuals over generic or decorative substitutes.
- Do not use loud animation, cluttered components or generic tourism marketing
  patterns.
- Maintain accessibility, performance and mobile quality as part of every
  major change.
- Inspect existing route, component and data patterns before implementing new
  work.
- Verify factual/travel-planning content before treating it as publication
  ready.
- Run appropriate verification for code changes, normally `npm run lint` and
  `npm run build`, plus browser inspection for visual or console-warning work.

## Later Opportunities

After the planner foundations and relevant outstanding work are complete:

- Expand high-intent guides for Lofoten, fjords and Norway itineraries.
- Develop a stronger premium Journal archive.
- Add responsible-travel and local-context content.
- Plan a partner/media-kit page when content depth and visual consistency are
  established.
- Implement a real privacy preference system only when the site actually uses
  optional cookies, analytics, embedded media or marketing scripts. Future
  implementation must block non-essential analytics before consent, store
  consent locally, allow changes from `/privacy-settings`, cover necessary,
  analytics, embedded media and marketing categories, and keep the UI
  GDPR-friendly, transparent and aligned with the premium Scandinavian design.
- Prepare the platform for future travel collaborations without compromising
  editorial trust.

<!-- BEGIN:recent-seo-aeo-foundation -->
## Recently completed SEO/AEO foundation

Completed foundation work:
- Googlebot/browser crawlability was verified with `npm run check:crawlability:live`.
- The tested live routes returned exact matching HTML for Googlebot and normal browser user agents.
- `robots.txt` now lives at `app/robots.txt` so it can include custom Content-Signal directives.
- `Content-Signal: search=yes, ai-input=yes, ai-train=yes` is intentional.
- `llms.txt` and `llms-full.txt` are served publicly from `public/`.
- PageSpeed desktop was observed at Performance 99, Accessibility 93, Best Practices 100, SEO 100 and Agentic Browsing 2/3.

Do not redo this foundation unless explicitly requested. Future SEO/AEO work should focus on content depth, internal linking, Search Console follow-up, structured data validation and page-specific improvements.
<!-- END:recent-seo-aeo-foundation -->


## Phase 3A local geographic discovery — 30 December 2026

[Phase 3A](travel-planner-phase3a.md) adds official nationwide names and a licensed Helgeland POI snapshot, preserving Leaflet default, MapLibre alternative and the single-scroll workspace. The [source registry](travel-planner-data-sources.md) separates verified rights from unresolved access and independent facility validation. Next: owner review, 30 human-reviewed pilot records, sustainable extract refresh, production-wide budgets and granted routing/traffic/charging integration. Validate the January WMTS replacement after launch. Keep all permanent SEO-STANDARD.md gates; no POI/filter landing-page generation or production release is authorized.

## Phase 4A — local routing foundations, 31 December 2026

Phase 3A is owner-accepted. [Phase 4A](travel-planner-phase4a.md) implements local server/provider adapters, independent route rendering in both engines, source estimates, bounded recalculation and selected-route geographic discovery. Credentials are absent, so actual Norwegian road/ferry journeys remain explicitly unvalidated. Owner next supplies issued Ruteplan access privately after current terms/cache review; then run the bounded pilot smoke check and manually inspect Fv17/ferry correctness. No provider/demo bypass, paid activation, production endpoint, commit/push/deployment or new SEO pages. Permanent SEO-STANDARD.md gates and free core continue.
