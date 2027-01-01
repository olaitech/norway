# Trips Norway Travel Planner 2.0: discovery and master roadmap

## Phase 4D.1.1 — mobile UX refinement, local implementation

The [Phase 4D.1 report and refinement section](travel-planner-phase4d1.md#phase-4d11--mobile-ux-refinement) records the four responsive QA corrections: compact GPS actions; permission/accuracy/privacy information within the existing single-scroll panel; usable map/results space during search and disclosure expansion; persistent cross-mode GPS failure feedback; earlier nearby distances and larger mobile text/touch targets. Both renderers, default Kartverket/Leaflet, desktop workspace proportions, Nordic design, route editing, weather, existing datasets and privacy/provider safeguards are retained.

The original seven-viewport/two-engine review passes 126 targeted checks (the existing 120 plus two newly usable landscape pan checks and four Info keyboard-focus checks); six extra short-landscape/tablet cases pass 54 checks. Comparable before/after screenshots and final regression evidence live in [the local report](../output/playwright/travel-planner-phase4d11/REPORT.md). Fresh authorized npm audits report the same two moderate development-only findings and zero production findings; no dependency update is included. Physical-device, native keyboard, assistive-technology/cross-browser and owner review remain necessary.

This is a focused local refinement, not completion of Phase 4D or the TRIPS-S1 pre-release security gate. Route progress, distributed provider controls and automatic GPS weather remain separate future work. No new dependency/service, provider activation, infrastructure change, commit, push or deployment is authorized by this milestone.

## Phase 4D.1 — foreground GPS and nearby discovery, local implementation

Advanced ahead of credential-dependent integrations by owner approval. [Phase 4D.1 report](travel-planner-phase4d1.md) records the reused permission/watch lifecycle, explicit follow/pause controls in both engines, GPS-centred discovery over the existing licensed snapshots, mobile workspace, privacy boundaries and validation. Kartverket/Leaflet remains the default; MapLibre and the original production `/map` are preserved. No new provider, dataset, dependency, location history, automatic GPS weather or background tracking is introduced.

Nearby radii are 1/5/15/25 km, default 5 km, with category/access/radius filtering and distance ranking before the existing cap. Coverage remains partial Helgeland and western Lofoten; unavailable data and missing records are not evidence of absent facilities. GPS itself never triggers external search, routing, weather or Entur calls. Intentional map centring/following may request tiles for the viewed area.

**This does not complete all of Phase 4D.** Route-progress calculation, distributed provider controls and separately approved automatic GPS weather remain future work. Existing 5 km movement/expired-cache/visibility weather prerequisites remain unchanged and disconnected from GPS. SEO-STANDARD.md, SECURITY-STANDARD.md, owner acceptance, physical-device/accessibility checks and the full TRIPS-S1 pre-release audit remain release gates. Local implementation does not authorize staging, commit, push, merge, deployment or provider activation.

## Phase 3C.1 — local MET weather and traffic controls, 31 December 2026

[Phase report](travel-planner-phase3c1.md) records owner terms acceptance, five real Norwegian forecast samples, shared warnings, optional radar-dependent Nowcast and explicit destination/route-stop requests. Both engines and production `/map` preserved. [Permanent provider guardrails](travel-planner-data-sources.md#permanent-met-norway-traffic-and-cost-guardrails) require **5 upstream HTTP requests/sec application-wide**, stricter provider intervals, shared warnings ten minutes apart or longer, bounded cache/admission, conditionals, backoff and non-location metrics. Local memory is only process-local; **distributed enforcement is a production release blocker** and both weather production entry points deny use. SEO-STANDARD.md and SECURITY-STANDARD.md apply. No infrastructure/dependency/payment/public weather page changes.

### Phase 4D — Live GPS & On the Road Mode: weather acceptance requirements

Future automatic weather requires separate opt-in/location consent. GPS updates must never continuously fetch weather. Default **5 km minimum movement**, configurable, from last weather anchor **and expired cache**; provider repeat intervals/global admission must also permit. App must be visible; suspend ordinary automatic requests while hidden and recheck on foreground without catch-up bursts. Explicit destination requests use the same gateway. No POI, pan/zoom or polyline-vertex weather fetch; no precise GPS history in storage/metrics by default.

Acceptance: shared atomic five-request/sec enforcement across users/endpoints/instances (or stricter terms), shared warning/cache/cooldown/deduplication, bounded queue/client controls, high-load/GPS/visibility/outage/Retry-After tests. Use real verified arrival timestamps only. Evaluate existing Vercel plan first; no store, paid service or quota increase without approval. The 3C.1 pure eligibility helper is preparation, **not enabled GPS weather**.

## Phase 3B.1 — local discovery UX polish, 31 December 2026

The [Phase 3B report, refinement section](travel-planner-phase3b.md#phase-3b1--discovery-ux-polish-31-december-2026) records shared responsive/zoom-aware marker sizing with separate interaction targets, contrasting mapped-path casing and solid selected paths, category-relevant detail facts, geometry-derived **Mapped segment length**, concise safety guidance and expandable **Source & data quality**. Both engines, category filters, draft/route editing and single-scroll mobile workspace are retained. No new imports, dependencies or production changes. Acceptance evidence: 57 Node tests, 89 browser assertions, lint/types/build, route/SEO/AEO/live crawlability and security checks; before/after desktop/mobile screenshots in the report. Permanent SEO-STANDARD.md and SECURITY-STANDARD.md continue to apply. Fresh dependency monitoring reports two moderate development package findings in the unchanged tree; production audit is clear. Physical-device/assistive-technology and pre-release/provider gates remain open. No commit/push/merge/deployment is authorized.

## Phase 3B — bounded geographic expansion and quality, 31 December 2026

Owner-authorized **local implementation** builds on the accepted Phase 1–4A checkpoint `9fcc022638d32106226969ebb08eae9bd6f2c59a`, now on GitHub. No further commit/push/release is authorized. [Phase 3B report](travel-planner-phase3b.md) and [updated source registry](travel-planner-data-sources.md) record 2,095 unique real records, bounded Helgeland additions/western Lofoten, source quality, independent sample limits, actual mapped paths and future national ingestion gates. Kartverket/Leaflet remains default; MapLibre is supported. Production `/map` is unchanged.

| Phase 3B acceptance | Evidence / remaining gate |
| --- | --- |
| Preserve 3A/4A | Original 793 OSM/100 SSR files retained; ordered route/undo, GPS permission, single scrolling workspace and both engines retained. Authenticated routing remains pending; no manufactured road geometry. |
| Data quality | Source-coordinate preservation checked across all original records; independent peak/operator samples reported separately. 23 potential duplicates remain separate pending review. Never claim all imported facilities individually verified; source dates do not establish current status. |
| Regional expansion | Add 390 + 824 source records under ODbL, with repeated source IDs reconciled, two subset park overview references and category-specific attributes. Western Lofoten loads only on a relevant zoomed viewport or existing draft. No nationwide bulk import or map-movement public POI queries. |
| Points and lines | Source path segments render/select in both engines. Length is a labelled geometry estimate, difficulty/elevation supplied-source attributes only. No safety, accessibility, seasonality or legal-access inference. |
| Controlled refresh | Offline input/region/byte/record/geometry/field limits, delta counts, reviewed replacement and static-file cache/failure tests. Geofabrik PBF/change-file processing, exact official trail export, municipal/DMO rights and a maintenance owner remain future gates. |
| Permanent quality | SEO-STANDARD.md and SECURITY-STANDARD.md apply to this and every milestone. Run regressions, lint/types/build, route/SEO/AEO/crawlability, dependency audits, redacted Gitleaks and focused changed-source security review. No full AI audit. Final measured evidence belongs to the phase report. |
| National progression | Senja/Tromsø, Western, Southern and Eastern Norway require separately bounded source, licensing, sample, payload/performance and cost assessment. No Cloudflare/database/paid resources now; static regional assets suffice. |

Release still requires independent facility/access checks, physical-device/assistive-technology validation, provider/privacy/account-wide quotas, WMTS migration after 7 January 2027 and explicitly approved exact revision/deployment target. Commercial metadata stays separate from independent geographic records. No auto-indexed POI/filter pages, payment, telemetry or precise GPS history.

Discovery milestone: **TP0.1**. Verification date: **2026-12-30**. The historical discovery record below is retained; section 0 records the local foundations and subsequently authorized **Phase 2 implementation**. No production release, infrastructure change or spending is authorized.

## Development checkpoint and security baseline preparation — 31 December 2026

The owner accepts Phase 4A as a **local foundation milestone**; live road/ferry validation remains pending. The permanent [SECURITY-STANDARD.md](SECURITY-STANDARD.md) is now mandatory alongside SEO-STANDARD.md for every phase. The [checkpoint proposal](development-checkpoint-2026-12-31.md) records the exact intended files, artifact exclusions, current regression/security evidence and remaining Gitleaks, monitoring, audit and provider gates. No staging, commit, push or public release is authorized by this preparation. A private checkpoint inventory is not a completed full-audit baseline.

## Phase 4A: road-routing foundations — 31 December 2026

Phase 3A is **owner-accepted as a completed local milestone**, with real discovery manually confirmed. [Phase 4A implementation and setup](travel-planner-phase4a.md) now prepares preferred authenticated Ruteplan v3 and optional HeiGIT Directions v2 on its current api.heigit.org host. Both engines support source geometry parts, blue selected/grey alternative routes, available provider estimates, selected-route corridor discovery, fitting and bounded recalculation. Kartverket/Leaflet remains default. Synthetic testing is explicit and browser-only.

**Live road/ferry validation remains blocked by absent credentials.** No demo endpoint, removed host, invented distance/time or schematic driving route is used. A same-origin loopback development endpoint fails closed in production, with private workspace cache namespaces, fixed upstream hosts, bounded bodies/timeouts/concurrency, six uncached calls/minute and 100/rolling day. Owner-controlled server-only configuration and terms/privacy review are required. Existing 3A functions continue while routing access is pending.

| Phase 4A acceptance gate | Evidence / remaining condition |
| --- | --- |
| Current provider contracts | Official v3 schema/access/quota/NLOD and current HeiGIT Standard quotas/CC BY-SA/commercial clarification verified; issued account rights/cache/privately identified locations still need owner review. |
| Local independent routing layer | Both renderers, source unit normalization, alternatives when returned, no geometry gap bridges, stale-result suppression, manual/automatic updates and geographic route corridor tested with labelled synthetic contracts. |
| Real Norwegian journey quality | BLOCKED: authenticate and inspect Brønnøysund–Sandnessjøen, ordered Fv17-region pilot and Tjøtta–Forvik terminal candidates; do not mark complete from schema mocks. node scripts/check-routing-pilot.mjs performs only bounded contract checks after access. |
| Permanent quality | Apply SEO-STANDARD.md in every milestone. 44 Node checks, 61 browser assertions, lint/types/build, public-route, SEO/AEO, crawlability, security audit and local performance evidence recorded in the phase report; existing warnings/manual device gates retained. |
| Public release | Not authorized. Current production /map, canonical/security controls and free core remain; no cloud/database/paid activation, commit/push/deploy. Production API remains closed even with routing flags true. |

## Phase 3A: real geography and discovery — local implementation

Owner-authorized work now extends the terminology slice below. **Kartverket/Leaflet remains default; MapLibre/OpenFreeMap remains supported.** [Phase 3A evidence](travel-planner-phase3a.md) and the [verified data registry](travel-planner-data-sources.md) describe official nationwide SSR suggestions and 793 dated OSM pilot records, plus 100 official town references. These are real source records, not independently certified facilities/live data. The OSM coverage rectangle is only part of Helgeland/Fv17.

Progressive discovery uses local snapshots, category/zoom thresholds, viewport/radius or explicitly schematic corridor distance, a 150-result ceiling and existing engine clustering. No public Overpass/Nominatim requests occur on map movement. Synthetic fixtures remain a separate opt-in test mode. Source IDs, coordinates, timestamps, attribution and licensed downloadable data are retained.

The official-name endpoint is restricted to loopback development and always returns 404 in production, even with the development flag true. Fixed upstream host, bounded JSON, timeouts, debounce/cancellation, bounded caches, one concurrent request and per-process budgets protect local use. This is not a production quota service. No new indexable POI/filter pages, storage, credentials, paid services or infrastructure changes.

| Phase 3A gate | Local acceptance / remaining gate |
| --- | --- |
| Official search | Norwegian names/aliases, nationwide place types, start/destination/vias; approved active SSR records with WGS84 points. No API key required by documented public service. Numeric quota unknown; conservative limits imposed. |
| Real POIs | Licensed source snapshot, explicit provenance/dates, useful category coverage and no invented hours/prices. Keep 30 independently reviewed pilot POIs as a separate pre-release quality gate; importing 793 records does not satisfy it. |
| Progressive detail | National city references → regional attractions/ferries → local shops/food → street facilities, bounded results, filters, radius, clustering and cancellation. No upstream calls on viewport changes. |
| Quality/privacy | Dedupe by source identity or explicit matching external identity, never proximity alone; retain separate licences. No persistent GPS history/draft storage. Test mode never presented as real data. |
| Regression/release | Apply permanent [SEO-STANDARD.md](SEO-STANDARD.md) in this and every subsequent milestone: lint, types, regression/browser checks, build, SEO/AEO/canonical checks, security/provider review and documented device/accessibility gaps. Production /map remains the original implementation. |
| Before next phase | Owner reviews local evidence; independently spot-check facilities/access, appoint refresh owner, confirm production SSR volume, verify pending provider contracts and validate new WMTS after 7 January. No automatic production switch or provider activation. |

## Phase 3A: route terminology refinement

The [Phase 3A terminology refinement](./travel-planner-phase3a.md) applies the owner-approved **Your route / My route / Show full route / Start / Add stop / Explore** labels to the local planner, including accessible names and related messages. Reserve traveller-facing **itinerary** for future day-by-day planning. Existing internal names, draft storage disclosures, approximate/test-data labels and unavailable-road-routing warnings are preserved. This historical terminology slice is preserved within the subsequently authorized geographic Phase 3A implementation above. It does not authorize a production release.

## Phase 2.1 owner refinement — 2026-12-30

The owner accepted Phase 2 as a functional local milestone after manually creating a multi-stop draft. Direct testing now makes **Kartverket/Leaflet the preferred default development map**, based on its Norwegian geography, terrain, colours and topographic detail. **MapLibre/OpenFreeMap remains selectable**; the earlier vector-first recommendation is superseded for the local default, not deleted. Production `/map` still uses the unchanged original MapExplorer.

Phase 2.1 refines the existing workspace rather than replacing its state/providers: viewport-sized layout, one independently scrolling panel, fixed search/category actions, compact itinerary tools, explicit recentering, state-preserving engine changes, collapsible mobile bottom panel and optional fullscreen with keyboard/page exit. See [Phase 2.1 evidence](./travel-planner-phase21.md) for actual tests, screenshots and remaining device/accessibility gates. The native Fullscreen API has a full-viewport fallback; it adds no cloud or paid resource.

Kartverket’s replacement WMTS remains scheduled for 7 January 2027; current maintenance through 13 April is re-confirmed by the [official notice](https://cache.kartverket.no/) on 2026-12-30. Keep migration validation as a release requirement; no guessed endpoint or automatic switch is enabled. All provider, privacy, licensing, budget and permanent [SEO-STANDARD.md](./SEO-STANDARD.md) gates remain.

### Historical Phase 2 local delivery — 2026-12-30

The owner approved competitive UX research and implementation. [Phase 2 implementation evidence](./travel-planner-phase2.md) records the bounded P2-A/B/C workspace: original MapLibre cartography, Leaflet/Kartverket alternative, four journey entries, synchronized selection/editor, local search, eight ordered stops, bounded undo, viewport/radius discovery and explicitly schematic corridor tests. Existing draft repeat visits survive curated appends. This is a local interaction milestone, not verified Fv17 routing or the earlier 30-licensed-POI production gate.

**P2-D/E/F remain provider-gated:** no calculated road alternatives, network detours, live planner ferry/traffic/weather feeds, toll prices or real-time charger status. Search covers four approximate editorial references and 11 invented samples. No global geocoder, public Overpass, paid service or database was introduced. MapLibre was primary at this milestone; the Phase 2.1 owner decision above now defaults development to Leaflet/Kartverket. Production `/map` still uses the original MapExplorer. The [Phase 2 plan](./travel-planner-phase2-plan.md) retains acceptance and remaining checks.

The [future commercial architecture](./travel-planner-commercial-architecture.md), created before implementation, covers route-aware affiliates, direct partners/dashboard, one-time trip passes, optional annual membership, B2B embeds, privacy-friendly measurement and independent disclosed recommendations. Core planning stays free. These requirements add no payment, account, entitlement, tracking or cloud implementation.

Every local and future slice inherits [SEO-STANDARD.md](./SEO-STANDARD.md) and section 7 below. Current evidence: lint, TypeScript, 18 unit tests, production build, SEO/AEO and 155 local production route checks pass; browser flows, GPS cleanup, both renderers, responsive screenshots and known limitations are recorded in the implementation report. No production approval follows from these results.

## 0. Phase 1 implementation and provider update — 2026-12-30

The owner authorized local development on `feature/travel-planner`. The Phase 1 foundation is deliberately narrower than a completed TP1 production pilot: it compares map renderers, exercises synthetic discovery data and prepares provider/GPS boundaries. The earlier requirement for 30 independently checked pilot POIs remains a release gate; synthetic records do not satisfy it.

**Owner status, 2026-12-30:** Phase 1 accepted as a local development milestone. The [map-engine evaluation](./travel-planner-map-engine-evaluation.md) records working local links, matched screenshots, measurements and limitations. The initial subsequent owner direction made MapLibre primary; Phase 2.1 now makes **Kartverket/Leaflet the default development engine**, with MapLibre retained, and integrates competitive UX into the [current Phase 2 plan](./travel-planner-phase2-plan.md). No production renderer has been replaced or live provider activated.

### Competitive research and four-journey UX architecture

The [dated research registry](./travel-planner-competitive-ux.md) studies all ten requested references using public pages/help and bounded browser observation, with evidence/access limitations and source links. No proprietary design, code, imagery, itinerary, POI database or review content is reused. Market/SEO metrics and paid/account-only behaviors were not verified. Findings are interaction references, not proof of competitor shortcomings or data rights.

| Reference | Reusable functional pattern for Trips Norway |
| --- | --- |
| [NAF Camp](https://reiseplanlegger.nafcamp.no/) | Distinct Plan/Explore entry into one map with compact ordered stops. |
| [Vegvesen trafikk](https://www.vegvesen.no/trafikk) | Contextual traffic/weather layers and prioritized, dated condition information. |
| [UT.no](https://ut.no/kart) | Category/legend clarity and separation of outdoor places, trails and roads. |
| [ViaMichelin](https://www.viamichelin.com/routes) | Explainable route alternatives, waypoint controls and explicit cost/vehicle assumptions. |
| [ADAC Maps](https://maps.adac.de/haeufige-fragen) | Progressive route options, intermediate-stop details and vehicle considerations. |
| [Grand Tour of Switzerland](https://www.myswitzerland.com/en-us/experiences/experience-tour/grand-tour-of-switzerland/grand-tour-of-switzerland-app/) | Original curated journeys that can become personalized drafts. |
| [Komoot](https://support.komoot.com/hc/en-us/articles/10194270667034-Plan-routes-on-the-website) | Synchronized places, waypoint order, map selection and reversible editing. |
| [Roadtrippers](https://roadtrippers.com/about/features/) | Adjustable discovery distance around a route, distinct from a verified driving detour. |
| [Wanderlog](https://wanderlog.com/plan-a-trip) | Shared map/itinerary identity; day grouping and collaboration remain future scope. |
| [A Better Routeplanner](https://abetterrouteplanner.com/premium/) | Explicit vehicle/charging/condition assumptions; no inferred live data entitlement. |

Prepare four primary journeys over one draft/controller: **J1 Plan a trip**, **J2 Explore without a route**, **J3 Discover/customize scenic journeys**, **J4 On-the-road assistance**. Map, selected place, details and itinerary share stable identity; changing views or renderer must not erase the draft. Use a compact desktop editor and a collapsible mobile sheet, original Nordic styling, category-specific licensed glyphs and meaningful server HTML. Map-first does not authorize redesigning unrelated pages or hiding useful editorial/SEO content.

Phase 2 priority/acceptance contract: **P2-A** shared workspace/synchronization and legible category markers; **P2-B** origin/destination plus multiple vias with explicit update, keyboard reordering and undo; **P2-C** bounded area/corridor discovery and curated-draft conversion; **P2-D** validated alternatives through an approved bounded routing adapter; **P2-E** selected-candidate network detour distance; **P2-F** ferry-aware, dated weather/traffic assistance. Detailed journey tests and provider gates are in the Phase 2 plan. Reuse Phase 1 renderers, normalized zoom, fixtures, adapters, list/draft, cache/budget and location hook. Do not start a replacement architecture.

Corridor width means geographic distance **each side of a valid route**, not added driving distance/time. Across-fjord and disconnected-island cases must preserve unknown/unreachable status. Network detour calls are explicit, budgeted and limited to selected candidates; future elapsed detour time requires verified ferry/date/wait semantics. Vehicle profiles and day-by-day scheduling are later extensions to the same model, not new systems to implement now. Static charging records never imply live availability.

All slices inherit section 7 and [SEO-STANDARD.md](./SEO-STANDARD.md): preserve `/map` and current production behavior; no indexed arbitrary combinations, false live data, GPS history, unbounded upstream fan-out or licensed-content copying. The research pass initially aligned the gated preview's default to MapLibre. The subsequent approved local implementation above delivers bounded P2-A/B/C interactions; P2-D/E/F remain gated. No paid services, cloud resources, migrations, push or deployment are authorized.

### Provider status and evidence

Application submissions are **owner-confirmed in the 2026-12-30 task**, not independently verified through email or a provider account. No credentials were inspected, configured or exercised.

| Provider | Current status | Required before live planner use |
| --- | --- | --- |
| Statens vegvesen routing | Application submitted | Confirm issued access, supported endpoint/profile/waypoint/date semantics, ferry treatment, quotas and caching; independently validate Fv17 routes. |
| NOBIL static charging | Application submitted | Confirm key and operational limits, licensed fields, regional coverage, static refresh interval and server-side processing. No live charger availability implied. |
| DATEX | Application submitted | Confirm access, current publication/schema, polling and cache policy; preserve Norwegian message text and provider language restrictions. |
| Enova NOBIL Real-time | Pending | Explicit rights, access, quota, actual operator coverage and last observation timestamps. No live charging feed exists in this implementation. |
| Entur | Existing ferry integration retained | Extend the existing server adapter only after planned-date, quay/direction, crossing-time and cache validation. It is not connected to synthetic planner POIs. |
| Kartverket current WMTS | Documented public raster-display service; enabled in the local Leaflet comparison | Verify coverage, service terms, browser HTTP caching and replacement migration before any public rollout. Do not copy Geovekst tiles into archives. |
| Kartverket new WMTS | Scheduled for 7 January 2027 | Re-read published capabilities after launch; confirm URL, exact layer/matrix IDs, zoom range, CORS, attribution, bounds, caching and outages. No guessed future endpoint is enabled. |
| MET Norway | Open candidate; no integration | Human owner terms acceptance, product-specific cache rules, identification and quota/freshness validation. |
| NVE / Varsom | Open candidate; no integration | Select a supported product and validate licence, auth, warning completeness, polling, expiry and geography. |
| Naturbase | Candidate; no imported data | Confirm specific [Miljødirektoratet catalogue](https://kartkatalog.miljodirektoratet.no/) dataset/distribution, NLOD or other rights, geometry, maintenance and update policy. Public viewing does not cover every export or image. |
| Kystverket Kystinfo | Candidate; no imported data | [Official Kystinfo guidance](https://www.kystverket.no/navigasjonstjenester/kystinfo/) documents downloads and NLOD use; validate each selected layer and its owner, auth and operational conditions. Other owners' layers are separate. |
| OSM regional extracts | Candidate; no regional import prepared | Licensed, timestamped Helgeland subset from [Geofabrik](https://download.geofabrik.de/europe/norway.html), ODbL/attribution, coverage and refresh validation. No public Overpass/Nominatim queries are used. |
| Browser Geolocation | Explicit user action implemented locally | Browser/device and privacy verification; only latest position in memory, no history or uploads. This is not navigation or continuous background tracking. |
| Municipal/Visit Norway tourism data | Separate research/permission task; no integration | Written commercial redistribution, text/image, cache and maintenance rights per feed. Do not scrape or assume an accessible API is open licensed. |

### Map comparison and Kartverket transition

The local workspace offers existing **Leaflet 1.9.4** with Kartverket topography or OSM raster tiles, and **MapLibre GL JS 6.23.1** with OpenFreeMap Liberty and an original muted Fjord palette. Both use the same synthetic feature contract and equivalent result list. Leaflet retains a light dependency footprint and avoids a WebGL requirement; raster labels/relief come from the provider. MapLibre supports independent vector colours, zoom detail and built-in clustering, with additional worker/GPU/network cost. No national renderer replacement decision is made from desktop checks alone.

Kartverket's [official service notice](https://cache.kartverket.no/) and [Geonorge metadata](https://kartkatalog.geonorge.no/no/metadata/8f381180-1a47-4453-bee7-9a3d64843efa), checked 2026-12-30, announce the new Standard/Standard grayscale service for 7 January 2027 and maintenance of the current service through 13 April 2027. `basemaps.ts` centralizes the current URL and transition dates; `replacementUrl` remains null. There is no automatic date-triggered switch. The current topography is displayed as supplied; relief is cartographic terrain, not a new DEM/3D data source.

OpenFreeMap remains a free, no-SLA service, not a routing/POI API. The vector comparison uses a bundled, hashed same-origin MapLibre ESM worker following its [Next.js/Turbopack instructions](https://maplibre.org/maplibre-gl-js/docs/#esm). There are no CDN script imports or CSP relaxations. Custom colour changes preserve map data attribution; source design credits and [Liberty licences](https://github.com/hyperknot/openfreemap-styles/blob/main/styles/liberty/LICENSE.md) are accessible next to the map. Its upstream design includes Mapbox OSM Bright (CC BY 3.0) and OpenMapTiles (CC BY 4.0).

### Implemented foundation and limits

- `/map` composes a server-side `DevelopmentPlanner` gate around the unchanged `MapExplorer` component. Enable locally with the process variable `TRAVEL_PLANNER_DEV_ENABLED=true` while running `next dev`. The gate requires `NODE_ENV=development`; production builds cannot enable it, even if the flag is true. No environment file is edited, no query parameter enables it, and canonical/metadata/robots/sitemap remain unchanged.
- The preview can switch back to the existing map. Existing destination/route links, Google Maps options, ferry guide and public editorial content remain available.
- Independent data adapters expose a shared typed query/result contract. Registered-but-unverified sources return unavailable with no network call. Original synthetic fixtures are named Example and labelled TEST in the list/detail/draft. There are no copied POIs, invented live metrics or simulated road geometry.
- The preview has regional viewport clipping, category filters, clustering, a keyboard-operable result list, source notes, failure/empty/loading states and up to eight reorderable sample draft stops. Drafts are memory-only and contain no route calculation or estimated time/cost.
- Successful sample queries use a bounded in-memory cache (24 entries, 60-second TTL); a sliding per-tab budget allows 12 uncached requests/minute, with 300ms viewport/filter debounce and abortable superseded requests. The fixture response is capped at 100 features. These are local preview controls, not a production global quota ledger. All live adapters remain fail-closed until distributed admission control and provider quotas can be verified.
- GPS starts only after a labelled button and browser permission. Latest coordinates/accuracy stay in React memory, never in storage, URLs, provider queries or analytics. Stop, unmount and hidden-tab events clear the watch; hiding the tab requires a fresh Start to resume. The map does not automatically recenter/send the location to a basemap provider.
- Basemap requests still reveal IP/referrer and the manually viewed area to their provider. No tile bulk caching, prefetch download, public geocoder or Overpass service is added. Attribution remains visible in both renderers.
- Vercel hosting, Cloudflare resources/DNS, Supabase, credentials, production headers and consent infrastructure are unchanged. No new API route or public proxy is introduced.

### Validation and Phase 2 gates

The current Phase 1 must pass the permanent [SEO-STANDARD.md](./SEO-STANDARD.md) gate in section 7. The [focused baseline](./seo-standard-baseline-2026-12-30.md) records the expanded route checks, sitemap date correction and continued local planner verification; no SEO rebuild is required.

Current verification details and exact commands are recorded in `docs/travel-planner-phase1.md`. Before public use, complete authenticated provider tests, real licensed regional POIs, distributed quotas and cost ceilings, actual mobile/assistive-technology measurements, full crawl/Search Console baseline, CSP/Permissions-Policy review and the WMTS migration check. Live queue times, complete toll pricing, terrain/satellite sources, account saving and collaboration remain future work. Phase 1 does not certify the earlier production acceptance gates.

## 1. Recommendation and evidence boundaries

Keep `/map` as the canonical public entry point and retain the Next.js/Vercel application. Reuse the editorial content, destination records, external navigation links and Entur ferry adapter. Propose a separately approved comparison prototype of **MapLibre GL JS with OpenFreeMap** against the existing Leaflet experience. Use a small, licensed Helgeland/Fv17 dataset before national expansion. Do not add a database, move the application to Workers, or self-host national tiles at the outset.

The important dependencies are data rights, ferry-aware route correctness, enforceable quotas and mobile performance. Changing the renderer alone does not deliver routing, geocoding, POI search or trustworthy travel estimates.

Evidence labels used throughout:

- **Repository verified:** observed in the files at commit `9c29b31c5f63c6ddb8542460d8b1a3c50366e2c4`, branch `feature/travel-planner`.
- **Provider documented:** current official documentation or official catalogue metadata was accessible on the verification date. This verifies published claims, not account approval, successful authenticated calls, regional completeness or uptime.
- **Live observed:** a bounded read-only request or connected infrastructure inspection performed on the verification date.
- **Proposed:** a design, budget, limit or acceptance target for owner review; not implemented or measured.
- **Unverified:** evidence is missing, incomplete, contradictory or requires registration/testing. An unspecified quota is not unlimited access; an unspecified fee is not a verified zero price.

**Historical TP0.1 scope:** no provider credentials were read or used. No registrations, emails, API load tests, dataset imports, database creation, dependency installation or cloud changes were performed in that discovery milestone. Only this document was added then. Phase 1 additions and verification artifacts are described in section 0 and the implementation report; existing unrelated files are preserved.

Read: `AGENTS.md`, `docs/project-brief.md`, `docs/project-vision.md`, `docs/next-steps.md`, `docs/seo-pages.md`, `docs/site-structure.md`, `docs/design-system.md`, `docs/security-maintenance.md`, and the relevant onboarding, code-review, minimal-change, UI, UX, brand, accessibility and AEO specialist guides. Project policy takes precedence over generic specialist suggestions. Older documentation snapshots are not runtime evidence; for example, the brief's dependency versions and privacy-settings placeholder description are older than the current code.

## 2. Current implementation findings

### 2.1 Application and data flow

This is a Next.js App Router travel editorial application with a client-side Leaflet map and a server-side Entur departure adapter.

| Area and inspected evidence | Repository-verified behavior | Reuse and limitation |
| --- | --- | --- |
| `app/map/page.tsx` | Server component exports metadata with canonical `/map`, a descriptive H1, planning notes, linked guides, visible FAQs and matching FAQ/Breadcrumb JSON-LD. Passes local records into `MapExplorer`. | Preserve the server-rendered overview and guide links even when the interactive map fails. Do not promise a routing engine before one works. |
| `src/components/sections/map/MapExplorer.tsx` | Dynamically imports Leaflet after mount; fits Norway bounds; disables scroll-wheel zoom; renders attributed OSM raster tiles, keyboard-enabled destination markers and popups. Cleans up map/layers on unmount. | Useful lifecycle and interaction baseline. Import failure is not caught here; readiness describes map construction, not successful tile delivery. A tile outage has no explicit recovery UI. |
| `src/data/map.ts`, `src/data/destinations.ts` | Four destination map records derived from editorial destinations; five filters including All; three featured routes. Coordinates are `[latitude, longitude]`. Route points are explicitly approximate stop sequences. Google Maps outbound URLs exist. | Reuse stable destination slugs, canonical links and curated journeys. Do not treat polylines as road geometry or derive driving time, tolls or corridor distances from them. GeoJSON uses the opposite coordinate order: `[longitude, latitude]`. |
| `MapExplorer.tsx` filter/render effects | Category changes clear and recreate visible markers and refit bounds. All three route lines are drawn locally; selection highlights a line and fits bounds. | Adequate for four destinations. No viewport data query, marker clustering, route calculation, geocoder, detour scoring, waypoint editor, saving or progress tracking is implemented here. |
| `MapExplorer.module.css` | Raster imagery is darkened/desaturated with a CSS filter, including brightness `0.47`. Map height is responsive but fixed to `30rem` on narrow screens. Reduced-motion overrides exist. | CSS can change the whole tile image, not independently restyle roads, labels or land use. Legibility and height on small phones need measured review. |
| `GatewaysToNorthernNorway.tsx` | Editorial arrival feature and links for northern gateways; uses static content and map imagery. | Preserve useful context; it is not a routing or transport availability service. |
| `src/lib/entur/client.ts`, `ferryRoutes.ts`, `types.ts` | Fixed GraphQL query for configured quays; 14 grouped ferry connections. Selects boarding water departures and matching lines, sorts scheduled times, normalizes cancellations, delays, notices and sailing sequence. `ET-Client-Name` is supplied; upstream timeout is 10 seconds. | Reuse provider boundary, quay/line mapping, timestamp and error patterns. Add runtime schema validation before extending to more providers. Type assertions are not a full untrusted-input validator. |
| `app/api/entur/departures/route.ts` | Public GET with no caller-supplied query. Normalized response uses `public, max-age=60, s-maxage=60, stale-while-revalidate=60`. Errors return generic 502 and `no-store`. This is the only route found under `app/api`. | Bounded fixed query avoids a public arbitrary GraphQL proxy. No application-level rate limiter or durable global quota ledger was found in this route. |
| Entur server caching | `unstable_cache` wraps the fetch with `revalidate: 60`; actual upstream request uses `no-store`. | Server and HTTP cache ages can accumulate. Verify deployed behavior and stamp provider age separately from response age; do not claim every visible departure is at most 60 seconds old. |
| `src/components/guides/HelgelandFerryDepartures.tsx` | Initial fetch and 60-second refresh, today/tomorrow filtering, direction selection, Europe/Oslo formatting, retained prior data on refresh failure, and last successful fetch display. URL state uses `route`/`from`. Two configured quay camera views exist. | Reuse UI/fallback concepts. No visibility pause was found in the polling effects. The upstream window is the next 86,400 seconds with at most 50 departures per quay, so “tomorrow” is not a guaranteed full next calendar day. Camera pictures do not provide a numerical queue time. |
| `next.config.ts`, `src/middleware.ts` | Configured headers: nosniff, strict-origin-when-cross-origin and frame DENY. Image proxy allowlist contains two specific Vegvesen camera paths. Middleware redirects www to apex and sends noindex/nofollow/noarchive for other hosts on matched page routes. | Preserve controls and narrow image allowlist. No active CSP or Permissions-Policy declaration found in inspected application config. Reference-document examples are not deployed policy. |
| `app/layout.tsx`, `CookieConsentGate.tsx` and compliance library | Existing consent boundary and optional integration handling surround the page. | Planner telemetry must use the established consent system. Browser geolocation permission is a separate explicit interaction; it must not be inferred from analytics consent. |
| `package.json`, workflow | Declared Next `16.5.3`, React `19.2.8`, Leaflet `^1.9.4`; Node engine `24.x`. Existing lint, build, SEO, AEO, crawlability and route checks. CI defines lint/SEO/AEO/build. | No MapLibre, PMTiles or Supabase dependency is declared. Versions are manifest evidence, not a dependency/security audit or installed-tree certification. Read installed Next docs before future framework code. |

### 2.2 Mobile and accessibility assessment

**Source-based findings, not an accessibility certification:** semantic buttons, `aria-pressed` filter state, marker labels, popup links, focus handling and reduced-motion-aware map bounds changes are present. On narrow layouts, the map precedes route cards visually while the sidebar appears first in DOM order. This needs keyboard/screen-reader testing. Filters wrap; selected routes scroll the map into view below 1024px. A full alternative list of the four destination markers was not found in MapExplorer; route cards alone do not provide equivalent destination discovery.

Risks to validate: long page travel before the planner, map/page gesture conflicts, muted text and heavily filtered map contrast, popup fit, attribution visibility, and global newsletter/fundraiser surfaces competing with planning controls. These are inspection concerns, not measured violations. No real-device, screen-reader, browser interaction, contrast measurement or WebGL benchmark was performed in TP0.1.

**Proposed direction:** keep Nordic Fjord Editorial framing, with readable cartography inside it. Use one main map/list workspace on mobile; a collapsible results panel must preserve focus and attribution. Provide an equivalent keyboard-operable result/stop list, add/remove/reorder buttons alongside drag interactions, a clear reset, and loading/empty/error states. Do not rely on map canvas, colour or gestures alone. Maintain a usable page when JavaScript, WebGL or tiles are unavailable.

### 2.3 SEO/AEO baseline and verification

Repository evidence: `/map` has meaningful HTML content, metadata and visible structured-data counterparts. `src/lib/metadata.ts` supplies canonical/social metadata; `app/sitemap.ts` includes `/map`; `app/robots.txt` and both public llms files exist. Preserve `/routes` and the canonical destination/guide links. Do not reopen legacy aliases as new pages.

Checks executed on 2026-12-30, directly with Node after inspecting the scripts for writes:

| Check | Result |
| --- | --- |
| `node scripts/check-seo-foundation.mjs` | Passed: 0 errors, 3 known redirect-stub sitemap warnings. |
| `node scripts/check-aeo-foundation.mjs` | Passed: 0 errors, 2 known warnings about llms files existing in `public/`. |
| Public `HEAD https://tripsnorway.com/map` | 200; `Server: Vercel`, `X-Vercel-Cache: HIT`, prerendered page headers. See infrastructure findings below. |
| Full live crawl, Googlebot/browser HTML comparison, Search Console, Core Web Vitals and mobile interaction baseline | Not rerun/exported here; required before a planner release. Historical project scores are not current measurements. |

### 2.4 Infrastructure: observed versus unknown

Read-only Cloudflare MCP inspection on 2026-12-30 found an active `tripsnorway.com` zone on **Free Website**. Apex and www CNAME records point to a Vercel DNS target with **proxy disabled**. The zone has no Worker routes; the inspected account's Worker script list is empty. R2 buckets exist for another apparent project; no Trips Norway bucket was identified. Their ownership/purpose is not established and they must not be reused by assumption. No bucket objects or credentials were inspected.

The zone ruleset inventory contained normalization, managed firewall and DDoS phases, but no response-header transform phase. Because the site records are DNS-only, Cloudflare HTTP caching/WAF is not in this site's observed request path. A Cloudflare account or DNS zone is not proof of edge cache protection.

The Vercel connector returned a project named `norway` for the repository. A public `/map` HEAD response at approximately 16:10 UTC showed HSTS (`max-age=63072000`), nosniff, frame DENY and strict-origin-when-cross-origin. **No CSP or Permissions-Policy header was present in that response.** This is a bounded observation of `/map`, not all responses or environments. Current Vercel billing plan, usage, spend controls, firewall rules, deployment revision, region and private service integrations remain unverified. The live site is not assumed to be the feature-branch checkout.

## 3. Verified API and data source registry

All entries below were checked **2026-12-30**. “Verified” means documentation/catalogue inspection unless explicitly stated otherwise. Registration-gated integrations have not been authenticated or tested. Published licensing and operational access conditions are separate; implement neither from an old example alone. Recheck terms at implementation and launch.

### 3.1 Transport, charging and weather

| Source / intended role | Provider-documented availability, rights and price | Authentication, quota and caching | Decision / unresolved evidence |
| --- | --- | --- | --- |
| [Vegvesen route planner](https://dataut.vegvesen.no/dataservice/ruteplanlegger-for-bil-og-tungbil) | Production service: endpoints plus via points, up to three alternatives, GeoJSON route results; NVDB-based road network and selected restrictions/events. NLOD; no data charge with attribution. | Username/password requested from provider; **2,500 calls per user/day**. No route-result cache duration specified in the inspected catalogue. | Primary road-routing candidate. Owner requests access. Verify waypoint/vehicle limits, time semantics, ferry treatment, service endpoints, cache rights/TTL and route quality before selection. Alternatives are not necessarily scenic. |
| [NOBIL API information](https://info.nobil.no/api) and [API v3 PDF, revised 2026-08-16](https://info.nobil.no/images/API_NOBIL_Documentation_v3_20260816.pdf) | Enova data licensed CC BY 4.0. Documents location/connector data and status where reported. No API price or numeric request quota was found in these inspected materials. | Approved API key. PDF requires internal/intermediate processing: no direct end-user access to API calls, raw responses or keys. Static charger data has one-hour upstream caching; map-area search returns at most 2,000 stations. | Use a server adapter with processed fields. Cache by region, not one call per marker. Confirm quota, permitted refresh and status coverage. Homepage/PDF have differing key-delivery estimates: allow several working days. Older browser/JSONP examples do not override current usage terms. |
| [NVDB Les catalogue](https://dataut.vegvesen.no/nb/dataservice/nvdb-les-nasjonal-vegdatabank), [current service](https://nvdbapiles.atlas.vegvesen.no/), [migration notice](https://www.nvdb.no/aktuelt/lansering-av-ny-nvdb-kjerne/) | NLOD road-network/object data; current host replaces the old `-v3` host. Current landing-page changelog requires `X-Client` in production. Open read data is the intended scope; restricted data is excluded. No read-service price was specified in the inspected listing. | [Read limits documentation](https://nvdb.atlas.vegvesen.no/docs/produkter/nvdbapil/v4/introduksjon/Begrensninger/) describes throttling/429 and pagination, not a verified fixed quota for this application. Current auth/schema details need endpoint confirmation; do not copy NVDB Skriv/Datafangst auth rules. | Candidate for roads, rest areas, toll locations and related facilities. Use bounded offline preparation/cached extracts. No stable API TTL found. Determine object types from the current catalogue rather than freezing old IDs. |
| [NVDB toll-station export](https://dataut.vegvesen.no/dataset/bomstasjoner-i-nvdb/resource/b4481a2a-f705-41b8-9965-821b77d1e910/view/a10d5a47-1834-4989-b496-433eafb1c441) | Official export exposes direction and several tariff/rush-hour/time-rule fields. This demonstrates available attributes, not completeness of current fares for every vehicle. | Apply the dataset's current NLOD record and NVDB access rules; validate freshness and fields against the current API. | Start with toll-point display. EV class, discounts, caps, exemptions and journey-direction matching require independent verification. No comprehensive authoritative quote API was verified. |
| [DATEX catalogue](https://dataut.vegvesen.no/dataservice/datex), [access and terms](https://www.vegvesen.no/fag/teknologi/apne-data/et-utvalg-apne-data/datex/bestille-tilgang-til-datex/), [feed selection](https://www.vegvesen.no/fag/teknologi/apne-data/et-utvalg-apne-data/datex/hva-er-datex/) | Production traffic information; official access page says free, NLOD and attribution. Traffic messages include closures, works and incidents. DATEX II 3.1 is a documented production profile. | Registration; Basic Authentication username/password. No numeric quota or mandatory cache TTL established here. Select the supported publication and conditional-fetch behavior from technical docs after access. | Use one shared regional snapshot, not one upstream request per traveller. **Norwegian messages must not be translated into other languages.** English-first UI must show original messages or a provider-supplied English field where authorized. Do not generate English translations. |
| [Entur current portal](https://developer.entur.no/), [Journey Planner](https://developer.entur.no/docs/open-services/journey-planner), [terms](https://developer.entur.no/terms-of-service) | Open Journey Planner is free, NLOD and requires attribution; general terms cover commercial reuse subject to licence exceptions. GraphQL endpoint remains `https://api.entur.io/journey-planner/v3/graphql`. Original `.org` portal directs users to `.no`. | `ET-Client-Name`, no partner credentials for open services. [Identified-consumer limits](https://developer.entur.no/docs/open-services/journey-planner/rate-limiting): trips 500/min and 150/sec spike limit; other requests 1,000/min and 200/sec. Respect quota headers and wait until quota expiry. No universal cache TTL found. | Reuse existing adapter. Limits are ceilings, not polling targets. Ferry vehicle eligibility, arrival/crossing times, boarding cutoff and actual queue/capacity coverage must be checked per route. No queue-wait feed is established by the departure API. |
| [Entur Geocoder v3](https://developer.entur.no/docs/open-services/geocoder) | Norwegian address, stop/place and POI search; GeoJSON, autocomplete, reverse and lookup. Combines multiple sources. Open service identification rules apply. | `ET-Client-Name`; exact geocoder-specific quota/cache retention and source-specific redistribution conditions not established here. Journey Planner quotas must not be assumed to apply. | Preferred geocoder feasibility candidate with Kartverket names as a complementary option. Server debounce/cache; retain result provenance and review component licences before bulk storage. |
| [MET Norway API](https://api.met.no/), [terms, revised 2026-11-05](https://api.met.no/doc/TermsOfService), [commercial-use FAQ](https://api.met.no/doc/FAQ) | Free commercial use documented; CC BY 4.0 attribution. No SLA. Locationforecast and alerts are relevant, not predictions of a road being safe. | Identifying User-Agent/contact; no key for these open forecast products. Total traffic below 20 requests/sec unless agreed. Cache at least until response `Expires`; obey longer product intervals and use conditional requests. Coordinates max four decimals; do not update continuously with GPS. | Server caching gateway. Human owner must personally read/accept terms before API use. Docs were read; no weather API call was made. Product rules can be stricter than generic TTL proposals. |
| [NVE portal](https://api.nve.no/), [flood warning API](https://api.nve.no/doc/flomvarsling/), [landslide API](https://api.nve.no/doc/jordskredvarsling/) | Flood docs describe free reuse, JSON/XML, regional warnings and attribution to Flomvarslingen/Varsom; landslide docs state NLOD. Warning presentation must retain complete relevant information. | New portal offers account/product subscriptions; older warning docs expose GET APIs without a displayed key requirement. Product-specific auth, quotas, caching and migration status need confirmation; do not assume every NVE service is anonymous. | Candidate hazard overlay. Confirm selected flood/landslide/avalanche product/version, licence and allowed refresh before ingestion. No price/paid tier established for selected new-portal products. Not a trail/road safety guarantee. |

### 3.2 Mapping, national catalogues and POIs

| Source / role | Verified terms and availability | Access, cache and cost implications | Decision |
| --- | --- | --- | --- |
| [Kartverket APIs/data](https://www.kartverket.no/api-og-data), [terms updated 2026-11-23](https://www.kartverket.no/api-og-data/vilkar-for-bruk) | Its free products permit commercial reuse under CC BY 4.0 with Kartverket credit. External data can carry extra conditions. At zoom 12–20, WMS/cache services can include Geovekst data: use as supplied is distinguished from copying/other reuse requiring permission. Aerial imagery/detailed maps are not blanket open data. | Limits are service-specific. No universal quota or caching grant exists. Review each chosen layer's metadata. Do not republish detailed service tiles into PMTiles without rights. | Candidate topography, names, trails and later elevation; not an assumed free satellite provider. |
| [Kartverket outdoor data](https://www.kartverket.no/api-og-data/friluftsliv), [Turrutebasen registry](https://data.norge.no/en/datasets/7872ef3d-f9b7-3743-9efe-42fff216133d/turrutebasen) | Marked/maintained route data, linked facilities, WFS/WMS and downloadable formats. Coverage varies. Catalogue links public WFS `https://wfs.geonorge.no/skwms1/wfs.turogfriluftsruter?service=wfs&request=getcapabilities`. | Treat service access and underlying dataset rights separately. No numeric rate/TTL confirmed. Prefer regional extracts; normalize formats server-side/offline. | Primary trail-data candidate. A route record is not a verified walk recommendation, difficulty assessment, access permission or all-season guarantee. |
| [Open place-name API catalogue](https://data.norge.no/en/data-services/f5976088-d214-3fd9-8b9e-cd3a68416469/apent-stedsnavn-api-fra-kartverket) | Documents anonymous name/place/nearby searches at `https://ws.geonorge.no/stedsnavn/v1/`; first 5,000 results only, downloads preferred for larger sets. | General Kartverket product terms plus current SSR metadata; no numeric request quota/TTL confirmed. A result limit is not a rate limit. | Complementary place search and correct Norwegian names; not a full commercial business directory. |
| [Geonorge](https://www.geonorge.no/), [service guide](https://www.geonorge.no/aktuelt/om-geonorge/slik-bruker-du-geonorge/bruke-tjenester-og-api-er/) | Discovery/catalogue and distribution ecosystem with WMS, WFS, downloads and REST services. | Commercial rights, auth, quota, pricing and cache rights depend on the underlying dataset/distribution. Catalogue visibility supplies none of these automatically. | Record metadata UUID, owner, version, licence URL and chosen distribution per imported layer. |
| [data.norge.no](https://data.norge.no/), [Digdir open-data guide](https://fellesdatakatalog.digdir.no/guide/veileder-apne-data) | National discovery catalogue; open-data guidance requires an explicit reuse basis and attention to third-party rights. | No blanket licence or API entitlement covers catalogue entries. Unknown access/fees must remain unknown. | Use for finding public toilets, parking, accessibility and heritage datasets; verify records individually. |
| [OpenFreeMap](https://openfreemap.org/), [terms updated 2026-12-19](https://openfreemap.org/tos/) | Public OSM vector basemap service; commercial use allowed, no registration/key, published no map-view/request limits. Free public instance has no SLA. Attribution includes OpenMapTiles and OSM; project MIT licence is distinct from map-data rights. | Normal map use is free. Terms prohibit automated collection except defined offline downloads: each user-started area at most 3,000 tiles/50 MB, max four parallel requests, app identification/website Referer. No blanket mirror/scrape right. | Recommended prototype basemap; version and review custom style/sprite/glyph licences. Keep provider replaceable; do not treat public availability as guaranteed service. |
| [OpenStreetMap licence](https://www.openstreetmap.org/copyright), [OSMF tile policy](https://operations.osmfoundation.org/policies/tiles/) | ODbL data allows reuse with attribution and applicable share-alike duties. Public tile hosting is separate, best effort and subject to blocking. | Tile policy requires `https://tile.openstreetmap.org/{z}/{x}/{y}.png`, visible credit, Referer/identification and HTTP caching (at least seven days if headers cannot be read). No bulk/offline prefetch. | Existing code uses `{s}.tile.openstreetmap.org`; proposed future correction/provider abstraction needs an approved code task. Do not build scalable POI extraction or offline maps on this tile service. |
| [Geofabrik Norway download](https://download.geofabrik.de/europe/norway.html) | ODbL extracts with timestamps, change files and a Northern Norway subregion. Norway PBF and experimental Shortbread vector package are listed. Published `norway.geojson` is the region boundary, **not POI GeoJSON**. | Public download needs no key. Refresh from timestamps/diffs at a respectful interval; no paid SLA implied. Data processing, storage and bandwidth still cost resources. | Extract a Helgeland subset and allowed POI tags in a separately approved preparation task. Do not download national data to mobile clients. |
| [OSMF Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/) | Public endpoint has application-wide maximum 1 request/sec; attribution and identification required. Autocomplete and systematic area/POI queries are prohibited. | Limited public service; caching and provider replaceability required. | **Not selected** for planner autocomplete or POI ingestion. Use the explicitly evaluated Entur/Kartverket candidates instead; do not accidentally point a generic search widget at public Nominatim. |

OSM POI candidates: `amenity=fuel`, restaurants/cafes, supermarkets/convenience stores, campsites/accommodation, viewpoints, attractions, parking, toilets and rest areas. These are proposed extraction categories, not a verified Helgeland coverage claim. Preserve access, seasonal/opening-hours and source timestamps; missing hours or connector details mean unknown. Keep source datasets separable and review ODbL obligations before distributing a combined/derived database. Do not copy Google Maps POIs, reviews or route geometry.

### 3.3 Municipal and regional pilot research

No commercially reusable Visit Helgeland bulk feed or complete municipal tourism GeoJSON export was verified. This is an unresolved acquisition task, not a reason to scrape websites.

| Candidate and official evidence, checked 2026-12-30 | Verified availability / rights boundary | Pilot action |
| --- | --- | --- |
| [Visit Helgeland contact page](https://visithelgeland.com/no/kontakt-oss/) | Official tourism organisation supplies regional contacts and editorial material. Public contact/content is not a redistribution licence. Its English homepage was not readable through the research tool. API, export, quota, price, image rights and caching entitlement remain unverified. | Owner asks for a bounded POI export, documented commercial reuse/cache/update rights and attribution; prefer identifiers/coordinates/factual fields and links. Obtain separate image/text permission. No contact sent. |
| [Nordland county map directory](https://www.nfk.no/tjenester/planer-og-planlegging/statistikk-og-kart/kart-i-nordland/) and [Nordlandsatlas](https://nordlandsatlas.nfk.no/) | Official regional discovery surface includes Fotefar mot nord, outdoor facilities/restrictions and other thematic maps. Hub content is ArcGIS-based; catalogue search offers CSV export, but no particular FeatureServer layer's redistribution licence was established. Some maps require login. | Identify each public ArcGIS item and underlying service, publisher and `licenseInfo`/access constraints. Only then inspect its REST query/export capability. Public sharing or an enabled export flag is not commercial permission. Do not use unrelated Lofoten coverage as proof of Helgeland coverage. |
| [Brønnøy municipal map guidance](https://www.bronnoy.kommune.no/tjenester/teknisk-bolig-og-eiendom/byggesoknad-bygge-endre-eller-rive/eiendomsinformasjon-og-kart/om-bruk-av-kommunekart/) | Municipality documents its Norkart-based map access and service limitations. This is not a documented open tourism feed. | Ask Brønnøy plus Alstahaug, Vega, Nesna, Lurøy and Rødøy about toilets, parking, camping restrictions and maintained routes. Record each publisher's rights and maintenance contact; these other municipal exports remain candidates, not verified integrations. |
| [Kartverket Turrutebasen](https://www.kartverket.no/api-og-data/friluftsliv) | Public WFS/download source applicable to regional clipping; actual pilot completeness not tested. | Preferred national route/facility baseline before custom municipality feeds. Use GetCapabilities to establish format/CRS and bounded extraction after approval. |
| [Riksantikvaren cultural-site product sheet](https://dokument.geonorge.no/produktark/kulturminner-lokaliteter-enkeltminner-og-sikringssoner/2/kulturminner-lokaliteter-enkeltminner-og-sikringssoner.pdf) and [official WFS catalogue record](https://data.norge.no/en/data-services/3c5f237c-a107-35f1-9410-48c303225a1a/kulturminner-kulturmiljoer-wfs) | Product sheet identifies open NLOD heritage data. WFS record says the service is under update and exposes unknown status/access metadata. Do not generalize rights from one heritage distribution to all photographs/descriptions. | Prefer current verified download/OGC service after checking metadata. Curate visitor suitability and sensitive sites; a protected site point is not permission to visit. |

**Proposed ingestion procedure:** ArcGIS REST service/layer metadata first (formats, pagination/max record count, geometry CRS, last edit, ownership and licence); WFS GetCapabilities then DescribeFeatureType and bounded GetFeature; GeoJSON/CSV only where the publisher explicitly offers an export and permits reuse. Convert GML/FGDB/SOSI to a normalized regional GeoJSON or tileset offline. Enforce feature limits, coordinate validity and CRS/axis-order tests. A WMS image alone does not provide a reusable POI feature dataset. No private tokens, hidden services or authenticated municipal systems are needed.

## 4. Map technology comparison

These are different layers of the stack. Leaflet/MapLibre render; OpenFreeMap/Kartverket supply services/data; OSM is a database; PMTiles is an archive format. None alone supplies the full planner.

| Option | Styling/detail/clustering | Mobile performance and compatibility | Rights, reliability and cost | Assessment |
| --- | --- | --- | --- | --- |
| Existing Leaflet 1.9 raster implementation | Good overlays/popups; independent basemap label/road styling unavailable from raster pixels. Detail is provider-defined. Clustering needs additional implementation/plugin. | Familiar DOM/SVG interaction; current small record count is inexpensive. Large marker sets need bounds/limits and clustering. No new WebGL requirement. | Existing library is BSD-2-Clause; tile policy/licence remains separate. Existing public OSM tiles have no SLA. | Lowest migration cost; keep as baseline and potential fallback. Routing can be added independently. [Leaflet docs](https://leafletjs.com/reference-1.9.4.html) |
| MapLibre GL JS | Vector styles control labels, road hierarchy, fonts and zoom-dependent layers. GeoJSON clustering and vector tiles suit progressive POI display. Raster layers and terrain are possible. | GPU/WebGL rendering can scale visible data; introduces worker, GPU/memory and context-loss considerations. Real low-end Android/iOS benchmarks required. Canvas needs a separate accessible result list. | BSD-3-Clause renderer; no per-view renderer fee. Provider/style/font/data licences still apply. CSP-compatible worker delivery needs review. | Preferred prototype for custom Trips Norway cartography; migration only after comparison gates. [Documentation](https://maplibre.org/maplibre-gl-js/docs/) |
| OpenFreeMap vector service | OpenMapTiles schema and styles; custom MapLibre style can target available source layers. Cannot invent unavailable high-zoom detail. | Network requests remain viewport/zoom dependent; clusters are an application/source concern. Test small roads, ferry labels and Norwegian names in Helgeland. | Free public service with commercial use, no key; no SLA. OSM/OpenMapTiles credit and style asset licence review required. | Initial provider candidate; not a road-routing service. |
| OpenStreetMap | Broad road/POI foundation, variable completeness. A database does not prescribe styling or clustering. | Serve a bounded prepared extract/tileset, never the whole national dataset in the browser. | ODbL and share-alike analysis; public tile/geocoder policies are separate. | Core POI candidate with local verification. |
| Kartverket | Strong Norwegian topographic/naming/trail candidates; WMS/WMTS appearance is provider-defined; licensed vector downloads can support custom processing. | Raster services are broadly compatible; CRS conversion, tile matrix and high-DPI behavior need tests. | Free products plus service/layer-specific limits and Geovekst/imagery exceptions. No blanket promise of free detailed vector hosting. | Complementary national layers; validate a named product before selection. |
| PMTiles | Packages vector or raster data with zoom levels; styling comes from renderer/style. Build-time clustering or vector generalization is possible. | HTTP Range requests retrieve relevant parts; CORS/range/cache behavior is essential. Use immutable versioned regional archives. | Format is not a data licence. Storage/read request and preparation costs remain. Archive cannot be updated in place. [Concepts](https://docs.protomaps.com/pmtiles/) | Later escape path for regional tiles/POIs, not required for the first prototype. |
| Terrain / satellite (future) | MapLibre supports raster DEM/terrain and raster imagery; elevation encoding and a compatible licensed source are prerequisites. | More downloads, GPU work, battery use and label occlusion. Offer opt-in 2D default and device fallback. | Kartverket elevation or Sentinel-derived products are candidates, not verified ready-made hosted layers. Aerial imagery is not automatically redistributable. | Defer until measured user value and provider rights justify complexity. No demo-terrain endpoint as production dependency. |

**Proposed comparison gate:** same pilot points/routes on both renderers; readable fjords/road labels at multiple zooms; visible attribution; no loss of guide links, keyboard/list use or reduced motion. Measure first useful map, transfer size, panning responsiveness, memory, context loss and battery behavior on representative iOS Safari and lower-end Android Chrome. Proposed targets: p75 first useful interactive map within 4 seconds on an agreed midrange/4G profile; at most 300 visible unclustered POI symbols; viewport POI payload at most 250 KB compressed; no document horizontal overflow at 320px. These are starting budgets, not current measurements or provider guarantees. Keep the simpler option if MapLibre fails the agreed tests.

## 5. Recommended architecture

### 5.1 Initial deployment shape

```mermaid
flowchart LR
    Page[Next.js /map: public editorial HTML] --> UI[Client map and accessible results/stop list]
    UI --> Tiles[Approved public basemap provider]
    UI --> API[Vercel bounded planner endpoints]
    API --> Gate[Validation, shared quotas, request coalescing]
    Gate --> Cache[Public feed snapshots and permitted result cache]
    Cache --> Adapters[Provider-specific server adapters]
    Adapters --> Providers[Vegvesen / Entur / NOBIL / MET / NVE]
    UI --> POI[Versioned licensed Helgeland POI extract]
    UI --> Local[Opt-in device itinerary saving]
```

All boxes beyond existing page/map/Entur behavior are **proposed**. This is not a deployed topology. Start with Vercel and a small static regional extract; basemap tiles may go directly to the provider because there is no private key. Explain that third-party map requests reveal IP/referrer and viewed tile area; do not attach itinerary details. Keep restricted APIs behind same-origin adapters.

Separate UI state, canonical editorial content, route calculation and provider data. A normalized POI record should carry source ID, source dataset/licence/version, name, categories, geometry/CRS, access/seasonality, source URL, provider-updated time where known, fetched time and verification status. Preserve per-field provenance if merging duplicates. Namespace IDs by source; proximity alone must not merge opposite ferry quays or unrelated businesses. Show attribution and source dates in details.

Normalize routes to GeoJSON with explicit route legs: road, ferry and transfers. Store driving duration, crossing duration, waiting/buffer and stop durations separately, plus distance, provider/profile, departure/timezone assumptions and warnings. An upstream duration that already includes a ferry must not be counted twice. Keep route requests transient by default; precise endpoints and searches should not enter application logs or analytics.

### 5.2 Infrastructure decision gates

| Service | Proposed use | Why/when justified | Gate |
| --- | --- | --- | --- |
| Existing Vercel | Page delivery, client assets, existing ferry endpoint and initial provider adapters | Least architecture change; Next.js integration already present. | Verify actual plan, commercial eligibility, cache semantics, firewall capabilities, usage and spend/pause settings before public API activation. |
| Cloudflare Workers | Optional later ingestion gateway or quota coordinator | Consider only if Vercel's existing mechanisms cannot economically enforce shared limits or scheduled feed work. | Separate owner approval for resources, deployment, domains and budget. No migration of the main site just to host a small API. |
| Cloudflare cache | Optional later public immutable POIs/tiles or normalized snapshots on a dedicated hostname | Cache common public material; never private trip responses. Workers Cache API alone is not a global atomic quota store. | DNS/proxy changes are infrastructure changes and require approval. Validate range behavior, cache keys and invalidation; avoid casually putting Cloudflare in front of all Vercel traffic. |
| Cloudflare R2 | Optional immutable regional PMTiles/GeoJSON and snapshots | Useful if measured asset size/update cadence exceeds a simple static extract. | Existing account buckets do not authorize project use. New bucket/binding/CORS/lifecycle and billing require approval. Do not assume R2 allowance is unused. |
| Supabase PostgreSQL/PostGIS | Later spatial queries, accounts, persisted private/shared plans and collaboration | GiST indexes and geospatial query support are documented. Consider when bounded static extracts cannot meet a measured query/update requirement or account persistence is approved. | Not needed for TP1. Separate EU-region, privacy, RLS, backup/restore, connection-pooling and spend review before creation. No service-role key in client code. |

If no already-available mechanism can enforce an atomic application-wide quota, keep routing in a bounded, access-controlled preview until an approved solution exists. In-memory serverless counters, browser limits and CDN caches do not enforce a global daily cap across instances/deployments. A small approved persistent coordinator may be justified later; do not silently create a database/KV/Redis service to fill the gap.

### 5.3 Routing, corridors and travel intelligence

Proposed pilot routing: origin/destination plus a maximum of eight intermediate stops initially, ordered by the traveller; verify the provider supports this before adoption. Allow place search or map selection, explicit Calculate, remove/reorder and undo. Debounce search and cancel superseded requests. Recalculate only after a meaningful edit, not on map pan, GPS tick or every keystroke.

Use curated Fv17 via points to offer scenic alternatives alongside provider alternatives. Label why a route differs; do not equate “third route” with scenic quality. Preserve external navigation as a fallback. Routes must honor vehicle/season/ferry limitations supported by the source; do not claim unsupported restrictions are handled.

Corridor discovery first filters a small regional dataset by a bounded geometry buffer, excludes features near ferry lines that are not road-accessible, then ranks a small candidate set for actual extra driving time. Straight-line proximity is a discovery hint, not a detour time. Compute expensive detours only for a selected or short-listed stop and charge every upstream call to the quota budget. Include ferry waiting changes in the final proposed itinerary. Use an approved geospatial library or PostGIS only when measurements justify it; handle CRS units correctly rather than treating degrees as metres.

Weather/hazard selection should use route regions or a few coarse points, not one request per polyline vertex. A warning needs its scope, validity, source and complete relevant advice. Missing or stale data must never produce a green “safe/open” result. Show unknown separately from no active warning.

## 6. Cost, quota, freshness and security design

### 6.1 Cost model and approval ceilings

Prices below are published USD list prices inspected **2026-12-30**, before tax; not account quotes. Estimates exclude development/editorial work, domain/email, foreign exchange, dataset processing machines and existing unrelated consumption.

| Item | Verified published basis | Proposed budget interpretation |
| --- | --- | --- |
| OpenFreeMap | Public map service $0 with no SLA. | $0 provider invoice for normal pilot map use under current terms; availability risk remains. |
| Vegvesen routing, DATEX, Entur, MET | Free services documented above. Other sources with no confirmed price remain unresolved. | No request-fee commitment; enforce provider quotas and protect paid hosting from abuse. |
| Existing Vercel | [Pro docs](https://vercel.com/docs/plans/pro-plan): $20/month platform fee with one deploying seat and $20 usage credit; on-demand charges beyond included usage. [Hobby terms](https://vercel.com/legal/terms): personal/non-commercial use only. | Incremental cost may be $0 within an eligible existing plan's remaining allowance. If an appropriate paid plan is required, model at least $20/month plus measured overages; obtain approval. Current plan and suitability are unverified. |
| Optional Workers | [Pricing](https://developers.cloudflare.com/workers/platform/pricing/): Free 100,000 requests/day, 10ms CPU/invocation. Paid minimum $5/month; includes 10m requests and 30m CPU-ms; extra requests $0.30/million and CPU $0.02/million ms. | Do not assume heavy XML/GIS processing fits Free CPU. Budgeting alerts/limits must account for other account services. No activation now. |
| Optional R2 Standard | [Pricing](https://developers.cloudflare.com/r2/pricing/): shared monthly allowance 10 GB-month, 1m Class A and 10m Class B; internet egress free. Published transition: $0.015/GB-month for qualifying existing subscriptions until 2027-03-15; new/re-subscribed plans from 2027-01-01 use $0.0185. A $4.50/million, B $0.36/million beyond allowances. | Use $0.0185 in forward budgets; verify account contract and billing-unit rounding. Two archive versions and unrelated buckets consume allowance too. R2 reads can multiply per map via Range requests. |
| Optional Supabase | [Pricing](https://supabase.com/pricing): Free 500 MB DB/5 GB egress and inactivity pausing; Pro from $25/month with included first-project compute basis and usage limits. | No database cost initially. Later production planning floor $25/month plus add-ons/overages, not a claim that a free database meets reliability requirements. |

**Proposed traffic assumptions, not forecasts:**

- Pilot: 10,000 map sessions/month; 2 route calculations/session = 20,000 client route requests/month, about 667/day average. If each needs one upstream call, the published 2,500/day routing cap appears workable on average, but spikes and detour fan-out matter. Five calls per calculation would average about 3,333/day and already exceed it. Do not rely on a speculative route-cache hit rate.
- Eight normalized POI/search/feed responses/session = 80,000 responses/month. At 100 KB compressed each, roughly 8 GB of application transfer before HTML/JS/images and retries. Tiles served directly by the provider are separate; self-hosting them changes this model materially.
- One common ferry snapshot/minute on demand is approximately 43,200 upstream calls per 30-day month if continuously active, independent of visitor count **only if** cache coalescing is verified. Multiple regions/deployments/cold starts can multiply it. Do not run continuous polling without demand by default.
- Optional regional R2 example: 2 GB total live archive versions, 2m B reads and 10,000 A operations/month could remain in unused Standard allowances. A growth case of 25 GB and 25m B operations would be approximately `(25-10)*0.0185 + (25-10)*0.36 = $5.68/month` before billing rounding, other account consumption and any Worker cost. A quota allowance is not a bill cap.

**Planning envelopes:** existing eligible hosting + direct free map provider + static extract: target $0 incremental recurring pilot cost, contingent on remaining capacity. If new Vercel Pro is required: start the budget discussion around $20/month. Optional Pro + paid Worker + Supabase has a subscription floor around $50/month, before R2 and overages; it is not the recommended initial stack. National scale is not priced credibly without tile traffic, query fan-out and account usage measurements.

Current authorization ceiling is **$0 in new commitments**. Proposed owner discussion: cap incremental pilot spend at $10/month above an already-approved eligible host; any new subscription requires a separate explicit amount. Measure usage with alerts at 50/75/90%; implement a tested application stop before the approved quota. Alerts alone are not caps. Confirm [Vercel spend actions](https://vercel.com/docs/spend-management) and [Workers spending-limit coverage](https://developers.cloudflare.com/workers/platform/pricing/) at implementation; account-wide stops can affect unrelated services. R2/database/other product costs require their own controls.

### 6.2 Request and abuse controls (all proposed)

Before creating any endpoint, explicitly state its callers and controls:

| Endpoint class | Allowed callers | Required controls |
| --- | --- | --- |
| Public POI/search/feed reads | Anonymous site visitors, within supported bounds | Allowlisted layer/category, bounded viewport/zoom/result count, normalized cache keys, fair-use and global limits; no arbitrary upstream URL/query relay. |
| Road route/detour calculation | Anonymous visitors within strict resource budgets, or limited preview testers until shared quotas work | POST body with finite coordinates, Norway/pilot bounds, waypoint/date/profile limits, byte/complexity limits, trusted-origin checks where applicable, timeout, admission control and cancellation. Origin/CORS alone is not abuse prevention. |
| Future saved plans | Authenticated owners; explicitly invited readers/editors | Verified session, object-level access/RLS, CSRF protection for writes, server-side validation, revocation and deletion. No body-supplied owner/role trust. |
| Future shared-plan reads | Explicit public-link bearer or authorized member according to approved model | High-entropy scoped token, expiry/revocation, no indexing, rate limits; warn that a bearer link grants access. Do not send tokens to analytics/referrers. |
| Scheduled imports/admin work | Internal service only | Server-side shared secret, fail closed when absent, narrow payload/scope, replay/concurrency controls and bounded job work. No public manual cache-bust action. |

Initial proposed limits: two concurrent expensive calculations per session, at most six/minute/session, eight via stops, three provider alternatives and a 32 KB request body. For routing, use a durable global maximum of **2,000 upstream attempts/day** with headroom below the provider's 2,500 limit; include retries, detours, previews and all deployments sharing the same account. Determine provider reset timezone; use a conservative rolling window until known. Reserve a small separate pool for operations. Deny new calls when the counter/coordinator is unavailable; do not fail open. Session/IP limits alone are neither identity nor durable quota enforcement.

Add gateway limits before expensive parsing/egress, hard feature/geometry/response-size limits, no open redirects or provider URL inputs, fixed upstream hosts, HTTPS, and outbound timeout/concurrency budgets. XML imports must disable external entities and external resource resolution. Validate coordinates, dates, IDs and upstream schemas; sanitize popup text and allowlist link protocols/domains. Escaping HTML alone does not reject a dangerous URL scheme. Existing local editorial records are not the trust model for future external POIs.

Restricted credentials stay server-side with least privilege and separate preview/production values; never `NEXT_PUBLIC_*`, raw proxy responses, logs or shared URLs. Use redacted error categories, latency and counters rather than request-body or coordinate logging. Configure only after explicit owner authorization. CORS and noindex are not authorization.

### 6.3 Freshness, caching and outages

Provider cache instructions override these **proposed** defaults; confirm operational retention conditions before fetching. Data licences do not automatically grant unrestricted endpoint access or mirroring.

| Data | Proposed refresh/cache target | Failure behavior |
| --- | --- | --- |
| Public basemap/assets | Provider HTTP cache directives; version custom style assets. No tile scraping/prewarming. | Recoverable error and external map link; editorial HTML/list still usable. |
| Static regional POIs/trails/NVDB | Prepared versioned extract, weekly review/import initially; source/update/delete tracking. NOBIL static refresh no more often than its effective one-hour cache; daily regional sync may suffice. | Retain labelled last-good data within an approved age; show unknown operating status. Remove withdrawn/restricted records. |
| Route geometry | Consider short reuse (e.g. 15 minutes) only if permitted and keys include waypoints/profile/time semantics/provider version. Private precise results are not a public CDN cache by default. | Retain prior route with a warning that it was not recalculated; external navigation fallback. No successful-looking straight line as a substitute road route. |
| Ferry board | Existing nominal 60-second revalidation baseline; coalesce and pause browser refresh when hidden. Proposed stale threshold 2 minutes, remove “live” at 5 minutes. | Scheduled/stale labels, preserve actual fetch timestamp, link operator/Entur. No guarantee of boarding. |
| DATEX traffic | Candidate common regional refresh 60–120 seconds only if permitted; conditional requests. Proposed stale at 5 minutes. | Unknown current conditions, source link, retain severity/validity on historical notices; never interpret feed failure as no closures. |
| Weather | Respect MET Expires and product intervals; truncate coordinates to four decimals or fewer. | Last forecast with age/validity; remove expired forecast claims. No GPS-driven re-query loop. |
| NVE hazards | Product-specific permitted polling and validity; candidate 10-minute shared snapshot pending terms. | Complete relevant last warning plus stale/expired status and Varsom link; no safe-passage inference. |
| Prices | Cache by published tariff/version/valid-from date and vehicle assumptions, not one generic national total. | Explicit unknown component and partial subtotal; never missing = zero. |

Use request coalescing, bounded backoff with jitter, a circuit breaker and last-good public snapshots where allowed. Honor `Retry-After`/provider quota expiry; do not retry quota violations early. At most one transient retry initially; every attempt consumes budget. Show source-updated, successfully fetched and validity timestamps separately. No invented precision or silent provider substitution. Test corrupt/partial responses, timeouts, 401/403, 429, 5xx and a failed quota store.

### 6.4 Browser location and personal data

GPS is a later, optional user action labelled clearly before the browser prompt. Use HTTPS and first-party permission only; proposed policy is `geolocation=(self)` when enabled, with no delegated iframe location. Keep denied/unavailable/timeout flows usable and offer manual origin entry. Existing headers are preserved; any CSP/Permissions-Policy additions need a separate reviewed implementation.

Keep the latest position in memory to show approximate progress against the chosen route. Do not persist precise location history by default, send it to analytics, publish it in a shared plan, or recalculate on every fix. Clear the watch when stopped/unmounted; suspend unnecessary work when hidden. Show accuracy/off-route uncertainty. Browser background location is not a reliable navigation product; do not promise continuous tracking or turn-by-turn guidance.

For local itinerary saving, require an explicit save, version the payload, support export/delete, handle storage unavailable/quota failures and exclude GPS history. For later server saving/collaboration: agree retention, EU processing, privacy notice, owner/member rights, deletion, encrypted transport, tested backups and restore, session/CSRF defenses and link revocation before creating storage. Keep private/share tokens out of logs/referrers/analytics and caches.

## 7. SEO/AEO preservation and release contract

**Mandatory project standard:** [SEO-STANDARD.md](./SEO-STANDARD.md) applies to all development, including every milestone below and the current Phase 1 foundation. The [2026-12-30 focused baseline](./seo-standard-baseline-2026-12-30.md) records current evidence, targeted corrections and unresolved checks. Historical acceptance does not retroactively certify compliance.

**Common acceptance gate for every milestone:** record the relevant sections of the standard, dated official Google guidance review and resulting implications; preserve canonical/server-rendered content and approved URL/indexing surface; validate visible data/schema/source rights, security/privacy, keyboard/mobile/reduced-motion access and performance against a recorded baseline. New page types default to unpublished/non-indexable until explicitly reviewed. Reuse SEO/AEO, route/crawl, lint/type/build and relevant tests; distinguish lab from field evidence and historical from new defects. Critical new access leaks, incorrect indexing, false live data or serious regressions block the affected release. Record exclusions and owner-dependent checks rather than claiming an untested pass. No quality gate authorizes the next phase or deployment.

- `/map` remains a public, indexable 200 page with self-canonical metadata and meaningful server-rendered introduction, actual feature/coverage explanation, guide links and fallback discovery. Keep existing sitemap/robots/Content-Signal/llms behavior; no foundational rewrite.
- Keep viewport/filters/transient routes in client state or carefully designed fragment/deep-link state. Do not emit crawlable links for all origin/destination/filter combinations. Parameters must not generate distinct indexable landing pages or personalized HTML in a public cache.
- Future `/map` query variants retain the deliberate `/map` canonical where they represent the same public tool. Future distinct private/shared-plan paths require their own noindex strategy, exclusion from sitemaps and proper access control; do not use a canonical tag to make a private plan secure.
- Only individually reviewed editorial route/destination pages can become indexable. Each needs distinct traveller value, evidence, canonical URL and maintenance owner. No automated POI pages, route-pair pages, scaled AI copy or arbitrary translations.
- Metadata/FAQ/schema must describe released functionality and visible facts. Do not change titles now based on unverified Search Console demand. Live feed timestamps must not continually advance editorial `dateModified`.
- Before release, obtain the private Search Console baseline and crawl equivalents: statuses/redirects, rendered H1/title/canonical/schema, indexing/sitemap, internal links, duplicates, orphan pages and comparable performance periods. Preserve private exports outside the public repo.
- At the authorized preview/release checkpoint run lint, type/build validation, SEO/AEO checks, route checks and live crawlability comparison; compare mobile/desktop performance and accessibility to the recorded baseline. Do not deploy to obtain evidence without deployment approval.

## 8. Phased master roadmap and acceptance gates

Every phase is separately reviewable and needs explicit implementation scope. Effort figures are **rough assumptions for one experienced engineer**, excluding owner/provider waiting, editorial sourcing and fieldwork; they are not delivery promises. Do not proceed automatically to the next phase or activate a paid dependency.

### TP0.1 — Technical discovery and master roadmap (this deliverable)

Standard gate: apply section 7 to the discovery evidence; record gaps without treating historical observations as current release certification.

Deliver this document, source registry, current-code inventory, live infrastructure/header observations and explicit unknowns. Acceptance: documentation only, unchanged branch/HEAD, preserved untracked material, no cloud changes or dependencies, local SEO/AEO results recorded, owner decisions identified. **Document completed; owner acceptance pending.**

### TP0.2 — Evidence baseline, rights and constrained feasibility (roughly 3–6 engineering days)

Standard gate: apply section 7; establish dated SEO/AEO/GEO, accessibility, security and lab/field performance baselines plus explicit publication policy before enabling live sources.

Scope: approved local/isolated comparison prototype, provider access trials, rights records and pilot test catalogue. No production replacement. Owner completes registrations separately. Baseline full crawl/Search Console and device observations before promising feature improvements.

Acceptance:

- Owner approves pilot scope, operating budget, renderer comparison targets and named data/maintenance owners.
- Each enabled source has an endpoint/version, successful permitted sample, rights/attribution/cache record, freshness/coverage result and fallback. Unknown terms exclude that source from launch.
- Test Vegvesen sample routes in both directions: Brønnøysund–Sandnessjøen, Sandnessjøen–Nesna, and Nesna–Bodø via Fv17; compare inland alternative where available. Include Vega/Dønna island detours, reversed quays, multi-stop order, closed/unavailable leg, late/last ferry, summer/winter and daylight-saving boundaries. These are validation scenarios, not verified travel recommendations.
- Inspect selected ferry quays/lines against operator schedules on the chosen dates; establish what routing duration already includes. Prove departure-date support or visibly limit the product.
- Compare renderers on the same pilot data/devices; record payload, map readiness, memory/gesture/list/keyboard findings and a written go/no-go. Do not change production Leaflet on a theoretical preference.
- Demonstrate a durable quota design and fail-closed behavior or keep tests behind bounded preview access. Freshness/outage tests pass.
- Complete private baseline and rights gaps or explicitly mark the next phase blocked. Registered access must not be mistaken for production readiness.

### TP1 — Helgeland map and discovery (roughly 5–10 engineering days)

Standard gate: apply section 7; keep `/map` canonical with useful server HTML, list alternatives, clear synthetic/live distinctions, licensed attribution and no indexed filter/zoom combinations. The current local Phase 1 is a subset, not full TP1 acceptance.

Scope: selected renderer/style; viewport/zoom-aware data, clustering, categories and equivalent accessible list. Retain curated routes, destination links and outbound maps. Pilot categories: EV/fuel, food/groceries, camping/accommodation, trails/viewpoints, attractions/heritage, rest areas/toilets/parking and ferry terminals, enabled only where rights/coverage pass TP0.2.

Acceptance:

- Apply P2-A/C and J2/J3 acceptance from the current Phase 2 plan: one synchronized map/list/detail/draft workspace, route-free exploration, original curated-draft conversion, category icons and responsive accessible controls. Keep the alternative renderer and existing completed work.
- No national full-data download; bounded payload and feature limits enforced; clusters expand and filters work at multiple zooms.
- At least 30 hand-checked pilot POIs spanning the available categories, with documented unknown/missing categories rather than invented completeness. Verify road access and seasonal/access flags for the selected examples.
- Attribution/source/freshness visible and never hidden beneath panels. Custom style is legible at agreed zooms; asset licences recorded.
- 320/375/390/768px layouts, touch/pinch/page scroll, keyboard-only and screen-reader list flow tested; add a recoverable no-WebGL/tile failure experience. Reordering never requires dragging in later controls.
- Meet agreed TP0.2 performance budgets and reduced-motion/contrast requirements. Existing `/map` HTML/canonical/guide links and consent behavior pass regressions.

### TP2 — Multi-stop routing and corridor discovery (roughly 8–15 engineering days)

Standard gate: apply section 7; prevent crawlable route-combination growth, isolate private requests from shared caches/logs, validate route claims and bound computation/quotas.

Scope: origin/destination, ordered waypoints, provider/curated alternatives, corridor category/detour/time filters and route/stop summary. This is the first milestone that may claim calculated road routes.

Acceptance:

- Apply P2-B/D/E and J1 acceptance: compact ordered waypoint editor, current-revision-only alternatives, clearly labelled corridor proximity, and explicit network-detour preview. Do not equate across-fjord map distance with driving detour or elapsed time.
- Add/remove/reorder stops without losing existing state; undo and external navigation work. Results distinguish drive/stop/crossing/buffer components and assumptions.
- Pilot route catalogue passes independent geometry/distance/time/ferry-leg checks; no straight-line estimate displayed as a computed drivable route.
- Scenic alternatives show their via points/reason. Disconnected and seasonal roads yield honest limitations.
- Corridor candidate across a fjord is not called a short drive without network confirmation. Detour preview shows added distance/time before adding a stop; request fan-out stays inside enforced budgets.
- Invalid/oversized requests, bot bursts, concurrent users, cache misses, 429 and provider/limiter outages cannot exceed the selected caps. Private route requests do not enter public caches or analytics.
- Keyboard/touch/search cancellation/loading/error flows pass, with unchanged indexable URL surface.

### TP3 — Ferry, traffic, weather and travel costs (roughly 8–15 engineering days)

Standard gate: apply section 7; separate editorial modification dates from provider observation/fetch/expiry times, preserve safety context and label estimates, stale and unavailable information.

Scope: extend existing Entur integration with date/direction-aware ferry legs and visible buffers, official road warnings, weather/hazards and transparent cost estimates.

Acceptance:

- Apply P2-F and J4 acceptance: assistance is a focused view over the same itinerary, with explicit time/source/coverage, a manual/GPS-denied path and honest partial-data states. It is not a new turn-by-turn or safety-guarantee product.
- Planned versus estimated departure, cancellation, no-service and unknown status are distinct. Crossing/waiting does not double-count route duration. Queue time remains explicitly estimated/unknown unless a suitable licensed observation feed is proven.
- A detour that misses a planned sailing updates the itinerary; missed last ferry and overnight rollover are handled. No catch-the-ferry guarantee.
- Traffic/hazard notices retain scope/validity, relevant full advice and provider language constraints. Unknown/stale feeds cannot indicate safe roads.
- Costs itemize toll/ferry/fuel/charging with vehicle/discount/date/consumption/unit-price assumptions and source versions. Unknown prices are not zero; partial totals are labelled. Route distance × user consumption × user price is allowed as an estimate, not a live price claim.
- Expired/partial/outage and DST/Europe-Oslo test cases pass. Pilot source maintenance and monitoring responsibilities are accepted before launch.

### TP4 — Personal preferences, location progress and local saving (roughly 5–10 engineering days)

Standard gate: apply section 7; enforce explicit location permission, no default precise history, storage/delete fallbacks, accessible progress and private state outside indexed URLs or shared caches.

Scope: optional preferences (slow/scenic, family, budget, accessibility interests), permission-based GPS position/progress and explicit device-local itinerary save/export/import.

Acceptance:

- Preferences are editable and explain ranking; never hide critical warnings or claim unsupported accessibility/suitability.
- No GPS prompt on page load. Allow/deny/revoke/unavailable, low accuracy, off-route, background/resume and Stop flows tested; no history persisted by default.
- Savings survive reload where storage is available; export/import validates size/schema and strips location history. Delete and storage-denied fallbacks work.
- No location/itinerary analytics by default. Privacy copy accurately covers third-party requests and local storage; consent controls remain effective.

### TP5 — Private accounts, saving and revocable sharing (roughly 8–15 engineering days)

Standard gate: apply section 7; new private/shared page types default non-indexable, sharing is opt-in and revocable, and authenticated object authorization is tested independently of noindex/robots.

Scope only after repeat-use evidence and approved storage budget: account-backed plans, private defaults, invited access or explicit bearer sharing, expiry/revocation and export/delete. Evaluate PostGIS only if spatial persistence also warrants it.

Acceptance:

- Object-level ownership and invitation access tests block cross-user reads/writes, including guessed IDs, revoked links and stale sessions. Sharing preview makes exposed data clear.
- Noindex headers/metadata and sitemap exclusion verified for shared/private plan routes; authentication remains independent of crawler controls.
- Server authorization, CSRF/input limits, quotas, backup/restore and retention/deletion tested. No credentials or precise histories in client bundles/logs.
- Owner approves region, provider terms, spend ceiling, privacy review and recovery plan before resources or migrations.

### TP6 — Collaboration and measured expansion (roughly 10–20 engineering days plus regional sourcing)

Standard gate: apply section 7 in each region and collaboration release; require rights, independent editorial value, commercial disclosure where relevant, authorization/concurrency tests and measured performance/cost evidence before expansion.

Scope: invited editor/viewer roles, concurrent itinerary updates, conflict resolution and gradual geographic expansion. Terrain/satellite remain independent optional experiments.

Acceptance:

- Conflicting edits do not silently overwrite stops; version checks, membership revocation and reconnect/offline behavior pass. Rate-limit realtime messages and retained change history.
- Next region passes the same rights/coverage/route-quality/cost/mobile gates as Helgeland. No automatic national launch from a larger dataset alone.
- A 30-day pilot report demonstrates bounded costs, feed reliability, usefulness and consent-respecting aggregate engagement before expansion. No invented traffic/retention thresholds presented as existing evidence.

**Release/rollback gate for every implementation milestone:** independent code review; relevant quality/security/accessibility/SEO tests; explicit exact revision and target approval before deployment; recoverable previous `/map` experience and provider kill switches. Rollback must preserve existing consent/security and user data. No release, commit, push, merge or deployment is authorized by this roadmap.

## 9. Open decisions, blockers and owner actions

| Priority | Open question/risk | Required next evidence/action |
| --- | --- | --- |
| Blocking road-routing launch | Are ferry legs/date semantics/waypoint limits suitable for Fv17? Is a 2,000/day internal budget sufficient? | Approved credentials, independent route trials and fan-out measurements; do not increase quotas by opening multiple accounts. |
| Blocking unrestricted public API | Which existing mechanism supplies atomic global quotas and host cost protection? | Verify Vercel controls; approve a minimal persistent coordinator only if required. No in-memory hard-cap claim. |
| Blocking provider-specific ingestion | NOBIL/DATEX/NVDB/NVE operational limits or cache terms incomplete; catalogue/service discrepancies | Finish per-product access and terms records. Some API documentation URLs were not directly readable through the research tool; search excerpts alone are not a full operational spec. |
| Blocking accurate queues/fares | No verified numerical ferry queue/capacity feed or complete vehicle-specific tariff service | Start with schedules, user buffers and partial cost estimates; investigate operator/AutoPASS data rights separately. |
| Before any commercial rollout | Current Vercel plan/commercial eligibility and account usage unknown | Owner verifies plan, invoice and spend controls. No assumption that a free Hobby deployment permits commercial use. |
| Before map-engine selection | Leaflet versus MapLibre mobile results unknown | TP0.2 comparative tests and explicit choice. No terrain/satellite in critical path. |
| Before increasing external origins/GPS | CSP and Permissions-Policy missing on observed `/map` | Separate reviewed header design; map workers/style/glyph/tiles need narrow directives, not wildcard relaxations. Preserve other headers/consent. Prefer self-hosted CSP-compatible workers if appropriate. |
| Before regional imports | Tourism content/export rights and update ownership unverified | Written dataset permissions; no scraping, copied reviews/images or assumption that ArcGIS public = open licensed. |
| Before privacy-sensitive saving | Data retention/sharing identity/region unclear | Owner product/privacy decisions and object-access design before resources. |
| Before release | Full crawl/device/Search Console baseline still incomplete | Private owner export plus authorized crawl/device/assistive-tech review; historical scores are insufficient. |

Manual owner steps (updated by the Phase 1 owner report; no applications sent by this agent):

1. Approve or revise TP0.2 scope and a named pilot/data-maintenance owner; confirm new-service ceiling and acceptable outage behavior.
2. Vegvesen routing application is submitted. Await its response, then verify access and unresolved operational questions against the [official catalogue](https://dataut.vegvesen.no/dataservice/ruteplanlegger-for-bil-og-tungbil). Store credentials privately; do not repeat the application by default.
3. NOBIL static application is submitted. Await access through the [official API process](https://info.nobil.no/api), verify terms/quotas and distinguish static data from the separately pending Enova real-time feed. Do not place the key in chat, Git or browser code.
4. DATEX application is submitted. Await the response to the [access request](https://www.vegvesen.no/fag/teknologi/apne-data/et-utvalg-apne-data/datex/bestille-tilgang-til-datex/); validate credentials/publications privately and preserve language restrictions.
5. Personally read/accept [MET terms](https://api.met.no/doc/TermsOfService) before service use, supply an appropriate public application contact and subscribe to official change notifications. This requirement comes from the provider; it is not delegated to an agent. Entur open services need a stable application identifier rather than partner registration; partner ticketing is out of scope.
6. Confirm the chosen NVE products' registration/auth/licensing requirements in the [new portal](https://api.nve.no/), rather than registering indiscriminately for unrelated products.
7. Contact Visit Helgeland/Nordland and selected municipalities for explicit reusable POI exports/maintenance agreements. Obtain text/image rights separately. Existing public pages and screenshots are not a licence.
8. Verify Vercel commercial plan eligibility, current spend and actual limits in the dashboard. Review account-wide R2 allowances if later proposed. Approve each paid subscription/resource separately; do not enable billing as a prerequisite to this document.
9. Provide/retain Search Console exports privately and select representative pilot devices/users. Approve any deployment separately after a concrete tested revision is available.

## 10. Source and verification ledger

Verification date for every link in this document: **2026-12-30**. Links cite official sources/catalogues; publication/revision dates are recorded where particularly relevant. Provider documentation may change after this date.

- Routing: [Vegvesen catalogue and access instructions](https://dataut.vegvesen.no/dataservice/ruteplanlegger-for-bil-og-tungbil).
- Charging: [NOBIL licensing/registration](https://info.nobil.no/api), [API PDF revision 2026-08-16](https://info.nobil.no/images/API_NOBIL_Documentation_v3_20260816.pdf).
- Roads: [NVDB official catalogue](https://dataut.vegvesen.no/nb/dataservice/nvdb-les-nasjonal-vegdatabank), [current landing page/changelog](https://nvdbapiles.atlas.vegvesen.no/), [official migration announcement](https://www.nvdb.no/aktuelt/lansering-av-ny-nvdb-kjerne/), [toll export](https://dataut.vegvesen.no/dataset/bomstasjoner-i-nvdb/resource/b4481a2a-f705-41b8-9965-821b77d1e910/view/a10d5a47-1834-4989-b496-433eafb1c441). Detailed read-limit page was discoverable in search but direct research-tool access failed; no exact quota is asserted.
- Traffic: [open-data entry](https://www.vegvesen.no/fag/teknologi/apne-data/), [DATEX production record](https://dataut.vegvesen.no/dataservice/datex), [access, free use and language restrictions](https://www.vegvesen.no/fag/teknologi/apne-data/et-utvalg-apne-data/datex/bestille-tilgang-til-datex/).
- Transit: [old portal transition notice](https://developer.entur.org/), [current getting started](https://developer.entur.no/docs/getting-started), [terms revised 2026-10-21](https://developer.entur.no/terms-of-service), [Journey Planner](https://developer.entur.no/docs/open-services/journey-planner), [rate policies](https://developer.entur.no/docs/open-services/journey-planner/rate-limiting), [Geocoder v3](https://developer.entur.no/docs/open-services/geocoder).
- Geography: [Kartverket API catalogue](https://www.kartverket.no/api-og-data), [terms revised 2026-11-23](https://www.kartverket.no/api-og-data/vilkar-for-bruk), [outdoor data/formats](https://www.kartverket.no/api-og-data/friluftsliv), [Geonorge](https://www.geonorge.no/), [data.norge.no](https://data.norge.no/).
- Weather/hazards: [MET portal](https://api.met.no/), [terms revised 2026-11-05](https://api.met.no/doc/TermsOfService), [FAQ](https://api.met.no/doc/FAQ), [NVE portal](https://api.nve.no/), [flood service](https://api.nve.no/doc/flomvarsling/), [landslide service](https://api.nve.no/doc/jordskredvarsling/).
- Map stack: [Leaflet 1.9 reference](https://leafletjs.com/reference-1.9.4.html), [Leaflet 1.9.4 licence](https://github.com/Leaflet/Leaflet/blob/v1.9.4/LICENSE), [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/), [MapLibre licence and bundled notices](https://github.com/maplibre/maplibre-gl-js/blob/main/LICENSE.txt), [OpenFreeMap service](https://openfreemap.org/), [terms revised 2026-12-19](https://openfreemap.org/tos/), [OSM licence](https://www.openstreetmap.org/copyright), [OSMF tile policy](https://operations.osmfoundation.org/policies/tiles/), [Nominatim restrictions](https://operations.osmfoundation.org/policies/nominatim/), [Geofabrik Norway](https://download.geofabrik.de/europe/norway.html), [PMTiles](https://docs.protomaps.com/pmtiles/).
- Regional sources and their rights limitations are linked individually in section 3.3; no licensed regional tourism feed is certified by this ledger.
- Infrastructure/costs: [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/), [R2 pricing/2027 transition](https://developers.cloudflare.com/r2/pricing/), [Vercel Pro](https://vercel.com/docs/plans/pro-plan), [Vercel terms](https://vercel.com/legal/terms), [Supabase prices](https://supabase.com/pricing), [PostGIS support](https://supabase.com/docs/guides/database/extensions/postgis). Vercel spend-action configuration was not verified; the implementation task must read its current documentation and dashboard before relying on a cap.
- Private account observations were limited to read-only Cloudflare zone/DNS/ruleset/Worker/bucket inventory and a Vercel project listing. Account IDs, unrelated resource names and credentials are intentionally omitted. No account configuration was changed.

Current implementation priority is the bounded P2-A/B/C UX sequence, retaining completed work and the owner-confirmed MapLibre development direction. P2-D/E/F remain dependent on actual provider rights/access, quotas and validation. Production renderer replacement, deployment, migrations, paid activation and infrastructure changes still require explicit owner approval.
