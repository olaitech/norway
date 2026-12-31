# Phase 3C.1 — MET Norway weather, local milestone

Verified **31 December 2026**. Branch `feature/travel-planner`, baseline `95ffcbd935e9873e9ddec6f59760c61a8f0f4e0a`. [SEO-STANDARD.md](SEO-STANDARD.md), [SECURITY-STANDARD.md](SECURITY-STANDARD.md) and the [permanent provider rules](travel-planner-data-sources.md#permanent-met-norway-traffic-and-cost-guardrails) apply. Owner personally confirmed MET terms acceptance in this session before weather data calls. No commit, push, deployment, dependency change, paid service or infrastructure provisioning.

## Implemented functionality

- Reusable server-side Locationforecast 2.0 compact, optional Nowcast 2.0 complete and shared current MetAlerts GeoJSON adapters. Fixed HTTPS paths, identifying Trips Norway/contact User-Agent, compression, no API key or arbitrary upstream URL. No browser-to-MET requests.
- Optional selected-place and individual route-stop weather disclosures. **Explicit loading only**: opening a panel, selecting a place, GPS, map gestures and date changes do not fetch. Source forecast point, hourly source rows and daily **sampled** temperature range; no interpolated missing hours, fabricated daily totals, observations or arrival times. Dates remain in session, never sent upstream; outside returned horizon remains unavailable.
- Temperature, period-specific precipitation, wind from degrees, gust/radar precipitation when supplied, source symbols/descriptions, model/retrieval timestamps and CC BY credit. Missing information stays missing. Europe/Oslo date handling includes 23/25-hour DST days. Future ETA helper accepts an actual timestamp and never calculates one from schematic lines.
- Shared national warnings feed, locally filtered by validated Polygon/MultiPolygon against rounded reference point. Severity, area, validity, complete source description/instruction and official link retained. Cancelled/test/malformed warnings cannot become current alerts. Stale/expired cache explicitly says **not current warnings**. No returned warning never establishes safe travel; future-date, route-wide and NVE hazards remain separate.
- Both engines, compact/mobile workspace and single scroll retained. Existing Lucide pictograms supplement accessible text; official MET SVG assets were researched but not copied. A narrow Leaflet teardown correction waits for active public zoom animation completion before removal, fixing rapid zoom/engine-switch exceptions while preserving animation.

Production `/map`, canonical URLs, metadata, robots/sitemap, editorial weather content and security headers remain unchanged. UI is inside the existing development planner. Endpoint **and reusable provider** deny production use.

## Verified provider conditions

Official links checked 31 December 2026. Terms revised 5 November 2026. Official conditions and application choices are distinguished below.

| Official source | Verified condition | Implementation / limitation |
| --- | --- | --- |
| [Terms](https://api.met.no/doc/TermsOfService), [licence](https://api.met.no/doc/License) | Human acceptance, identifying contact, HTTPS/compression, credit/changes disclosure; open-data commercial reuse, no SLA or Yr endorsement. Total application traffic **below 20 requests/sec**, plus product rules; max four coordinate decimals. | Owner accepted. Internal **5 upstream requests/sec** ceiling is stricter and is not a claimed provider maximum. Coordinates truncated idempotently to three decimals. Proxy sends place/product, not browser IP, route, date or GPS history. Contact/change-notification ownership remains a release gate. |
| [Locationforecast HowTo](https://api.met.no/doc/locationforecast/HowTO), [FAQ](https://api.met.no/doc/locationforecast/FAQ), [model](https://api.met.no/doc/locationforecast/datamodel) | Actual horizon/sampling varies, up to about nine days. Nordic hourly updates require at least 30 minutes between identical requests; elsewhere at least three hours. Expires/conditional requests apply; mountain/coastal/model uncertainty. | Conservative Nordic core uses 30 minutes; outside it three hours, including Svalbard. Longer provider headers constrain repeat admission. No guessed ground elevation. Returned rows determine availability. |
| [Nowcast](https://api.met.no/weatherapi/nowcast/2.0/documentation), [model](https://api.met.no/doc/nowcast/datamodel) | Nordic radar-dependent two-hour forecast, five-minute updates; outages/coverage gaps do not establish dry conditions. | Explicit separate action, five-minute minimum plus longer headers. Non-ok radar removes precipitation claims. Not guaranteed everywhere. |
| [MetAlerts](https://api.met.no/weatherapi/metalerts/2.0/documentation), [GeoJSON](https://docs.api.met.no/doc/metalerts/geojson) | CAP/RSS and beta GeoJSON; GeoJSON explicitly unsuitable for high-volume production. Poll no more often than ten minutes; immutable CAP downloaded once. | One shared English current feed, ten-minute minimum or longer headers, no automatic poll. Low-volume local evaluation only. Production transport/CAP lifecycle still requires review. |
| [Official symbols](https://github.com/metno/weathericons/), [MIT licence](https://raw.githubusercontent.com/metno/weathericons/main/LICENSE) | Official icon assets require MIT copyright/licence notice if copied; data credit is separate. | No vendored assets/new dependency. Provider symbol code retained; supplementary existing icons do not claim official MET artwork. |

## Traffic, freshness, privacy and cost controls

The [permanent registry](travel-planner-data-sources.md#permanent-met-norway-traffic-and-cost-guardrails) contains standing requirements for every future caller and Phase 4D.

| Control | Local implementation / remaining production gate |
| --- | --- |
| Safety ceiling | Required **5 actual upstream HTTP requests/sec across users/products/endpoints/instances**, redirects included. Stricter terms override. Local rolling five/sec plus one unique request start/sec, one in-flight operation, 20 starts/minute, 500/day. No retry loop/unbounded waiting: reject overload with 429/Retry-After. |
| Distributed blocker | Existing hosting is Vercel. No approved shared limiter/cache is established here. Process/globalThis memory is **not distributed enforcement**, resets on restart and cannot protect parallel instances. Both production entry points remain disabled. Public release blocked until reviewed shared atomic admission, cache/deduplication, cooldown and client abuse controls enforce all-instance limits. Never bypass via parallel servers. |
| Cache / stampedes | Server 64 entries; never evict an unexpired key to admit a new one. Concurrent identical keys coalesce; warnings one shared key. Expires, Cache-Control max-age/Age, ETag/Last-Modified conditionals; no-store fails closed, no-cache stale until permitted revalidation. Both provider expiry and minimum interval constrain next fetch. 304 preserves actual retrieval time and updates validation time. Failed keys retain cooldown/tombstones. Client cache 32 entries/60 seconds is supplementary. |
| Input / abuse | Same-origin loopback preview only. Product/coordinate allowlist; input 256 bytes/three seconds; upstream seven seconds, max two fixed-host/path redirects. Forecast 512 KB/256 rows; warnings 2 MB/100 features/50,000 geometry vertices. Per-client 12 POST/minute; aggregate 60/minute; 128 client namespaces, 15-minute expiry. Namespace is **not authentication**; rotation cannot evade aggregate/provider caps. Public release requires trusted shared client controls. No cache-busting fields/URLs accepted. |
| Failures | No automatic retry. Provider 403/429/503 Retry-After honored. Errors open local circuit: exponential 15 seconds, 30 seconds…capped 15 minutes, or longer provider cooldown. Existing data explicitly stale after failure. No paid fallback/quota increase/provision. |
| Phase 4D GPS | Pure helper only; no GPS-weather wiring. Future opt-in refresh requires visible app, expired cache and **5 km movement** from weather anchor, configurable threshold; same gateway/provider budgets still apply. 1,000 small synthetic movements are ineligible. Hidden-page loading refused; display-clock timer does not poll provider. No POI/pan/zoom/fix-based fetch. |
| Monitoring | Aggregate upstream requests, hit/miss, dedup, limited requests, HTTP 429, failures, conditional 304, cache/pending size and circuit state. Local response exposes aggregate upstream count only. No precise GPS history, coordinates or identities in monitoring logs. No persistent production dashboard claimed. |

Evaluate existing Vercel capabilities/plan and already approved resources first. No Workers, KV, Durable Objects, Redis, Supabase, database or shared service is provisioned/selected. Shared enforcement and cross-instance load tests require architecture/cost approval before enabling production. Memory-only public deployment is not acceptable.

## Validation and measurements

Real calls followed owner acceptance and used the local gateway. `node scripts/check-planner-weather-live.mjs` is a bounded owner-run reproduction, not a poller. Do not repeatedly restart to reset provider cache/cooldowns.

| Real public reference | Forecast rows | First local request latency |
| --- | ---: | ---: |
| Helgeland / Brønnøysund, SSR 196102 | 86 | 340 ms |
| Western Lofoten / Reinebringen, OSM node 886650679 | 86 | 134 ms |
| Tromsø, SSR 503295 | 86 | 157 ms |
| Bergen, SSR 551660 | 87 | 117 ms |
| Oslo, SSR 307915 | 87 | 119 ms |

Bounded live run: **9 local POSTs, 7 actual upstream requests**, all HTTP 200, about eight seconds. One national warning fetch served both Helgeland and Lofoten; neither point returned a warning in that feed, **not safety verification**. Helgeland Nowcast returned 23 points. Repeated forecast and second warning lookups were cache hits, approximately 49/48 ms, no new upstream request. Browser interactions are separate from this run; public sample destinations are not user GPS. Timings are local samples, not production/mobile network benchmarks.

Node contracts cover concurrent 200-client synthetic load, duplicate coalescing, capacity, conditional/freshness headers, backoff/Retry-After, malformed/oversized/redirect responses, empty/expired forecasts, DST, warning geometry/text, production denial and 1,000 GPS movements. Browser weather fixtures are explicitly labelled synthetic for warnings/outages/missing data, separate from real-provider screenshots.

Final checks: **78 Node tests passed**; 89 existing browser assertions plus **24 weather browser assertions** passed (113 total). The weather fixture run made five local mocked POSTs and zero MET requests, including hidden-page denial and stale-warning labels. Lint, TypeScript and production build passed; SEO/AEO passed with existing redirect-stub/public-llms notices; public-route sweep **155 checks, zero errors, 14 known optional-image warnings**. Live crawlability **10 PASS EXACT**, zero warnings/failures. Production build with both local flags set still returns 404/no-store/noindex for GET/POST weather, places and routes; `/map` is 200 with unchanged canonical and no planner workspace.

Gitleaks **8.30.1** working-tree scan (including new source/tests and local first-party files, vendor/build/private-report bulk excluded) and available-history scan both passed with zero findings/full redaction; history covered 189 text commits, not unavailable remote/deleted history. Focused source review passed with no findings; no full audit/baseline certification claimed. Exact changed scope is 17 project files, unstaged. Private reports and browser/generated evidence remain excluded. Two unchanged moderate transitive development findings are `minimatch` 11.0.19 (GHSA-p9q2-3w37-w9wr / GHSA-69rp-mmxg-f33g) and `@isaacs/nonrecursive-glob-match` 1.1.9 (GHSA-69rp-mmxg-f33g); production audit zero. No application exposure to user-supplied glob patterns was introduced; follow the existing maintenance procedure for a separate compatible fix rather than expanding this milestone.

Screenshots, Chromium desktop 1440×1000 / mobile 390×844:

- [Real Leaflet desktop](../output/playwright/travel-planner-phase3c1/real-weather-leaflet-desktop.png), [real Leaflet mobile](../output/playwright/travel-planner-phase3c1/real-weather-leaflet-mobile.png).
- [Real MapLibre desktop](../output/playwright/travel-planner-phase3c1/real-weather-maplibre-desktop.png), [real MapLibre mobile](../output/playwright/travel-planner-phase3c1/real-weather-maplibre-mobile.png).

Evidence remains Git-excluded under `output/playwright/travel-planner-phase3c1/` and private `.security-audit/phase3c1/`. Browser coverage includes keyboard disclosures, date changes, explicit requests, engine state, single scrolling panel, mobile overflow, four-stop route preservation and failures. Physical devices, actual screen readers, Safari/Firefox and real severe-weather scenarios remain release checks. Two existing moderate development dependency findings remain; production audit clear. No upgrade included.

## Local use, costs and remaining limitations

Previews: `http://127.0.0.1:3105/map#planner-engine=leaflet` and `http://127.0.0.1:3105/map#planner-engine=maplibre`. Select a destination, open weather and explicitly load. Process-only flags `TRAVEL_PLANNER_DEV_ENABLED=true` and `TRAVEL_PLANNER_MET_TERMS_ACCEPTED=true`; no environment file/credential changed. A restart loses memory quotas/cache: operators must preserve provider minimum intervals and never use restarts as bypass.

New paid cost: **none activated**. MET open endpoints have no request charge under verified terms. Future Vercel compute/bandwidth, shared controls and monitoring depend on plan/traffic; **not verified unlimited/free**. Estimate before production approval. The 500/day local limit is not an official allocation.

Release blockers: distributed traffic/cache enforcement; production warning transport/lifecycle; contact/change monitoring; cross-browser/device/assistive-technology checks; future automatic-location privacy review; separately approved full security audit/release. Live road routing still pending from 4A. Kartverket WMTS transition after 7 January 2027 remains separate. No thin weather pages, artificial editorial freshness or paid core planner.

## Phase 3C.1.1 — expanded map workspace, 31 December 2026

Owner confirmed the weather integration works and authorized this local layout refinement. Application changes are confined to `TravelPlanner.module.css` and `useWorkspaceMode.ts`; a focused browser check was added. The earlier weather implementation, API limits, caches, provider gates, source data, route editor, GPS, attribution, public `/map` and editorial/SEO content are preserved.

### Responsive sizing and scrolling

Outside fullscreen, desktops at least 1024 CSS pixels wide and 501 high now give the map/panel grid its own `clamp(36rem, 100dvh - 6rem, 53.125rem)` height. Header/search/category controls take additional natural page space rather than subtracting from the map. The grid caps at **850 CSS pixels**, with roughly **805 pixels of actual map canvas** after status/attribution captions. The information panel shares the grid height; its tab navigation remains fixed above its sole scrolling content area. Normal page scrolling reaches all existing editorial content below.

Fullscreen still uses the available viewport and existing focus return/Escape behavior. Tablet/mobile height calculations remain independent and unchanged. Both existing renderer resize observers remain in use; no new map instance, camera recenter or lost selection is introduced by viewport resizing.

The old wheel listener cancelled page scrolling over all workspace controls and at sidebar boundaries. It now contains map gestures and fullscreen boundaries only; ordinary controls/panel edges allow normal page scrolling outside fullscreen. The panel's normal-mode overscroll chaining is enabled; fullscreen retains containment. No additional scrolling container, animation, colour, typography, API or provider behavior was added.

Measured Chromium normal-mode geometry, CSS pixels; both engines give equivalent dimensions:

| Viewport | Previous map canvas | Expanded map canvas | Expanded map/panel grid |
| --- | ---: | ---: | ---: |
| 1366 × 768 | 434 | 627 | 672 |
| 1536 × 864 | 530 | 723 | 768 |
| 1920 × 1080 | 746 | 805 | 850 |
| 2560 × 1440 | 1106 | 805 | 850 |
| Tablet 820 × 1180 | 831 | 831 | 891 |
| Mobile 390 × 844 | 284 | 284 | 583, stacked panel |
| Landscape 844 × 390 | 143 | 143 | 203 |

Large-screen height is deliberately capped; smaller desktops gain approximately **193 pixels** of map and panel space. On a short desktop the expanded normal workspace extends below the viewport and the page can scroll normally; use fullscreen for a viewport-contained workspace. Fullscreen dimensions are not subject to the desktop cap. No production planner activation is implied.

### Before/after screenshots and validation

All captures use the same selected Brønnøysund reference and visibly labelled **synthetic weather** to avoid upstream requests for a layout task. The real-weather validation in Phase 3C.1 remains separate. Screenshots and measurements remain Git-excluded under `output/playwright/travel-planner-phase3c11/`; all seven viewport pairs exist for each engine.

- Leaflet 1536×864: [before](../output/playwright/travel-planner-phase3c11/before-leaflet-1536x864.png) / [after](../output/playwright/travel-planner-phase3c11/after-leaflet-1536x864.png).
- Leaflet 1920×1080: [before](../output/playwright/travel-planner-phase3c11/before-leaflet-1920x1080.png) / [after](../output/playwright/travel-planner-phase3c11/after-leaflet-1920x1080.png).
- MapLibre 1920×1080: [before](../output/playwright/travel-planner-phase3c11/before-maplibre-1920x1080.png) / [after](../output/playwright/travel-planner-phase3c11/after-maplibre-1920x1080.png).
- Mobile Leaflet: [before](../output/playwright/travel-planner-phase3c11/before-leaflet-390x844.png) / [after](../output/playwright/travel-planner-phase3c11/after-leaflet-390x844.png).
- Mobile MapLibre: [before](../output/playwright/travel-planner-phase3c11/before-maplibre-390x844.png) / [after](../output/playwright/travel-planner-phase3c11/after-maplibre-390x844.png).

The new workspace browser matrix passes **83 assertions**: all requested desktops, tablet, portrait/landscape, one panel scroller, no horizontal overflow, fixed panel navigation, continuous camera/selection/weather state, correctly sized MapLibre canvas, keyboard fullscreen/Escape/focus return, collapse/expand, page return, real panel-boundary wheel chaining and map-wheel containment. Each matrix run uses **one mocked weather request** across all resizing and engine changes, zero MET requests. All existing **113 browser assertions** also pass, covering categories, route/undo, GPS, touch, mapped paths and weather warnings/failures: **196 final browser assertions** in total. Existing screenshots from earlier phases are preserved; repeat-suite captures use this phase's own output directory.

Final validation: **78 Node tests**, lint with no warnings, TypeScript, production build, SEO/AEO, **155 public-route checks with zero errors** (14 existing optional-image warnings), and **10 PASS EXACT** live crawlability checks. Gitleaks 8.30.1 redacted working-tree/new-file and available-history scans pass with zero findings; private scanner evidence stays excluded. Full dependency audit still reports the same two moderate development findings; production-only audit is clear and no packages were changed. Focused source diff review found no new security boundary or regression; no full audit was run. Weather provider source hashes match the start of this refinement; no credential, dependency or geographic-data file was edited. Release restrictions and unresolved accessibility/provider controls above remain in force.

These are local Chromium/emulated-touch checks, not physical-device, Safari/Firefox, screen-reader certification or field Core Web Vitals. No new accessibility conformance claim. Production weather's shared distributed five-request/sec enforcement and other 3C.1 release gates remain blockers; no dependencies, resources, paid services, commit, push or deployment are authorized by this refinement.
