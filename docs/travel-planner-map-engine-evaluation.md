# Phase 2 preparation: map engine evaluation

Verified **2026-12-30**, branch `feature/travel-planner`, base HEAD `9c29b31c5f63c6ddb8542460d8b1a3c50366e2c4`. Phase 1 is **accepted by the owner as a local development milestone**. This is evaluation/preparation only; Phase 2 implementation was unapproved at this historical evaluation point; the owner subsequently approved the [local Phase 2 implementation](./travel-planner-phase2.md). A production engine replacement remains unapproved.

**Historical Phase 2 direction:** MapLibre was selected as primary development engine, with Kartverket/Leaflet retained. The [competitive UX research](./travel-planner-competitive-ux.md) and [current Phase 2 plan](./travel-planner-phase2-plan.md) now guide bounded local sequencing. Phase 2 originally defaulted to MapLibre; both explicit comparison fragments remain available. The original measurements/recommendation below are historical evaluation evidence, not a production approval.

## Revised owner decision: Phase 2.1

After direct owner testing and successful multi-stop drafting, **Kartverket/Leaflet is now the preferred default development engine**. Its supplied Norwegian topography, terrain detail and colours better meet the owner’s current needs. MapLibre/OpenFreeMap remains a supported selectable alternative for vector styling and future evaluation. This qualitative owner decision supersedes the earlier local vector-first recommendation; it does not change or invalidate the historical lab observations below. No production renderer replacement is approved or implemented.

The [Phase 2.1 report](./travel-planner-phase21.md) records viewport/scrolling, compact editor, mobile touch, fullscreen and state-preservation refinements. Default `/map` in enabled local development now opens Leaflet/Kartverket; explicit fragments still choose either engine. Preserve current attribution and revalidate the January 2027 WMTS transition before public release.

## Working previews

The development server is left running, bound to loopback at port **3105**, with `TRAVEL_PLANNER_DEV_ENABLED=true` in its process only:

- **Leaflet + Kartverket:** <http://localhost:3105/map#planner-engine=leaflet>
- **MapLibre GL JS + OpenFreeMap:** <http://localhost:3105/map#planner-engine=maplibre>

Both exact URLs were opened and their selected renderer verified in the browser. Equivalent `http://127.0.0.1:3105/` links also work. The URLs work while this local process is running; they are not hosted previews. To restart in PowerShell, set the process variable and run `npm.cmd run dev -- --hostname 127.0.0.1 --port 3105`. No environment file was changed. The engine selector switches between them without resetting the draft or prompting for GPS.

The fragments select an engine only inside the already-enabled development workspace. They do not enable the workspace or create HTTP routes, indexable filter pages or sitemap entries. Production `/map`, including its metadata/canonical and existing MapExplorer, is unchanged. The local production build was tested with the flag true and the MapLibre fragment: it still showed the original map with zero preview controls.

The permanent [SEO-STANDARD.md](./SEO-STANDARD.md) remains referenced by **AGENTS.md**, roadmap section 7, every TP milestone and the current Phase 1 gate. This report inherits that standard. No SEO rebuild, robot/canonical policy change, infrastructure work, dependency upgrade, migration, push or deployment was performed.

## Historical recommendation — superseded for the development default

**Recommend MapLibre + OpenFreeMap as the candidate primary engine for an approved Phase 2 prototype**, because independent vector styling, worker-based clustering and GPU layers suit the intended category-rich planner. This is a recommendation, not an applied production decision. Its current preview is not yet a finished cartographic design: roads, place labels and geographical hierarchy need stronger differentiation, and terrain/trail coverage needs a verified source/style strategy.

**Retain Leaflet + Kartverket as the topographic mode and independent fallback.** It currently wins on immediate terrain readability in this area and avoids a WebGL requirement. Keep production's existing Leaflet experience until the owner approves an engine and release scope. If immediate national topographic detail is the owner's deciding priority, continuing with Leaflet/Kartverket is the lower-change choice.

Proposed fallback after approval: test GPU capability and catch initialization/context failures; offer or apply a single state-preserving switch to Leaflet/Kartverket without another location prompt. Retain stops, selection and equivalent ground view; never copy precise position into a URL or shared cache. A vector-provider outage should offer the independent raster source. If both fail, retain accessible results/editorial navigation with explicit unavailable/stale status. **Current behavior is a clear error plus manual renderer selection**, not automatic recovery. That manual no-WebGL/list/Leaflet recovery was re-tested successfully.

## Matched evaluation method

- Leaflet **1.9.4** and MapLibre GL JS **6.23.1**, using the existing Helgeland/Fv17-area synthetic dataset. Initial requested centre: **12.85° E, 66.05° N**. No computed Fv17 route is implied by the test area.
- Shared cartographic zooms **8, 10 and 12**, interpreted as 256 px Web Mercator zoom. MapLibre's 512 px world uses native zoom **7, 9 and 11** for equivalent ground coverage. The earlier equal-number comparison used unequal scales; a small development-renderer correction now normalizes reported zoom, initial view, maximum zoom, focus and cluster cutoff.
- Initial desktop extent is about **5.17456° longitude × 1.4496° latitude**, versus **1.91162° × 0.9277°** on the narrower mobile map. Both engines return the same sample names: **11 desktop**, **9 mobile**. A maximum boundary offset of approximately **0.00149° longitude / 0.00077° latitude** remains from Leaflet pixel rounding; extents/scales match, but the images are not pixel-identical georeferencing benchmarks.
- Chromium **159.0.8154.113**, Windows desktop. Desktop viewport **1440×1000**, mobile-sized viewport **390×844**, DPR **1**, touch emulation for mobile trials, reduced motion enabled. No CPU/network throttling and no real phone. Next development compilation was warmed for both engines outside timed runs.
- **Three trials per engine per viewport: 12 total**, each in a fresh browser context with empty browser caches. Provider/CDN and operating-system caches were uncontrolled. Only normal bounded map-view requests were made; no tile archive, extraction or external API load test was performed.
- Ready time includes navigation, hydration, fixture debounce and the renderer's ready message: Leaflet reports a tile arrival; MapLibre reports its load event. These signals are not equivalent full-render completion. The additional settled measure waits for browser network idle (500 ms); neither is LCP/INP or field CWV. Screenshots were recaptured with an additional one-second pause for vector label fades.
- CDP records completed encoded transfer bytes for **Kartverket/OpenFreeMap requests only**, not total application transfer, billing or future tile usage. Heap numbers below cover the page's main JS thread, excluding workers, GPU and total process memory. Pan samples use a one-second rAF window with a 70×20 px **mouse-driven drag** in both viewport sizes; they do not validate real touch/pinch or mobile GPU performance.

## Measured local results

Medians across three trials unless a range or maximum is specified:

| Viewport / engine | Ready ms (min–max) | Network-settled ms | Map requests | Encoded map transfer | Main-thread JS heap | Pan p95 frame gap |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop Leaflet/Kartverket | **1,208** (881–1,316) | 1,370 | 16 | 373,216 B | 18.15 MiB | 16.8 ms |
| Desktop MapLibre/OpenFreeMap | **1,212** (1,145–1,227) | 1,415 | 6 | 153,701 B | 16.16 MiB | 16.9 ms |
| Mobile-sized Leaflet/Kartverket | **1,171** (893–1,200) | 1,277 | 4 | 132,638 B | 17.30 MiB | 17.0 ms |
| Mobile-sized MapLibre/OpenFreeMap | **1,170** (1,142–1,171) | 1,294 | 6 | 153,707 B | 14.95 MiB | 16.8 ms |

All twelve trials had **zero failed map requests, zero uncaught page errors, no horizontal overflow and zero requests to the other renderer's basemap provider**. All had one observed main-thread long task in the measured initialization interval, ranging **64–96 ms**, attributable to the whole development page rather than isolated engine work. One Leaflet mobile-sized pan recorded an **83.3 ms maximum frame gap**; other trial maxima were approximately 16.8–17.3 ms. That isolated outlier is not evidence of a general engine defect. A rAF interval is not INP or actual GPU-rendered FPS.

Interpretation: readiness is effectively tied at this small sample size. Vector tiles used less transfer for the desktop overview, while the narrower raster view used slightly less. The lower observed MapLibre main-thread heap must **not** be interpreted as lower total memory because its workers/GPU are excluded. There is no production, field-p75, Safari/iOS, low-end Android, battery or large-POI performance certification.

Raw trials: [measurements.json](../output/playwright/map-engine-evaluation-20261230/measurements.json). Reproducible bounded browser scripts and production route results are alongside it.

## Screenshots

These show real basemap geography and **invented sample POIs**, never live facilities. Map attribution remains visible. Desktop/mobile workspaces use the same category set and ground scale. Detail captures use common zoom 12.

| Engine | Desktop workspace | Mobile workspace | Topographic/detail comparison |
| --- | --- | --- | --- |
| Leaflet/Kartverket | [Desktop, z8](../output/playwright/map-engine-evaluation-20261230/leaflet-desktop-workspace-z8.png) | [Mobile, z8](../output/playwright/map-engine-evaluation-20261230/leaflet-mobile-workspace-z8.png) | [Detail, z12](../output/playwright/map-engine-evaluation-20261230/leaflet-desktop-map-z12.png) |
| MapLibre/OpenFreeMap | [Desktop, z8](../output/playwright/map-engine-evaluation-20261230/maplibre-desktop-workspace-z8.png) | [Mobile, z8](../output/playwright/map-engine-evaluation-20261230/maplibre-mobile-workspace-z8.png) | [Detail, z12](../output/playwright/map-engine-evaluation-20261230/maplibre-desktop-map-z12.png) |

Map-only z8 and desktop z10 captures are also provided in that directory. No protected imagery was repackaged as an offline dataset. The existing local fundraising invitation interrupted one recapture attempt; it was dismissed through its normal close button before completing the captures. Global consent/newsletter/fundraiser surfaces remain unchanged and need a planning-flow review before a public planner release.

## Technical comparison

“Observed” describes this preview; capabilities are provider/engine documented and do not imply implemented product features.

| Criterion | Leaflet + Kartverket | MapLibre GL JS + OpenFreeMap |
| --- | --- | --- |
| Colours and visual quality | Observed: readable, bright official topography, strong relief at z12. Cyan water and conventional road/land colours are less tailored to the site's muted Nordic palette. | Observed: original warm land/blue-green water palette fits the frame. Current styling is too quiet in places; road hierarchy and some labels need refinement. No final design approval implied. |
| Custom styling | Raster pixels/labels are baked in. Overlay styling is flexible, but restyling individual roads/terrain is not. Display Kartverket imagery as supplied. | Independent fill/line/symbol paint, zoom expressions, label priority and category icons. Better fit for a distinct Trips Norway cartographic language. |
| Terrain and 3D | Observed contours, relief, place names and waterways clearly distinguish terrain at z12. Leaflet core is 2D; 3D needs another renderer/plugin. | Current preview has **no DEM, contour or hillshade layer**. Engine supports raster-DEM terrain and 3D layers, but a licensed DEM, coverage, attribution and mobile budget must be validated separately. Buildings/3D capability is not mountain terrain coverage. |
| Zoom detail | Official cartography changes by scale; z12 reveals relief and smaller geographical names. Raster can blur during intermediate zooms. | Vector roads/labels stay sharp and adapt to zoom; a style can hide available data. A label/trail absence here is not proof the real feature does not exist. |
| Hiking/geographical features | Observed minor paths, contours, wetlands, lakes and named terrain in the detail view. No route/access/season/safety completeness was independently checked. | Observed roads, settlements, coastline, waterways and land cover. This preview does not establish complete trails, contours or access attributes. Add a licensed validated trail source/style when approved. Neither basemap is a hiking safety service. |
| Clustering | Working 54 px screen-grid grouping; expands on selection. Sufficient for these 11 fixtures; not a mature high-volume spatial clustering system. | Working native worker-based GeoJSON clustering and expansion. Different algorithm/radius can produce different groups; matching categories/data does not require identical clusters. |
| Large POI sets | DOM-marker/layer recreation will need a measured cap, canvas/plugin or vector-tile approach. Do not send a national dataset to the browser. | GPU symbol/circle layers and clustering are a stronger architectural fit. Still requires viewport queries, simplified features and payload caps. **No 1k/10k stress test was performed**; the current fixture adapter caps results at 100 and contains only 11 records. |
| Routes | Existing production/legacy map draws approximate curated polylines. Leaflet can render validated GeoJSON/polyline routes. | Engine supports styled line layers, selection and directional styling. The new preview has no calculated route overlay. Neither engine supplies routing, scenic alternatives, tolls or ferry logic. |
| GPS and follow | Current hook displays latest position plus a capped accuracy circle; explicit start/stop. No follow mode or persisted history. | Same hook displays latest-position dot; no accuracy circle or follow mode yet. Both synthetic GPS start/stop tests passed with one watch/clear and no viewport recenter. |
| Pan/zoom | Responsive in this small test; keyboard pan and DOM controls. Scroll-wheel zoom is deliberately off to reduce page/map conflict. | Responsive in this test; cooperative gestures and continuous vector zoom. Different wheel/touch policies mean gesture behavior needs an explicit product decision. No excessive fly-to animation is needed. |
| Desktop/mobile performance | Measured overview is comparable; fewer raster requests in the narrow view. No GPU requirement for the raster map. | Measured readiness comparable; smaller desktop map transfer. Worker/GPU costs and real mobile pressure remain unknown. See methodology limitations. |
| Accessibility | DOM markers have keyboard/name support; controls and shared result list remain important. Map alone is not equivalent to semantic travel content. | Canvas POIs are not individual focusable semantic controls in this prototype; the shared named list is essential. Both have source notes, skip-to-results, filter states and reorder buttons. Screen-reader/complete contrast/touch tests remain open. |
| Compatibility/fallback | Broader raster/DOM path; does not require WebGL. Actual Safari/Firefox/Android testing still needed. | Requires a usable WebGL/GPU path. Unavailable-context test passes with retained list and manual Leaflet recovery. No automatic fallback implemented. Test context loss, recovery and older/low-memory devices before approval. |
| Licensing/attribution | Leaflet BSD-2-Clause. Kartverket free products: CC BY 4.0 and visible linked © Kartverket. High-zoom Geovekst display is permitted as supplied; copying/reuse may require separate permission. | MapLibre BSD-3-Clause. Visible OpenFreeMap/OpenMapTiles/OSM attribution retained. OSM database ODbL and Liberty design/asset notices are separate obligations; derived datasets are not automatically unrestricted. |
| Restrictions and cost | Current public WMTS needs no key in this preview. Free display does not prove unlimited capacity, an SLA, offline rights or guaranteed future pricing. No bulk tile cache was created. | Public instance advertises free ordinary map views/requests without registration or a key; as-is availability, terms and third-party rights still apply. Do not interpret that as permission to scrape/redistribute all service data. |
| Maintenance/scalability | Existing project knowledge and simpler renderer; WMTS migration is near-term work. Large live overlays and advanced cartography add separate engineering. | More worker/WebGL/style/asset lifecycle complexity but a more flexible long-term map. Pin/review dependency/style changes, preserve licence notices, test provider outages and maintain a genuinely independent fallback. |

## Provider transition, rights and expected operating costs

Kartverket's [official cache notice](https://cache.kartverket.no/), rechecked 2026-12-30, schedules the new WMTS for **7 January 2027**, with current topographic maintenance through **13 April 2027**. Keep the replacement URL unset until actual capabilities are published and verified: endpoint, Standard/Standard grayscale and other layer names, matrix sets, bounds, tile sizes, zoom coverage, attribution, CORS and cache behavior. Do not assume the announcement is already an operational endpoint contract. No automatic date-triggered migration was added.

[Kartverket terms](https://www.kartverket.no/api-og-data/vilkar-for-bruk) permit free commercial/noncommercial products with attribution, while identifying additional rights around Geovekst at zoom 12–20 and externally sourced data. Basemap display is not a POI/trail redistribution licence.

[OpenFreeMap](https://openfreemap.org/) advertises no ordinary public-instance map-view/request fee or key. Its [terms](https://openfreemap.org/tos/) are as-is; offline downloads have separate per-download size/concurrency/identification limits. No offline feature was implemented or tested, and those terms do not authorize arbitrary bulk extraction. Maintain [Liberty's design/asset credits](https://github.com/hyperknot/openfreemap-styles/blob/main/styles/liberty/LICENSE.md) and OSM attribution.

**Current incremental paid-service cost: zero.** No new account/resource or plan activation is needed for these local previews. Production Vercel usage, application bandwidth, upstream routing/weather/charging quotas and support/monitoring costs are not established by this test. Direct third-party map delivery avoids routing tile traffic through a new Vercel proxy, but still exposes IP/viewed tile areas to the map provider. Keep licence-compliant browser caching and bounded requests; do not create an unrestricted paid or public proxy. Any future self-hosted tiles, R2, PostGIS, offline packs or paid provider requires separate rights, measured need, budget and owner approval.

## Remaining Phase 1 limitations and advisory review

The [Phase 1 report](./travel-planner-phase1.md) was reviewed. Remaining limitations are material: live routing/NOBIL/DATEX access not verified; only invented POIs; no route calculation/corridor/detour logic, route progress/follow, persistent saving/sharing, live charger state, safety coverage or complete costs. No route API was exercised. Independent per-provider instances currently fail closed. Client cache and 12 uncached queries/minute are not a shared upstream quota ledger. Real mobile, assistive technology and field-performance evidence remain incomplete. Category-specific **map** icons, a finished vector trail/terrain style and scale benchmarks remain unimplemented. The current meaningful result list is retained.

The preview server is loopback-only, not a public staging deployment. The inspected development response did not include X-Robots-Tag; do not expose it through a tunnel or external host as an index-protected staging environment. The local **production** build's non-public-host noindex checks pass. A real external preview must independently verify crawler/access controls. Existing production security headers remain unchanged; the previously recorded CSP/Permissions-Policy review is still a pre-launch gate.

Fresh audits on 2026-12-30: full audit reports **one moderate development-only finding**, production audit **zero**. Installed `minimatch@11.0.19` is under `@typescript-eslint/typescript-estree@8.76.0`, reached through eslint-config-next/typescript-eslint, not the new planner runtime. [GHSA-p9q2-3w37-w9wr](https://github.com/advisories/GHSA-p9q2-3w37-w9wr) describes compile-time CPU exhaustion with crafted patterns, affected range `>=11.0.0 <11.0.25`. Registry metadata confirms patch **11.0.25**, engine `20 || >=22`; the current parent range `^11.0.1` accepts it. This supports a future scoped transitive-lockfile repair with clean-install/lint/build verification. **No update, override, force flag or audit fix was run**. Treat development/CI input as a relevant risk; being dev-only is not immunity.

## Proposed Phase 2 sequence — not implemented

This evaluation sequence is superseded for current prioritization by [travel-planner-phase2-plan.md](./travel-planner-phase2-plan.md), which integrates the four user journeys and competitive findings without removing its provider/security/release gates.

1. **Owner decision:** approve primary/fallback direction and bounded prototype scope, performance/device targets and zero-paid-service ceiling. Acceptance of this evaluation does not authorize production replacement.
2. **Cartography and transition:** validate new Kartverket capabilities after 7 January; develop the approved vector road/label/terrain hierarchy, category icons and source credits. Keep raster topography available. Select any DEM/trail/satellite source only after rights/coverage/cost review; terrain/satellite stays outside the critical path if unresolved.
3. **Device/accessibility and scale gates:** actual Safari/iOS, Android, Firefox and low-memory WebGL tests; semantic result/detail/stop flows, contrast, keyboard/touch and reduced motion; approved 1k/10k local synthetic stress harness and agreed payload/memory/interaction budgets. No national live download to obtain a benchmark. Add state-preserving fallback only after scope approval.
4. **Scoped advisory maintenance:** if authorized, repair the affected compatible dev transitive dependency only, verify lockfile provenance/clean install and existing checks; no unrelated upgrades.
5. **Licensed regional data and provider access:** validate grants/terms and at least 30 hand-checked Helgeland POIs. Municipal/Visit Norway rights remain separate; no assumed redistribution. Add source/licence/update/fetch/expiry/status metadata before truthful public discovery.
6. **First bounded Vercel adapter:** document allowed callers, private credentials, validation, timeout/abort, shared quotas, abuse limits, cache/freshness, circuit behavior and hard cost ceiling before enabling upstream calls. Reuse existing infrastructure; no Cloudflare/Supabase provisioning.
7. **Routing correctness:** ordered origin/destination/waypoints and verified ferry-aware geometry before scenic alternatives/corridors. Validate Fv17/island/date/direction cases; label estimates and unknowns. Integrate existing Entur through reviewed date/quay/ferry boundaries.
8. **GPS/follow and release review:** explicit opt-in follow, stop/pan-to-cancel/background handling, no default history or precise-location analytics. Re-run SEO/AEO, canonical/sitemap/query, security, accessibility, cost and performance regressions. Any public release needs exact-revision/target approval; private saving/collaboration remains a later authorized scope.

Every step must satisfy roadmap section 7 and the permanent standard. [Google's current AI optimization guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), checked 2026-12-30, continues to support useful ordinary SEO rather than a new special AI markup stack. Keep `/map` canonical with meaningful server HTML and no indexed arbitrary combinations.

## Changes and verification for this preparation

Small development-only changes: an allowlisted fragment selector in `TravelPlanner.tsx`; `comparison.ts` with shared centre/zoom conversions; renderer normalization; a viewport DOM attribute for bounded comparison evidence; one additional pure-module test. Provider data and synthetic fixtures were not expanded. No new dependency or public route was added.

- Lint, standalone TypeScript, **12/12 unit tests**, production build, SEO and AEO checks passed. Known SEO/AEO warnings remain three redirect-stub and two public-llms warnings.
- Expanded local production route check: **155 checks, zero errors, 14 previously documented OG completeness warnings**. Production `/map` remains static with its original canonical and functionality; the fragment cannot enable the preview.
- Twelve measured trials and desktop/mobile/detail screenshot captures completed. Synthetic GPS start/clear and unchanged camera checks passed in both engines; no actual user position was requested. No-WebGL accessible-list/manual fallback passed.
- `git diff --check` passed. Work remains uncommitted on `feature/travel-planner`. Existing work/untracked files are preserved. Only the temporary production verification server was stopped; the requested development preview on **3105 is left running**.

Additional engine evidence, checked 2026-12-30: [Leaflet 1.9.4 reference](https://leafletjs.com/reference-1.9.4.html), [MapLibre introduction/worker guidance](https://maplibre.org/maplibre-gl-js/docs/), [terrain example](https://maplibre.org/maplibre-gl-js/docs/examples/3d-terrain/), [large-data guidance](https://maplibre.org/maplibre-gl-js/docs/guides/large-data/). Library licence names were also checked in the installed package notices. Documentation describes capabilities; it does not prove regional data completeness or mobile performance.

**Historical evaluation stop point:** comparison delivered and local previews retained. The subsequent owner instruction confirms the development engine and competitive UX integration described at the top; use the current Phase 2 plan for sequencing. A production map-engine replacement remains separately gated.

## Phase 3A continuation

The owner-authorized [Phase 3A implementation](travel-planner-phase3a.md) preserves the Phase 2.1 workspace and Leaflet/Kartverket default, with MapLibre selectable. The local previews now default to official nationwide place-name search and a licensed, dated Helgeland POI snapshot; synthetic fixtures remain a separately labelled test option. Both engines, compact layouts, fullscreen and touch emulation were rechecked. The new source pipeline does not alter the production map-engine decision, source basemap styling or pending WMTS migration. See the phase report for current screenshots, measured local filtering and remaining physical-device/provider gates.
