# Phase 3A: real geographic discovery

Local implementation, 30 December 2026. Follows AGENTS.md and the permanent [SEO-STANDARD.md](SEO-STANDARD.md).

## Geographic implementation

- Kartverket/Leaflet remains default. MapLibre/OpenFreeMap is selectable with state preserved. The Phase 2.1 viewport-sized single-scroll workspace, mobile bottom panel, fullscreen controls and explicit camera movement are retained.
- Nationwide official Kartverket SSR place-name suggestions support Norwegian characters, approved alternatives, islands/mountains/settlements and start/destination/intermediate stops. Prefix suggestions begin at three letters; short names such as Å require explicit Enter. Existing downloaded names can match accent-free spelling locally. This is place-name search, not full postal-address search or road snapping.
- The default dataset is real: **793 dated OpenStreetMap records** in the bounded Helgeland pilot rectangle and **100 official SSR city/settlement reference points**. Twelve named path segments include simplified geometry, explicitly not certified hiking recommendations or road routes.
- Categories cover mapped campsites/campervan sites, restaurants/cafes, supermarkets/convenience stores, fuel, toilets, parking, rest areas, ferry terminals, viewpoints, attractions/museums and named paths/trailheads where present. Availability and completeness vary; no imported record implies inspected access. Charging and accommodation categories can be empty without asserting real-world absence.
- National view shows selected city references (zoom 4+), other city records at 7+, regional attraction/ferry/camping/rest categories at 9–10+, local food/shops/fuel/path details at 12+, and toilets/parking at 14+. SSR results selected during search can be shown earlier as reference points. Visible bounds/categories and configured radius apply; geographic corridor distance is explicitly not driving distance. Maximum 150 displayed records with a narrowing message. Existing Leaflet screen-grid and MapLibre native clustering are retained.
- The two static datasets load once per page and are filtered locally on camera changes. The existing renderer supports source path geometry as green dashed lines; amber stop joins remain labelled schematic. No Overpass/Nominatim map-movement API traffic.
- Selection, POI list and draft use the same provider-namespaced records. Explicit source identity and Wikidata/category/kind matches deduplicate; ambiguous close names remain separate. Source IDs, original coordinates, source updates and actual retrieval times survive normalization. Source metadata appears in place details; raw timestamps without a timezone remain unmodified.
- Real source records are distinguished from estimates, unavailable live information and opt-in synthetic fixtures. No prices, opening hours, current business status, reviews or driving metrics are invented. Contributor account metadata/contact details were excluded from the OSM distribution.

## Access, rights and security

Full verification links, dates and uncertainty are in the [source registry](travel-planner-data-sources.md). SSR CC BY 4.0 and OSM ODbL collections are separate downloadable files with attribution and change notices in [dataset README](../public/data/travel-planner/README.txt). Public Overpass was used for a one-off bounded manual import (main query and centre-completion query), not an app backend or scheduled job. A Geofabrik offline extract pipeline is the proposed refresh path. Municipal, Naturbase, Geonorge and tourism candidates remain unimported until exact layer rights/limits are checked. Visit Norway written reuse permission is still required.

API callers: only loopback development preview callers are admitted to POST /api/travel-planner/places. Production returns 404 before input/outbound work, even with the development flag true. Cross-site and non-loopback callers are rejected; request must be JSON with only a valid 1–80-character name, no URL query or arbitrary upstream URL. Body limit 1 KiB, upstream response limit 200 kB, fixed HTTPS host, redirects rejected, five-second timeout, no retries, one concurrent upstream query, identical in-flight coalescing, 128-entry ten-minute server cache. Local server budget 20 uncached/minute and 500/rolling day; upstream 429 triggers cooldown. Client debounce 500 ms, abort on query change/unmount, 48-entry ten-minute cache, 12 uncached/minute. Budgets are in memory per process/tab and reset on restart; they are not production-wide enforcement. No published numeric SSR quota was found.

Search text is sent in the local POST body rather than the URL; no query logging is added. Kartverket still receives the search text and local server IP. The client retains no GPS history; current fix/draft/undo remain memory-only. No external account, credentials, environment file, infrastructure, dependency or database change was needed. NOBIL, Vegvesen routing, DATEX, planner Entur and MET adapters remain fail-closed until applicable access/product terms/cache/quota/freshness gates pass. Existing ferry guide is unchanged.

Kartverket WMTS official notice rechecked 30 December: new Standard/StandardGrayscale service is scheduled for **7 January 2027**, existing maintenance through **13 April 2027**. No guessed new endpoint or premature switch. Validate real capabilities, CRS/matrix, zoom coverage, attribution, error handling and mobile clarity after launch.

## Remaining gates

This is a local milestone, not a release. POI provenance is verified; independent human inspection of at least 30 representative facilities, public access and coordinate quality remains required. Coverage is partial (11.8–13.4 E, 65.3–66.45 N), includes dated records and mapped path fragments, and has no automatic refresh. Appoint a maintenance owner before public exposure. Confirm SSR operational volume and production-wide abuse control before enabling an endpoint outside local development. Real iOS/Safari/Firefox devices and assistive-technology review remain release gates; Chromium emulation does not certify them. Pending services cannot supply routes, network detours, live warnings, weather, charging availability or waiting times. Core planning stays free.

No production /map redesign, canonical/sitemap/robots changes, indexable POI/filter pages, payments, migrations, cloud resources, commit, push or deployment were made in this phase. Existing unrelated working-tree changes and untracked artifacts were retained.

## Preserved terminology refinement

This owner-authorized terminology refinement follows [Phase 2.1](./travel-planner-phase21.md) and the permanent [SEO-STANDARD.md](./SEO-STANDARD.md). It applies to the local planner preview.

| Previous label | Current label |
| --- | --- |
| Your itinerary | Your route |
| Itinerary tab | My route |
| Fit itinerary | Show full route |
| Origin | Start |
| + Stop | + Add stop |
| Places tab | Explore |

Use **route** for the current ordered-stop draft. Reserve **itinerary** in traveller-facing copy for future day-by-day planning. Internal types, state keys, component names and DOM IDs retain their existing names.

Related actions, tooltips, map marker names and status messages follow the same wording. Technical language in the planning flow is simplified: intermediate locations are stops, locations remain approximate, and a straight-line preview is explicitly not a calculated road route. Drafts remain unsaved, held in memory and cleared on reload; unavailable road routing, driving distances and travel times are still disclosed.

The rendered-browser regression is [travel-planner-terminology.browser.mjs](../tests/travel-planner-terminology.browser.mjs), an exported Playwright check. Its function expression was run through the existing CLI using the [local runner](../output/playwright/travel-planner-phase3a/terminology-check.txt). It covers the new labels and accessible names, draft disclosures, keyboard reorder/undo, routing warnings, selection tabs and mobile overflow. Historical Phase 2/2.1 screenshots and scripts retain their original wording as dated evidence.

Validation passed: ESLint without new warnings, standalone TypeScript, all **19 existing Node tests**, **12 rendered-browser assertions**, production build with the development flag true, and SEO/AEO checks. SEO retains the three known redirect-stub warnings; AEO retains the two intentional public-directory llms warnings. The browser check covers desktop at 1440×1000 and mobile width 390 px. The verified but unresponsive local Next development process was restarted on loopback port 3105 for testing; no environment file changed.

Production `/map`, canonical URLs, provider access, storage behavior and architecture are unchanged. This paragraph records the earlier terminology-only validation; the geographic implementation above is separately owner-authorized. No production release or paid activation is implied.


## Geographic validation and evidence

The following results apply to the geographic implementation above; the terminology-only historical section is retained separately.

| Check | Result and limits |
| --- | --- |
| Node regressions | **29/29 passed**: original 19 plus 10 geographic/search checks. Includes SSR axes/aliases/status validation, real snapshot provenance, ID dedupe, zoom/category/radius/access behavior, production and cross-origin rejection, input/response bounds, coalescing/cache, upstream cooldown and local quota recovery. |
| ESLint / TypeScript | Passed without new warnings; standalone tsc --noEmit and production build types. No dependency changes. |
| Production build | Passed with TRAVEL_PLANNER_DEV_ENABLED=true; production gate still excludes planner. 61 static-page generation entries; search is a dynamic route which rejects production access. |
| Production HTTP / route checks | 155 checks passed, 0 errors; 14 existing optional Open Graph URL warnings. /map returns 200 with original server content and no planner workspace. Search GET and POST both return 404, no-store and noindex/nofollow in production. Query strings cannot activate the preview. |
| SEO / AEO | Passed; three known redirect-stub sitemap warnings and two intentional public/llms warnings retained. AGENTS.md and roadmap retain mandatory SEO-STANDARD.md references. No SEO infrastructure rebuild. |
| Existing live crawlability | PASS EXACT for all 10 configured routes, browser/Googlebot HTML matching; read-only, no production modification. This is a crawl check, not a Search Console or field-performance audit. |
| Geography browser regression | **19 assertions passed** with real Torghatten mountain selection, source metadata, zoom-revealed OSM, Br?nn?ysund/Nesna start/destination, keyboard reorder/undo, corridor warning, empty/all categories, engine switching, 320/390/768 px, one scroll panel, fullscreen entry/exit and no runtime exceptions. Two dataset downloads, three search requests; no public Overpass/Nominatim calls. |
| Existing terminology browser regression | **12 assertions passed** under real-data defaults. Added a document reload so test results do not depend on an earlier draft when the fragment is unchanged. |
| Additional interaction checks | **8 assertions passed**: nationwide city clustering, Enter activation, actual OSM campsite details, GPS inactive by default/explicit activation/clearing, controlled search outage retaining map/local results, opt-in labelled fixtures. GPS used a clearly synthetic browser stub; no system location was requested. A controlled 503 appears in the console as expected, not an application exception. |
| Touch emulation | **6 assertions passed**: Leaflet and MapLibre touch pan, page-scroll containment, one-finger panel scroll, landscape/portrait restoration. Chromium emulation only; physical devices and other browser engines remain outstanding. |
| Live official name checks | Torghatten and route references exercised in browser. Additional bounded live checks returned D?nna island ssr:440558 (12.39398,66.04009), Troms? city ssr:503295 (18.96366,69.65455) and ? settlement ssr:744377 (12.98396,67.87959). Identical names elsewhere remain separately identified. Official reference accuracy is not independent road-access verification. |
| Dependency security | Production audit: **0 advisories**. Full audit: **1 existing moderate development-only minimatch advisory**, GHSA-p9q2-3w37-w9wr; nested minimatch 11.0.19 via @typescript-eslint/typescript-estree. Advisory concerns compile-time resource exhaustion; published fixed range starts 11.0.25. No untrusted end-user glob is fed to this development tool by the planner. No upgrade/override or claim of complete security made. Revisit separately under security-maintenance.md. |

The additional keyboard cluster test exposed an existing Leaflet discovery-marker limitation: role=button did not supply Enter/Space activation. The scoped fix explicitly activates markers/clusters, avoids focus-triggered panning and leaves focus on the stable map after markers rerender. Mouse activation and both-engine regressions remain functional.

### Measurements

The two static datasets total **600,378 bytes uncompressed**, about 586 KiB; locally measured gzip total **44,753 bytes** (this is compression potential, not a claim about a CDN response). A 1,000-iteration Node 24.19.0 local-filter benchmark over 893 records measured median **0.092 ms**, p95 **0.353 ms**, maximum **4.184 ms**. This measures only data filtering on this machine, not React rendering, map painting, mobile throughput, Web Vitals or deployment costs. Individual uncached local official searches in a small sample took roughly 126?563 ms, without an SLA or general latency claim. Full details are in [performance.json](../output/playwright/travel-planner-phase3a-discovery/performance.json) and [live search results](../output/playwright/travel-planner-phase3a-discovery/live-search-checks.json).

Estimated incremental local service charge: **zero paid activations**. Static bandwidth scales with visits (roughly 0.60 MB raw initial data per uncached visit, or around 45 kB if similarly compressed). Basemap traffic is separate and depends on camera use. Public data availability is not an SLA; confirm Vercel commercial eligibility, durable quota enforcement and a refresh budget before release. No cloud service was provisioned.

### Local previews and screenshots

The existing loopback development server remains available with its process-level preview flag; no environment file changed:

- Default Kartverket/Leaflet: http://127.0.0.1:3105/map#planner-engine=leaflet
- MapLibre/OpenFreeMap: http://127.0.0.1:3105/map#planner-engine=maplibre

| Evidence | Desktop | Mobile |
| --- | --- | --- |
| Real OSM discovery, Leaflet default | [Campsite/source details](../output/playwright/travel-planner-phase3a-discovery/real-poi-desktop.png) | [Campsite/source details](../output/playwright/travel-planner-phase3a-discovery/real-poi-mobile.png) |
| Route/official place metadata, Leaflet | [Desktop](../output/playwright/travel-planner-phase3a-discovery/leaflet-desktop.png) | [Mobile](../output/playwright/travel-planner-phase3a-discovery/leaflet-mobile.png) |
| Supported MapLibre alternative | [Desktop](../output/playwright/travel-planner-phase3a-discovery/maplibre-desktop.png) | [Mobile](../output/playwright/travel-planner-phase3a-discovery/maplibre-mobile.png) |

Reproducible exported browser checks: [geography](../tests/travel-planner-geography.browser.mjs), [interactions](../tests/travel-planner-interactions.browser.mjs), [touch](../tests/travel-planner-touch.browser.mjs), [terminology](../tests/travel-planner-terminology.browser.mjs). Run their exported function expressions through the installed Playwright CLI; no new runner was installed. Automated/browser checks do not certify screen-reader usability or physical-device behavior.

### Recommended next owner decision

Review the real-data preview before enabling any additional provider. Prioritize independent Helgeland facility checks and dated extract maintenance, then granted road/ferry-aware routing and actual network detour calculations. Keep MET/traffic/charger status separate, source-dated and fail-closed. Validate new WMTS only after its scheduled launch. Maintain free core planning, separate commercial disclosures and all permanent quality gates. No public release or infrastructure activation is included in this milestone.
