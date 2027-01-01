# Phase 4D.1 — foreground GPS and nearby discovery

Local implementation for owner review on `feature/travel-planner`, based on published checkpoint `a389293d607f8b9d8ef9b73918aa87abec98eb74`. This milestone was explicitly advanced ahead of credential-dependent providers. It is not the completion of all Phase 4D or a production release.

## Phase 4D.1.1 — mobile UX refinement

Local refinement addresses only the four findings from the [responsive visual QA](../output/playwright/responsive-visual-qa/REPORT.md). Kartverket/Leaflet, MapLibre, the Nordic visual identity, large desktop workspace, route/weather/discovery flows and all provider/location safeguards are retained.

- **VQA-01, workspace collapse:** small-screen GPS actions use a compact toolbar with short visible labels and full accessible names. Permission explanation, accuracy/last-update/heading and privacy text reuse the existing sidebar scroll surface through a portal inside the workspace. Expanding them cannot consume the map's flex space. Search labels remain programmatically associated when visually shortened on short screens. Very short landscape layouts share the utility row; dynamic viewport sizing and existing safe-area padding remain in force. No nested vertical scroller or new map architecture is introduced.
- **VQA-02, first nearby distance:** the nearby summary is shorter, first records take priority over secondary assistance/coverage information, and the mobile split reserves more room for panel content. Coverage/source limits remain available in their disclosure. An explicit Nearby/Enable action brings the results heading into view once; GPS updates do not scroll the panel. The first nearby record and its distance are fully visible at both simulated pilot positions across all seven requested viewport sizes and both engines, with immediate post-Enable visibility also measured at the critical phone and short-landscape sizes.
- **VQA-03, lost GPS feedback:** after an explicit location attempt, status stays available across planning modes even when permission is revoked, unavailable or stopped. Denial clears the watch as before, retains visible status/recovery actions, and provides the existing browser-settings guidance in the panel. This UI state is not persisted and does not change consent, generation guards, hidden-page cleanup or provider behavior.
- **VQA-04, readability and touch:** nearby metadata/distances and mobile control/mode labels are 12 px rather than approximately 10 px. Frequently used controls and privacy/coverage/assistance disclosures provide at least 44 px targets; compact GPS buttons retain full accessible labels, visible short captions and keyboard focus. Colours, contrast and reduced-motion behavior are preserved. Technical map attribution retains its existing provider styling.

At **320×568**, active-GPS map/panel-content heights improve from **93/51 px to 136/137 px**; search with GPS improves from **15/0 px to 113/112 px**. At **844×390**, active GPS improves from **67/71 px to 176/166 px**, and search from **0/4 px to 129/119 px**. Privacy expansion preserves these map dimensions. At **390×844**, panel content increases from **154 to 256 px**, displaying complete nearby rows sooner. Desktop and tablet active-GPS map heights remain unchanged at the reviewed 768, 1366 and 1920 widths.

The original **120 targeted checks** were repeated across both engines and all seven viewports; **126 pass**, including two newly usable landscape pan checks and four Info keyboard-focus checks. Six additional cases at **568×320, 667×375 and 1024×400** pass **54 checks**, including keyboard Info/focus and stable map space. The height-based compact rules also cover short tablet/desktop windows. Primary corrected screenshots were visually inspected; geometry/overflow, first-distance visibility and retained denied status are recorded in [measurements](../output/playwright/travel-planner-phase4d11/measurements.json). Comparable before/after evidence and final regression details are in the [refinement report](../output/playwright/travel-planner-phase4d11/REPORT.md).

This is local Chromium evidence, not physical-device, browser-chrome permission, native keyboard, screen-reader, Safari/Firefox or production certification. Actual long records may require scrolling. Owner acceptance and the separate TRIPS-S1 release audit remain open; all Phase 4D is not complete. No new dependency, paid service, provider activation, infrastructure change, staging, commit, push or deployment is included.

## Reuse and scope

The existing `usePlannerLocation`, `PlannerWorkspace`, `PlannerMap`, both map renderers, `PlannerPanels`, geographic loader, distance functions, category filters, source contracts and On the road mode are extended. There is no replacement application, map architecture, production route, API, provider, dataset or dependency. Kartverket/Leaflet stays the default and MapLibre remains selectable. Existing local security documentation changes are preserved.

The permission explanation is shown when a location-dependent feature is selected, before any browser permission request:

> Enable location access to see your position and discover interesting places and useful services nearby.

**Enable location** starts the browser flow; **Continue without location** clears the request and leaves manual planning available. A browser-denied or dismissed request shows recovery guidance: change this site's location permission in browser settings, then explicitly enable again. Nothing prompts or starts a watch on page load. Permission observation through the Permissions API does not request permission or restart GPS.

## Foreground lifecycle

- Exactly one watch per hook. Generation guards reject late callbacks after stop, failure, permission change, hidden page or unmount. Re-enabling first clears the previous watch. Permission revocation (including a transition back to prompt) stops an active watch.
- Current coordinates, accuracy and successful-fix timestamp stay in memory. The latest successful update and accuracy are visible. Heading is optional, accepted only for finite movement speed of at least 1 m/s, accuracy at most 50 m and a finite 0–360 degree heading; no heading/turn guidance is invented when stationary or unavailable.
- Invalid, excessively future or older-than-45-second incoming fixes are rejected. A retained fix becomes stale after 45 seconds; stale results and follow movement pause. Low accuracy above 100 m is labelled and disables following while distances remain visibly approximate.
- UI fix publication is bounded to approximately once per second; a five-second foreground freshness clock can publish the latest throttled fix and expire stale state. This clock makes no network requests and is cleaned up. No new provider or background polling is added.
- **Stop location** clears coordinates and the active watch. A hidden page clears location-dependent results/camera eligibility and requires explicit re-enabling on return. The browser/device may suspend the page; no background tracking or guaranteed update cadence is promised. Core route stops and undo history are independent of GPS.

## Show and follow

**Show my location** explicitly centres the map. **Follow me** opts into camera updates at the user's zoom; **Stop following** leaves GPS/discovery active while stopping camera movement. Both engines use a jump/pan without animation or rotation. Updates are at most once per two seconds and require at least 10 m movement, with fresh, sufficiently accurate fixes. This is a camera admission rule, not a claim of navigation accuracy.

Manual dragging/zooming pauses following. Choosing a place, fitting the route or a provider part, fitting a pilot region, importing a journey or changing workspace mode also pauses it, so automatic movement does not fight a traveller's selection. Follow can be explicitly resumed. Map-engine changes retain current workspace/route state. Leaflet and MapLibre both display a position marker and bounded accuracy area; the visual radius caps at 10 km while the text retains actual reported accuracy.

## Nearby discovery and coverage

On the road reuses the existing workspace rather than adding a page. Fixed location controls stay outside the single scrolling result panel; longer privacy, coverage and travel-information text is in disclosures. This compact mode hides the global search row and old route-action status; choosing a route search action restores Plan a trip and focuses the search field. Enabling a route corridor restores Explore. These transitions retain the route and pause following. Existing fullscreen, panel collapse, place details and Add stop to route remain available. The feature works without a planned route. Use controls only when safely stopped; this is travel assistance, not turn-by-turn navigation.

The GPS-centred mode is distinct from map-area and route-corridor discovery. Its radius is separately stored: **1, 5, 15 or 25 km**, default **5 km**. It uses all existing categories, including practical services, food/groceries, charging/fuel, stays/camping, ferries, viewpoints, culture, hiking and other mapped geography.

Category, mapped access restrictions and radius are applied before nearest-distance sorting and the 150-result cap. Zoom thresholds used by map-area exploration do not hide nearby facilities at a fitted national overview. Point features use their reference point; mapped paths use the nearest actual segment, not a potentially distant representative point. Labels explicitly distinguish **straight-line from GPS · reference point** from **straight-line from GPS · nearest mapped segment, not an entrance**. Neither is road distance, legal access or a driving detour.

The existing bounded loader retains its same-origin fixed assets, field/licence/byte/record/geometry validation, in-memory coalescing and failure cooldown. Western Lofoten also loads when the GPS/radius intersects its reviewed region, independently of the displayed viewport. No new data is imported.

- Detailed records cover only parts of Helgeland/Fv17 and western Lofoten. Bounding rectangles describe reviewed dataset scope, not a guarantee of completeness at every point.
- Outside those areas, the interface states **Limited regional coverage**. Sparse national town/park references remain references, not nationwide detailed POIs.
- An empty filtered result states **No matching records in the available data**, with an explicit warning that this does not establish absence of facilities.
- Failed relevant regional assets state **Regional dataset unavailable in part**. Complete load failure states **Dataset unavailable**. Available records and route editing survive a partial failure.
- Existing attribution, source dates, unknown operating status, warning about entrances/access and field-quality disclosures are retained. Imported records are not represented as individually inspected facilities.

## Privacy, weather and operating cost

GPS updates trigger local filtering and optional local map-camera movement only. There is no GPS-driven remote POI search, reverse geocoding, route calculation, MET request, Entur request or coordinate-bearing analytics event. Requests for a newly needed regional file use a fixed same-origin filename, with no GPS coordinates in its URL or body.

No precise location history, persistent draft storage, location query string, database or new telemetry is introduced. Map sources/workers may process the current marker locally. Intentionally centring/following can load basemap tiles for the viewed area, revealing that viewed area and ordinary request metadata to existing tile providers; this is explained before follow/centre use through the location controls/privacy disclosure. No raw GPS coordinate parameter is sent to those providers by this implementation.

Existing server adapters, credential boundaries and production gates are unchanged. MET's five-upstream-request/sec requirement, minimum intervals, cache limits, cooldown, terms gate, production denial and pure future 5 km/expired-cache/visible-app eligibility helper remain intact. **Automatic GPS weather is not wired or enabled.** Pending providers remain unavailable. No paid service or infrastructure is activated.

## Validation evidence

The following checks ran for this local milestone. Earlier phase success counts are not used as current evidence.

- Six new pure Node tests cover invalid/stale/low-accuracy fixes and headings; follow movement/time bounds; access/category/radius-before-cap and distance ranking; nearest mapped segment semantics; Lofoten-radius loading and coverage/failure states; all 2,095 existing records and local performance.
- The complete Node regression run passes **84 tests** at this implementation checkpoint, including the existing routing, weather, geographic, feature-flag and SEO contracts.
- New deterministic Chromium tests pass **128 GPS assertions** across both renderers and desktop/mobile, including a partial dataset failure. They simulate browser permission, fix, error, visibility and revocation events; provider APIs are intercepted. Coverage includes dismissal/denial, stale/low-accuracy/unavailable fixes, moving positions, explicit centre/follow/stop, manual pan, route fitting, category/radius/distance ordering, Helgeland/western Lofoten/outside coverage, hidden-page recovery, late callbacks and unmount cleanup. [GPS matrix results](../output/playwright/travel-planner-phase4d1/gps-final-results.json).
- The existing geography, terminology, expansion, interactions, routing, weather, responsive workspace and touch suites pass **197 assertions**, including existing route/search editing, mocked weather and both engines. Application-provider requests are intercepted; no provider is activated. [Regression results](../output/playwright/travel-planner-phase4d1/regression-results.json).
- Native Chromium permission/geolocation integration passes **10 assertions** using browser-supplied dummy positions, including tablet/mobile layout, manual route editing from On the road and real watch cleanup. Replacing Chromium's override emitted `POSITION_UNAVAILABLE`; the application cleared the watch/results and explicit re-enabling recovered a fresh position with one watch. Continuous movement is verified by the deterministic matrix, not claimed as a successful native override transition. [Native results](../output/playwright/travel-planner-phase4d1/native-gps-results.json).
- TypeScript, lint and production build pass at the implementation checkpoint. Local production `/map` retains its canonical and excludes the planner; all six GET/POST planner API probes return 404/no-store/noindex. The existing public-route sweep passes **155 checks**, with 14 existing optional-image warnings.
- SEO/AEO pass with their existing redirect-stub/public-llms warning sets. Read-only live browser/Googlebot crawlability passes **10 PASS EXACT**, zero warnings/failures.
- Gitleaks **8.30.1** working-tree and available-history scans pass with full redaction and zero findings. Default rules are retained; only vendor/build/Git/private-report bulk is excluded from the working-tree scan. Available history is local history only; no fetch or history rewrite occurred.
- Initial dependency attempts were blocked at the network/approval boundary. The owner subsequently authorized standard npm audit metadata transmission for Trips Norway, including future mandatory milestone checks. Fresh full and production-only audits completed after credential-free public-version verification against the official npm registry, and were repeated for Phase 4D.1.1: **two existing moderate development-only vulnerable packages; zero production findings**. The full exit 1 reflects those findings, not an operational error. No package/lockfile change or automatic fix is included; the development findings remain unresolved.
- Focused changed-source security review only; no full AI security audit or additional audit agents. Private scan/check reports stay under `.security-audit/phase4d1/`.

### Nearby performance

Node 24.19.0, existing 2,095-record corpus, 100 moving-point queries at 25 km: median **0.73 ms**, p95 **1.50 ms**, maximum **2.81 ms** in the final complete regression run. [Measurement](../output/playwright/travel-planner-phase4d1/performance.json). These are local CPU samples, not physical-mobile rendering or field Core Web Vitals. The measurement does not call a provider and does not retain user location history. Reproduction: `node --test tests/travel-planner-location.test.mjs`.

### Screenshots

All fixes are explicitly simulated; geographic records and basemaps are the existing sources. Captures remain Git-excluded:

| Engine | Desktop | Mobile |
| --- | --- | --- |
| Default Kartverket/Leaflet | [Desktop](../output/playwright/travel-planner-phase4d1/leaflet-desktop.png) | [Mobile](../output/playwright/travel-planner-phase4d1/leaflet-mobile.png) |
| MapLibre/OpenFreeMap | [Desktop](../output/playwright/travel-planner-phase4d1/maplibre-desktop.png) | [Mobile](../output/playwright/travel-planner-phase4d1/maplibre-mobile.png) |

Existing earlier screenshots are preserved. Browser results belong under the same phase-specific evidence directory. Chromium viewport emulation and mocked GPS are not physical iOS/Android, browser-chrome permission-dialog, sensor-heading, screen-reader or Safari/Firefox certification.

## Remaining gates and separate work

Owner review of this local milestone; physical-device permissions, orientation/signal loss and actual background suspension; assistive technology, cross-browser and real heading behavior; data/access quality and provider rights; the existing moderate development dependency findings; WMTS migration validation; distributed provider enforcement; and the full TRIPS-S1 intended-release security audit remain open.

Route-progress calculation, arrival/navigation semantics and opt-in automatic GPS weather are separate future work. Do not mark all Phase 4D complete. No staging, commit, push, merge, deployment, database/infrastructure change, new dependency, provider activation or paid service is authorized by this report.
