# Phase 2.1: owner feedback and workspace refinement

Verified **2026-12-30**, branch `feature/travel-planner`, unchanged base HEAD `9c29b31c5f63c6ddb8542460d8b1a3c50366e2c4`. The owner accepted Phase 2 as a functional local milestone after manually creating a multi-stop itinerary. This report records the separately authorized local UX refinement, subject to [SEO-STANDARD.md](./SEO-STANDARD.md), the [roadmap](./travel-planner-roadmap.md) and [Phase 2 plan](./travel-planner-phase2-plan.md). No public release or production engine replacement occurred.

## Revised engine decision and previews

**Kartverket/Leaflet is now the preferred default development map.** The owner's direct qualitative assessment favors its Norwegian geography, topographic/terrain detail and supplied colours. This supersedes the earlier vector-first default; it is not a claim that one renderer won every technical benchmark. Both implementations remain supported:

- Default / Kartverket: <http://localhost:3105/map> or <http://localhost:3105/map#planner-engine=leaflet>
- MapLibre / OpenFreeMap: <http://localhost:3105/map#planner-engine=maplibre>

The existing loopback development process remains on port 3105 with `TRAVEL_PLANNER_DEV_ENABLED=true` in its process. No environment file changed. Explicit fragments still choose an engine; an existing MapLibre fragment intentionally retains that choice. Open **Map options** to change renderer, raster basemap, radius or optional GPS. These controls do not enable a preview in production.

Kartverket is displayed as supplied; there is no recolouring of its tiles, invented terrain or new DEM layer. Its [official notice](https://cache.kartverket.no/), rechecked 2026-12-30, still schedules replacement WMTS for **7 January 2027**, with existing maintenance through **13 April 2027**. The future endpoint remains disabled pending capabilities/layer/matrix/zoom/attribution/cache verification. Keep that migration gate despite the new preference.

## Implemented interaction changes

| Area | Local behavior |
| --- | --- |
| Viewport workspace | Embedded workspace fits the viewport minus its margin; map and sidebar fill the remaining space beneath fixed controls. Fullscreen uses the entire viewport. Original cinematic page introduction and editorial/SEO content stay outside the working surface. |
| One scrolling panel | Only `planner-panel-content` scrolls independently. Places, itinerary, local search matches, categories, options and source/provider notes share it. No result-list or search-result scrollbar inside it. Panel tabs, search and category actions remain fixed. |
| Gesture containment | Wheel zoom is enabled in Leaflet; MapLibre no longer requires cooperative two-finger page-scroll behavior inside the contained workspace. Map touch gestures stay on the map. Sidebar overscroll is contained and wheel boundaries do not chain into page scrolling. Outside the workspace normal page scrolling remains available. |
| Compact itinerary | Desktop rows measured about **92 px**, down from **183 px**. Number, role/status and place name have one clear hierarchy; locate/up/down/edit/remove use labelled icons and native tooltips. The edit disclosure contains Rename/Change place and closes before an action. Desktop row actions are 32 px; mobile actions remain 44 px. Undo, reverse, replacement, explicit repeat visits and the eight-stop bound remain. |
| Predictable selection | Selecting list or itinerary rows updates the common place/marker identity without implicitly moving the camera. Itinerary selection keeps the editor visible. **Show on map**, search's explicit locate action, Fit itinerary and Show current position are intentional camera actions. Filtering retains the selected record with an outside-results explanation. |
| Camera and resize | Renderer changes restore shared Web Mercator centre and normalized zoom rather than jumping to an old focus/fit request. Both maps respond to panel, fullscreen and orientation resizing; MapLibre now observes container size too. Camera restoration has a pure-module regression test. |
| Collapsible panel | Desktop collapse returns the rail's width to the map. Mobile starts with a collapsed bottom panel; tabs/expand open a single scrollable sheet below the map. It is collapsible, **not draggable**. Map and attribution remain above the panel rather than underneath it. |
| Small/enlarged layouts | Short or text-enlarged workspaces move journey navigation into the same panel, keeping search/category actions fixed and the map visible. No hidden replacement workflow or additional scrollbar. |
| Fullscreen and exit | Native Fullscreen API when available; full-viewport CSS fallback otherwise. Enter/exit controls, Escape, keyboard focus containment, background inert state and original body/HTML scrolling are managed and restored. Back to page returns focus to the page entry and stops optional GPS; draft state remains in the mounted workspace. Normal embedded Tab navigation can leave the workspace. |

`useWorkspaceMode` owns fullscreen/focus/scroll cleanup. Existing state, draft reducer, fixtures, provider contracts and source disclosures are reused. No state framework, dependency, API route, cloud resource, persistence or payment implementation was introduced. The legacy diagnostic toggle still unmounts the preview as before; it is not itinerary storage. Reloads likewise clear the memory-only draft.

Real road routing, alternatives, network detours, ferry/traffic/weather feeds, prices and real-time charging remain unavailable. The dashed opt-in corridor remains a clearly labelled **schematic geometric preview**, never a drivable Fv17 route. The four approximate editorial references and 11 invented POIs have not become verified/live data.

## Verification results

| Check | Result |
| --- | --- |
| ESLint / standalone TypeScript / build | Passed. Build deliberately uses the development flag true; original production `/map` remains static. |
| Node tests | **19/19 passed**, including new projected-camera-centre coverage and existing draft/undo/repeat, quota/cache/abort, fixture provenance, production flag and SEO contracts. |
| SEO / AEO | Passed, zero errors. Existing three redirect-stub warnings and two intentional public-directory llms warnings remain. No SEO/AEO rebuild or canonical/sitemap/robots change in this phase. |
| Local production routes | **155 checks, zero errors**; same 14 existing optional Open Graph completeness warnings. Map-query variants cannot enable the preview. |
| Production browser / headers | HTTP 200, original H1, canonical `https://tripsnorway.com/map`, zero planner workspaces with flag true and engine fragment. Frame DENY, nosniff and non-public-host noindex remain. CSP and Permissions-Policy are still absent, matching the documented baseline; reviewed policies remain a public-release gate. |
| Fullscreen | Ten smoke assertions passed for native entry, viewport bounds, background inert state, Tab focus, Escape, focus restoration, selection without movement and engine/draft retention. Final desktop/mobile screenshot runs also entered and exited fullscreen through its buttons. |
| Desktop interaction | Seventeen checks passed: sidebar scrolling and boundary containment, both engines' wheel zoom, unchanged page position during map gestures, rename/reorder/remove/undo, removal focus, collapse, one scrolling panel, fullscreen Back to page focus and restored outside-page scrolling. |
| Search / keyboard / synchronization | Seven checks passed: origin/two vias/destination through local search, Space reorder, Enter undo, portal match click replacing a stable stop, editor selection without panning, matching place details and outside-filter selection retention. |
| Map keyboard | Both engines passed focused arrow-key panning and Enter-operated zoom controls without moving the page. |
| Mobile touch | **13 checks per engine**, two engines: browser-dispatched one-finger pan, two-finger pinch, no page movement, touch scenic import, bottom-panel scrolling, visible map, portrait/landscape changes, draft retention, collapse and zero page exceptions. |
| Responsive / fallback | Seventeen checks passed for CSS fullscreen fallback/cleanup, single panel and viewport fit at 320×568, 375×667, 390×844, 768×1024 and 1440×1000, plus 200% root text enlargement and keyboard search. Enlarged-text workspace width/scroll width both 686 px and map height 124 px in the tested 720×700 viewport. |
| Privacy / provider failure | Seven checks passed using synthetic fixes only: no automatic GPS request, explicit start, Back to page clears watch/fix, unchanged storage/URL, no-WebGL usable list, manual raster recovery and raster tile-outage list fallback. Existing adapter quotas/cancellation stay intact. |
| Dependency audit | Production **0 advisories**. Full graph still has **1 moderate development-only minimatch advisory**, unchanged from Phase 2. No upgrade, override or audit fix was performed. |

All browser tests used Chromium on Windows. Mobile tests used touch-enabled contexts and CDP touch sequences, **not physical phones**. They do not certify Safari/iOS, Android GPU behavior, actual software-keyboard/safe-area behavior or screen-reader compatibility. Keyboard/focus, semantic names/states, reduced-motion contexts and representative palette contrast were reviewed; this is not a complete WCAG certification. Repeated palette checks: paper text **10.48:1**, paper body **6.64:1**, dark-surface body **14.89:1**, minimum light category glyph/background **5.05:1**. Native Fullscreen API support varies; the independently tested fallback is intentional ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Fullscreen_API), checked 2026-12-30).

Browser testing found and corrected two interaction defects: edit menu overlapping Save, and competing native fullscreen exit callbacks restoring the wrong focus target for Back to page. Enlarged text initially squeezed the map to zero height; adaptive navigation and bounded panel sizing corrected it. Earlier script failures also included treating native summary as a button and attempting to test page scrolling with the pointer still over the map. Final corrected assertions passed; no production/security/quota gate was loosened.

## Screenshots and measured layout/performance

| Engine | Desktop | Mobile | Fullscreen desktop / mobile |
| --- | --- | --- | --- |
| Kartverket / Leaflet | [Desktop](../output/playwright/travel-planner-phase21-20261230/leaflet-desktop-final.png) | [Mobile](../output/playwright/travel-planner-phase21-20261230/leaflet-mobile-final.png) | [Desktop full](../output/playwright/travel-planner-phase21-20261230/leaflet-desktop-fullscreen.png) / [Mobile full](../output/playwright/travel-planner-phase21-20261230/leaflet-mobile-fullscreen.png) |
| OpenFreeMap / MapLibre | [Desktop](../output/playwright/travel-planner-phase21-20261230/maplibre-desktop-final.png) | [Mobile](../output/playwright/travel-planner-phase21-20261230/maplibre-mobile-final.png) | [Desktop full](../output/playwright/travel-planner-phase21-20261230/maplibre-desktop-fullscreen.png) / [Mobile full](../output/playwright/travel-planner-phase21-20261230/maplibre-mobile-fullscreen.png) |

Also captured: [collapsed mobile](../output/playwright/travel-planner-phase21-20261230/leaflet-mobile-collapsed.png), [landscape](../output/playwright/travel-planner-phase21-20261230/leaflet-mobile-landscape.png) and the [before desktop baseline](../output/playwright/travel-planner-phase21-20261230/before-desktop.png). Map attribution is retained; source geography and original synthetic/editorial labels are visible.

Before/after at 1440×1000: workspace **1384.77 → 984 px**, itinerary rows **183.06 → 91.52 px** (about 50% less height). Current expanded mobile rows are **107.52 px**, retaining 44 px touch actions. One independent panel was found in every expanded layout tested. Expanded map height was approximately 666 px desktop / 297 px at 390×844; mobile collapse provides substantially more map area. At 320×568 the expanded map remained about 152 px high.

| Engine / viewport | Navigation to ready | Reorder + undo round trip |
| --- | ---: | ---: |
| Leaflet 1440×1000 | 1,763 ms | 166 ms |
| MapLibre 1440×1000 | 3,548 ms | 231 ms |
| Leaflet 390×844 | 757 ms | 110 ms |
| MapLibre 390×844 | 1,228 ms | 131 ms |

[Measurements](../output/playwright/travel-planner-phase21-20261230/measurements.json) and [scripts/evidence](../output/playwright/travel-planner-phase21-20261230/) are local. These are single development observations with fresh browser contexts, no CPU/network throttling and reduced motion. Renderer-ready signals differ; timings include automation and uncontrolled provider/CDN/cache/compile effects. They are **not INP, field CWV or matched median regression evidence**. The isolated 231 ms automated round trip is not a measured INP failure. Historical matched engine trials remain in the evaluation; real device/GPU/assistive-technology and field p75 evidence is still required before public rollout.

## Remaining work and boundaries

Obtain owner feedback on compact row tools, mobile panel height and fullscreen exit. Retest with actual iOS/Android, software keyboards, assistive technology and matched performance trials. Revalidate Kartverket's new WMTS after launch. Provider access/licensing, 30 hand-checked licensed pilot POIs, distributed quotas/cost limits, live road/ferry correctness and CSP/Permissions-Policy remain unchanged release gates.

[Google Search Essentials](https://developers.google.com/search/docs/essentials), rechecked 2026-12-30, continues to support the existing people-first/crawlable foundation. This local UX phase adds no indexed location/filter routes, metadata stack or ranking claim. Keep [SEO-STANDARD.md](./SEO-STANDARD.md) permanent in every later milestone.

All work stays uncommitted in the existing branch. Prior changes and untracked files are preserved. Only task-owned test server processes are stopped; the requested development preview stays available. No paid service, infrastructure/DNS change, credential/environment change, database migration, Git push or deployment occurred.

## Phase 3A continuation

The owner-authorized [Phase 3A implementation](travel-planner-phase3a.md) preserves the Phase 2.1 workspace and Leaflet/Kartverket default, with MapLibre selectable. The local previews now default to official nationwide place-name search and a licensed, dated Helgeland POI snapshot; synthetic fixtures remain a separately labelled test option. Both engines, compact layouts, fullscreen and touch emulation were rechecked. The new source pipeline does not alter the production map-engine decision, source basemap styling or pending WMTS migration. See the phase report for current screenshots, measured local filtering and remaining physical-device/provider gates.
