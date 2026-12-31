# Phase 2: local planner implementation

**Subsequent owner acceptance:** Phase 2 was accepted as a functional local milestone after manual multi-stop testing. [Phase 2.1](./travel-planner-phase21.md) refines scrolling, compact itinerary, mobile and fullscreen behavior and changes the preferred development default to **Kartverket/Leaflet**, with MapLibre retained. The engine/layout results below are the historical Phase 2 snapshot.

Verified **2026-12-30**, branch `feature/travel-planner`, base HEAD `9c29b31c5f63c6ddb8542460d8b1a3c50366e2c4`. The owner approved competitive UX research and local implementation. Changes remain uncommitted. Follow [SEO-STANDARD.md](./SEO-STANDARD.md), the [roadmap](./travel-planner-roadmap.md), [Phase 2 acceptance plan](./travel-planner-phase2-plan.md) and [competitive research](./travel-planner-competitive-ux.md). This is a local interaction milestone; no production replacement or release is approved.

## Working previews

The development server remains on loopback, port **3105**, with `TRAVEL_PLANNER_DEV_ENABLED=true` in its process only:

- Primary: <http://localhost:3105/map#planner-engine=maplibre>
- Alternative: <http://localhost:3105/map#planner-engine=leaflet>

Equivalent `127.0.0.1` links work. These require the local process to remain running. Use **Open working map** to reach the workspace. Open **Map, filters and optional location** for engine, basemap, category, radius and location controls. Production builds ignore this flag even when true. No environment file was changed, new public route created or preview exposed through a tunnel.

## Delivered scope

| Slice | Local behavior and limits |
| --- | --- |
| P2-A: workspace | Original warm-paper/fjord palette, stronger water/vegetation/road hierarchy, project-owned category glyphs, clusters, shared selection and numbered itinerary overlays. MapLibre is primary; Leaflet/Kartverket stays selectable. The existing cinematic page and server content remain. No DEM/3D terrain is claimed. |
| Four entry journeys | Plan, Explore, Scenic journeys and On the road reuse one workspace/draft. The rail becomes a collapsible panel below the map on narrow screens. Optional controls are disclosed progressively. Assistance links to the existing ferry guide and official traffic service; planner live feeds remain unavailable. |
| P2-B: editor | Origin, destination, intermediate insertion before destination, replacement, label editing, move up/down, remove, reverse, clear and 20-step undo. Maximum eight stops. Stable visit IDs allow explicit repeat visits. Imports deduplicate incoming places without collapsing deliberate existing repeats. No drag operation is required. |
| Search | Local, case/diacritic-tolerant search of four approximate editorial references and 11 invented POIs. Brønnøysund, Sandnessjøen, Nesna and Bodø coordinates come from existing project route references. Keyboard Enter chooses the first labelled match; result selection returns input focus. No global search/address coverage is claimed. |
| P2-C: exploration | Viewport and zoom plus a configurable 1/5/15/25 km radius. Panning exposes explicit **Search this area**; it does not automatically send a query for each movement. Categories and radius share one bounded query across renderers. Empty, outside-pilot, loading, error, quota and unavailable states are distinct. Selection survives filtering and provider failure. |
| Schematic corridor | An opt-in dashed sketch through at least two stops supports geographic proximity tests, using spherical distances at Norwegian latitudes. Width is distance each side, never extra driving. Editing rebuilds the sketch and invalidates its sample query. It is **not road geometry or a drivable Fv17 route**. Real route corridors remain gated on approved geometry. |
| Scenic customization | Copies the existing original Helgeland editorial stop references into a memory-only draft. A nonempty draft requires explicit Replace, Add missing stops or Cancel. Published route content is untouched. |
| GPS | Explicit Start only, browser permission, latest fix in memory, manual recenter and Stop. No automatic follow or history. Stop/denial/hide/unmount cancel the watch; stale callbacks are ignored. Map-provider requests disclose IP/referrer/viewed area; manual recenter can disclose the viewed location. No coordinate is written to storage, URL, analytics or a planner backend. |
| Provider preparation | Existing independent disabled adapters are retained. A routing contract validates bounded coordinates/revision and fails closed without fetching or inventing geometry/metrics. Road update stays disabled. No endpoint, credential, environment value, database or shared provider cache was added. |

**P2-D/E/F are not implemented as live services.** Alternatives, driving distance/time, network detours, toll/cost estimates, planner ferry/traffic/weather feeds and charger availability remain unavailable. None is represented by synthetic data labelled live. Itineraries and undo disappear on reload; there is no persistence, sharing or collaboration yet.

The required [commercial architecture](./travel-planner-commercial-architecture.md) was created first. It covers all seven future business requirements, including one-time trip passes and optional annual membership, with free core planning, independent ranking, tenant/entitlement boundaries and privacy-qualified measurements. No paywall, checkout, account/dashboard, partner inventory or new analytics sender is implemented.

## Implementation boundaries

- `TravelPlanner` retains the development/legacy switch; `PlannerWorkspace` owns shared interaction state. `PlannerPanels`, `PlaceSearch` and `PlannerNotes` separate editor/details, bounded search and source/provider disclosures.
- Pure `draft`, `geometry`, `places`, `routing` and `category-icons` modules support the existing provider and renderer contracts. Renderer handles accept shared stops/sketch/fit, not a second itinerary model.
- Fixture cache remains **24 entries / 60 seconds**, with **12 uncached queries/minute per workspace**. Queries are debounced, bounded, cancellable and ignore obsolete responses. These are local demonstration limits, **not distributed quota enforcement**. An actual provider requires server admission control before activation.
- Category sprites are generated from original static SVG paths, with no remote icon download or untrusted HTML interpolation. MapLibre retains its bundled same-origin worker and source credits. Existing attribution and Liberty/OpenMapTiles/OSM licences remain accessible.
- No dependency was installed or upgraded in this phase. Existing Phase 1 MapLibre dependency work remains preserved. Vercel hosting, Cloudflare, DNS, billing, Supabase, security headers, production MapExplorer and editorial pages were not changed.

## Validation

| Check | Actual result |
| --- | --- |
| ESLint / standalone TypeScript | Pass, no lint warning or type error. |
| `node --test tests/*.test.mjs` | **18/18 pass**: HTML/sitemap guards, geographic distances, radius/corridor validation and cache separation, immutable draft/undo/limits/import-repeat regression, local search, disabled routing, flags, bounded queries, TTL/LRU, quota/abort and fixture provenance. |
| Production build | Pass; 60 generated static pages. Built with the development flag deliberately true; `/map` remains static and serves the original map. |
| SEO / AEO | Pass, zero errors. Same three redirect-stub sitemap warnings and two intentional public-directory llms warnings. Permanent standard remains referenced in AGENTS and roadmap. |
| Local built-site route check | **155 checks, zero errors**, 14 existing optional Open Graph completeness warnings. Checks canonical/server HTML, H1, JSON-LD syntax, sitemap dates/URLs, redirects, guide links, missing-page 404, host noindex and arbitrary map-query variants. |
| Browser journeys | **19 checks pass** for endpoints/two intermediates, stable IDs, rename/change/reorder/undo/remove/reverse, duplicate permission, corridor widths, selection persistence, renderer retention, scenic append/replace/cancel and honest assistance. |
| Failure/discovery/layout | **12 checks pass**: outage/quota/disabled provider, keyboard search focus, explicit viewport refresh/radius changes, no horizontal overflow at **320/375/390/768/1440 px**. One radius trial returned 1 vs 4 samples; one schematic-width trial returned 10 vs 11. These are synthetic scenario counts, not coverage statistics. |
| GPS / WebGL | **10 checks pass** using synthetic browser fixes: no automatic request, explicit start/stop, unchanged storage/URL, denied permission, hidden-tab and legacy-unmount cleanup, no normal JS exceptions; no-WebGL list remains usable and manual Leaflet recovery works. No actual device position was requested. |
| Basemap outage | Aborted OpenFreeMap requests produce a clear error while search/list remain available. Expected network errors are confined to this injected failure scenario. |
| Renderer lifecycle | Final log review found a late Leaflet viewport callback after removal. Disposal now guards queued resize/viewport work and detaches listeners. Three rapid engine-switch/resize cycles followed by legacy-map unmount passed with zero fresh page/console errors. An earlier Fast Refresh dependency-array warning disappears on a fresh load; final fresh-browser selection/switch checks also pass. |
| Desktop/mobile controls | Four engine/viewport runs pass without JS exceptions, overflow or visible button/select/search controls below 44 px. Reduced motion enabled; focus restoration after removal/search and keyboard editing verified. This is not a complete screen-reader/contrast certification. |
| Enlarged text / sampled contrast | At a 720 px viewport with 200% root text size, workspace width/scroll width both 654 px and keyboard place insertion works. Sampled palette ratios: primary text/paper 10.48:1, body/paper 6.64:1, muted/dark 9.91:1; minimum light category glyph/background 5.05:1. These are representative palette checks, not exhaustive map-label or assistive-technology certification. |
| Production browser | HTTP 200, one original H1, canonical `https://tripsnorway.com/map`, zero workspace controls with flag true and MapLibre fragment. `DENY`, `nosniff` and local-host noindex remain. CSP and Permissions-Policy are still absent, matching the recorded baseline; a reviewed policy remains a pre-launch requirement. |
| Dependency audit | Production: **0** advisories. Full graph: **1 moderate development-only minimatch advisory**, unchanged; details below. |

Browser scripts, screenshots, audit JSON and route output: [local evidence directory](../output/playwright/travel-planner-phase2-20261230/). Browser assertion scripts initially needed correction to the actual adapter ID/state and documented header baseline; the final assertions passed. No application quota or security gate was weakened to make a test pass. The production crawl was not rerun against the live website because no deployment occurred.

## Screenshots and local timings

All POIs are explicitly synthetic; numbered editorial stop coordinates are approximate. These are real requested basemaps, not generated competitor imagery.

| Engine | Desktop itinerary | Mobile itinerary |
| --- | --- | --- |
| MapLibre / OpenFreeMap | [Desktop](../output/playwright/travel-planner-phase2-20261230/maplibre-itinerary-desktop.png) | [Mobile](../output/playwright/travel-planner-phase2-20261230/maplibre-itinerary-mobile.png) |
| Leaflet / Kartverket | [Desktop](../output/playwright/travel-planner-phase2-20261230/leaflet-itinerary-desktop.png) | [Mobile](../output/playwright/travel-planner-phase2-20261230/leaflet-itinerary-mobile.png) |

Additional [mobile place/details](../output/playwright/travel-planner-phase2-20261230/maplibre-mobile-workspace.png) and [schematic desktop](../output/playwright/travel-planner-phase2-20261230/maplibre-desktop.png) captures show the other contexts. Screenshots are local evidence, not a production launch assertion.

| Engine / viewport | Navigation to ready | Reorder + undo browser round trip |
| --- | ---: | ---: |
| MapLibre 1440×1000 | 2,326 ms | 127 ms |
| MapLibre 390×844 | 1,516 ms | 111 ms |
| Leaflet 1440×1000 | 730 ms | 107 ms |
| Leaflet 390×844 | 758 ms | 101 ms |

[Measurements](../output/playwright/travel-planner-phase2-20261230/measurements.json): single warm Next development observations, headless Chromium, shared caches, viewport-size emulation, no CPU/network throttling. Ready signals differ (vector load versus first raster tile), and round trips include automation overhead. These are **not INP, field CWV, matched regression medians or real phone benchmarks**. Historical three-trial engine baselines remain in the engine evaluation. Do not infer a general engine speed advantage or the proposed >20% regression threshold from these unmatched samples. Actual mobile GPU/worker memory, Safari/Firefox, screen readers, software keyboard/safe areas and field p75 remain release work.

## Remaining gates and next sequence

1. Keep the free local workspace available for owner testing and real traveler journey review. Validate default radius (currently 25 km to expose the tiny synthetic corpus), mobile panel placement and label/cartographic readability. The earlier proposed 5 km default is not yet user-validated.
2. Owner obtains/verifies issued Vegvesen, NOBIL static and DATEX access; Enova real-time remains pending. Review actual terms, authentication, quotas, cache rights, freshness, language and coverage. Do not place credentials in client code or this report. Municipality/Visit Norway redistribution remains separate and ungranted.
3. P2-D: independently validate ordered vias, profiles, ferry/date semantics and Fv17 road geometry. Add one bounded server adapter only after provider acceptance and shared quota/cost/failure controls. Then implement versioned route states and alternatives; no request per visible POI.
4. P2-E: selected-candidate network detour distance; keep across-fjord and disconnected cases unknown until verified. Elapsed detour time requires ferry/wait/date validation.
5. P2-F: independently validate dated ferry/traffic/weather assistance and stale/expired behavior. Existing Entur ferry guide remains separate and working.
6. Revalidate Kartverket replacement WMTS **on/after 7 January 2027**, including capabilities, styles/layers, matrices, zoom, attribution and failure behavior. Current service maintenance is scheduled through **13 April 2027** per [Kartverket cache notice](https://cache.kartverket.no/), checked during discovery on 2026-12-30. The future endpoint is still disabled. Do not claim the transition is already available.
7. Obtain licensed pilot POIs (the existing 30-record production quality gate remains), real device/assistive-technology coverage, matched performance budgets, reviewed CSP/Permissions-Policy and exact-revision release approval before public activation.

The full audit still reports `minimatch@11.0.19` under `@typescript-eslint/typescript-estree`, [GHSA-p9q2-3w37-w9wr](https://github.com/advisories/GHSA-p9q2-3w37-w9wr): crafted-pattern compile-time CPU exhaustion, affected `<11.0.25`. A compatible patched transitive version was identified in the earlier evaluation. No override, broad upgrade or audit fix was run; this remains a scoped development/CI maintenance follow-up, not proof of production exploitability or immunity.

Incremental paid infrastructure cost in this phase: **zero**. Free basemap network requests still consume provider resources and have no promised SLA. No production unit-cost claim is possible before provider grants, expected traffic and enforced shared budgets exist. No payments, subscriptions, infrastructure changes, migrations, Git push or deployment occurred. Prior completed work and untracked files are preserved.
