# Phase 3B — geographic expansion and data quality

Local implementation, **31 December 2026**. Base/HEAD remains `9fcc022638d32106226969ebb08eae9bd6f2c59a`, branch `feature/travel-planner`. Follow AGENTS.md, SEO-STANDARD.md and SECURITY-STANDARD.md. This is not a release or a claim that every record has been individually verified. No commit, push, merge, deployment, paid activation, credential change, database or infrastructure provisioning is included.

## Implemented scope

Kartverket/Leaflet remains default and MapLibre remains selectable. Preserve the single scrolling panel, fullscreen/exit/focus behavior, ordered route editor/undo, source search, explicit-permission memory-only GPS and Phase 4A fail-closed routing. Production `/map`, metadata/canonicals, consent and security headers are unchanged. No imported POI/filter pages are generated.

The real corpus now has **2,095 unique records: 1,995 OSM features and 100 official SSR references**, an increase of 1,202 unique records. Existing 793/100 distributions are preserved byte-for-byte. New downloadable ODbL assets contain 390 Helgeland additions, 824 western Lofoten records and two national-park overview references copied from those additions. Fourteen repeated source IDs across the five files include those two intentional overview copies; deduplication prevents repeated display. This is selected coverage, not a national POI database.

| Primary category | Unique real records |
| --- | ---: |
| Rest stops/practical facilities | 1,006 |
| Nature/landscapes | 343 |
| Food/drink | 102 |
| Selected towns/cities | 100 |
| Ferry terminals | 94 |
| Viewpoints | 90 |
| Groceries | 76 |
| Culture/attractions | 69 |
| Hotels/hostels/cabins/huts | 53 |
| Campsites/campervan sites | 52 |
| Fuel | 45 |
| Static mapped EV charging | 42 |
| Paths/trailheads | 21 |
| Public transport stations | 2 |

Counts describe source records, including records suppressed for mapped access restrictions, not individually inspected/open facilities. Primary category comes from an allowlisted source tag; multi-service sites can have only one primary category in this version. A hotel/restaurant is not automatically two distinct businesses. Subtypes distinguish toilets, parking, drinking-water points, pharmacies, waste disposal, picnic areas, shelter, museums, peaks, beaches, waterfalls and reserve/park references. Static chargers have no verified connector availability. No legally assessed fishing locations, full national scenic-road geometry or invented facilities are added.

## Coverage and progressive loading

- **Helgeland/Fv17 QA pilot:** existing rectangle 11.8–13.4 E, 65.3–66.45 N, with selected extra categories. This is part of Helgeland, not all Fv17.
- **Bounded western Lofoten:** 12.95–13.65 E, 67.85–68.25 N; includes the Moskenes/Flakstad area and part of western Vestvågøy, not all Lofoten.
- **National overview:** the same selected 100 town references plus two OSM national-park reference points. The park points are not entrances, polygons, legal boundaries or a national inventory.

Initial load requests four fixed same-origin assets (towns, original Helgeland, additions, tiny overview). Western Lofoten loads only when the viewport intersects its reviewed rectangle at zoom 8+, or an existing draft contains a Lofoten record. Map options provide explicit pilot-area fit buttons; they never clear the route. Returning to a region reuses at most five bounded in-memory asset promises. No arbitrary URL/layer relay, public Overpass/Nominatim calls, repeated POI API calls on movement or persistent GPS storage.

At national zoom, selected towns and park references appear. Regional zoom introduces attractions/transport/stays and then landscapes. Local zoom introduces source path lines and services; street zoom reveals parking/toilets. Existing category filters and the 150-result ceiling remain. Both renderers now retain clusters through the local overview levels rather than releasing all nearby pins at zoom 12. Source paths are selectable and highlight in muted gold; driving geometry remains blue, returned alternatives grey. Keyboard/list alternatives remain available.

The loader validates actual streamed bytes (1.5 MB/file), eight-second deadlines, source/licence/ID/geometry contracts and a maximum 2,000 records/30,000 vertices per asset. Corrupt/partial assets fail their source boundary, not the entire planner: other assets, search and route state remain available with a partial-data warning. Failed static loads have a five-second cooldown before an explicit/relevant retry. Consumer cancellation prevents obsolete regional results replacing the current view; shared fixed-asset fetches remain bounded by their timeout. No upstream retry/failover service is introduced.

## Baseline quality audit

`node scripts/check-planner-data.mjs` performs a bounded offline inventory and potential-duplicate review report. Existing unit tests validate all distributed records, namespaces, source URLs/licences, region bounds, typed attributes and line budgets. These are structural/source-preservation checks, not a survey.

| Finding | Evidence / action |
| --- | --- |
| Original coordinate preservation | All 793 OSM records compared with retained sanitized source inputs: **zero coordinate differences**. All 100 SSR references match their retained active reference points: **zero differences**. This proves preservation, not entrance or physical accuracy. |
| Stable identifiers | Unique provider-namespaced IDs within each distribution. Same-source repetitions across overview/regional assets collapse by identity, retaining the latest observed source version. No ID derived from display name or rounded coordinates. |
| Potential duplicates | **23 same-name/type/category pairs within 100 m** flagged, not automatically merged. Nearby ferry quays, museum buildings/POI nodes and chain businesses may be distinct. Cross-provider Wikidata matching is restricted to matching non-business name/kind/category, same geometry role and within 50 m; a brand Q-ID never merges cafes, fuel sites or quays. |
| Missing names | Original OSM: **439/793** explicitly unnamed; new Helgeland **82/390**; Lofoten **529/824**. Generic English labels disclose missing source names; no invented business names. |
| Freshness | Original OSM: **515** edit timestamps older than two years; SSR **97**; Helgeland additions **299**; Lofoten **457** at inspection. A source edit date is not an inspection date or evidence of closure. Actual retrieval/base times remain separate; no date is rewritten to pretend fresh observation. |
| Category limitations | Source tags can be incomplete/mistaken. Generic footways/steps and information boards are not imported as hiking routes/offices. Mapped paths can include short access tracks, not only recreational hikes; no certified hiking suitability is inferred. Multiple-service sites currently have one primary category. |
| Rejections | Of 436/863 raw regional candidates, **46/39** were not imported: unsupported/specific information subtypes, non-path footways, out-of-scope representative centres or duplicate identity reconciliation. Unsupported fields stay absent. |
| Representative coordinates | The original manual output format omitted area centres when geometry was requested. One bounded completion request recovered centres for the same 494 new objects. Centres can be on water, inside a large area or away from entrances; no automatic road snapping. |
| Access/sensitive data | Source private/no-access and foot=no/private records are suppressed in discovery. Other access remains unverified. No contributor identities, contact information, imagery/reviews, sensitive heritage detail or inferred fishing permission is distributed. |

### Independent samples — limited corroboration

Manual official/operator/DMO source review corroborates identity/type or broad location only; no tourism text, imagery, hours, prices or proprietary database was copied. This does **not** close the roadmap's 30 independently hand-checked facility/access release gate. All application records conservatively retain source-record status; the following evidence does not silently become a general verified-facility badge.

| Record/sample | Independent evidence and finding | Remaining uncertainty |
| --- | --- | --- |
| Torghatten peak, OSM node/287130018 | Independent [Kartverket SSR](https://ws.geonorge.no/stedsnavn/v1/sted?stedsnummer=257208&utkoordsys=4326) mountain point is **21 m** from OSM. | Not trail entrance, access, summit safety or surveyed accuracy. |
| Reinebringen peak, node/886650679 | Independent SSR mountain reference [441378](https://ws.geonorge.no/stedsnavn/v1/sted?stedsnummer=441378&utkoordsys=4326) is **6 m** from OSM. | Not route difficulty/seasonal safety verification. |
| Lovunden peak, node/26863566 | Exact official-name lookup returned a farm and no matching mountain. **Not corroborated**; no automatic coordinate/name correction. | Alias/name and independent peak-position review required. |
| Torghatten Camping, node/3663317186; restaurant node/2878839493 | [Regional official tourism description](https://visithelgeland.com/en/torghatten-en/) corroborates camping/restaurant identities near Torghatten. Keep them distinct primary categories. | No entrance-coordinate, availability or current on-site inspection. |
| Vega Verdensarvsenter, node/6604884328 | [The centre's own site](https://www.verdensarvvega.no/en/besokssenteret) corroborates visitor/exhibition identity and Gardsøya location. | No independent point-accuracy measurement. |
| Nesna node/272908764 and Levang node/272907629 | [Ferry operator's route](https://torghatten.no/en/our-routes/18-335) corroborates the two endpoints as a ferry link. | No exact quay entrance, vehicle eligibility, current departure or waiting-time verification. |
| Norsk Fiskeværsmuseum, way/75281923 | [Museum Nord](https://www.museumnord.no/vare-museer/norsk-fiskevaersmuseum/) corroborates museum identity and Å location. | Buildings/entrance coordinates, visitor dates and individual facilities remain unchecked. |
| Lofotodden reference, relation/9672728 | [National park board](https://www.nasjonalparkstyre.no/Lofotodden/verneomrader) corroborates the park identity and Moskenes/Flakstad geography. | OSM representative point is not an official polygon/access permission. |
| Oslo, Skien, Tromsø SSR references | Live authoritative source recheck: active city records, same IDs and **0 m** change. | Same-source recheck, **not independent ground verification**. |

Evidence dates: 31 December 2026. A REMA Nyrud operator-page check was inaccessible; no corroboration is claimed from an aggregator. Coordinate and source-input comparison reports remain in local `output/playwright/travel-planner-phase3b/`.

## Trail and geographic model

Keep the existing point plus optional LineString model and both renderers. All **21 path segments** draw their mapped geometry, including nine new Lofoten segments. New paths retain up to 1,000 original vertices rather than silently truncating a line. Existing 12 simplified source paths remain identified as historical simplifications. No gap-spanning road route or hiking network is manufactured. Viewport discovery tests actual segment intersection, so a crossing segment can remain visible even when its representative point/endpoints are outside the viewport.

Optional attributes retain only supplied elevation, source difficulty/surface/seasonal/foot/wheelchair/water tags and a labelled spherical geometry-length estimate. For example, OSM way/428303126 retains 646 vertices, about 11.61 km of mapped segment and its alpine_hiking tag. This is not a complete recommended hike or a safety/accessibility assessment. Elevation is a source value, not ascent/descent or an elevation profile. Missing trailheads, seasonal restrictions and access information remain unavailable. Mapped drinking-water status is not a recent potability test.

Source/secondary-source links and licence URLs are validated against fixed provider patterns; IDs must agree with their source. Unknown imported fields are stripped, names/attributes render as text, and original glyph markup stays allowlisted. Commercial offers/partner references remain a future independent join by stable place ID; no commercial scores, accounts, dashboards or tracking are added.

## Refresh pipeline and future national coverage

Offline preparation command: `node scripts/prepare-planner-region.mjs helgeland|lofoten output/path.json`. It has **no network calls**, accepts at most 8 MB of regular JSON inside output/, fixes the allowed region/output destination, strips unapproved fields, validates its output and reports added/changed/removed counts. Existing output replacement requires explicit --replace-reviewed after review. No scheduled job or hosted ingestion endpoint exists. The three manual Overpass requests are dated acquisition evidence, not the ongoing refresh plan.

For maintenance: assign an owner; acquire a rights-checked regional bulk input; assess its size/hash/date; normalize offline; inspect deleted/changed IDs and unusual category/coordinate shifts; run quality/tests; compare independent samples; explicitly approve publication of the static asset. Keep a private last-good source/version and rollback record. Do not blindly replay change files without stable IDs/deletion handling. The current script detects replacement deltas; it is **not** a PBF/OSC incremental parser. No nationwide bulk download, new parser dependency or unbounded retention. Prefer a weekly manual source review initially; actual dataset maintenance cadence/terms override this proposal.

| Next area | Recommended bounded step / gate |
| --- | --- |
| Lofoten | Current western rectangle only; complete independent samples before adding the rest. |
| Senja / Tromsø | Reuse bounded regional assets, licensed OSM plus official local/Entur candidates; sample seasonal/access/transport quality before importing. |
| Western Norway | One small fjord region; explicitly test across-water proximity, source trails and geometry/record budgets. |
| Southern Norway | One coastal/urban pilot; verify municipal service rights, dense-category clustering and cache size. |
| Eastern Norway | One city/outdoor boundary area; distinguish transit stops, facilities and protected access. |

The fixed regional scope/asset registry is extended only after rights, quantity, performance and QA gates; no client-selected external URL or nationwide asset fan-out. The [updated registry](travel-planner-data-sources.md) records Kartverket, OSM, Geonorge, Naturbase, Riksantikvaren/Kulturminnesøk, NVDB, Scenic Routes, Entur and municipal/DMO candidates, including unavailable terms/quotas. Newly integrated distributions are OSM only; no pending authenticated provider is activated.

Cloudflare R2/Workers or PostGIS are **not justified for this approximately 1.5 MB corpus**. Retain Vercel/static regional files now. Reconsider range/tiles/object storage only after measured asset size, regional churn, transfer and shared-query needs exceed the simple model, with separate cost/privacy/licence approval. No resources provisioned.

## Cost and performance

No new paid service or recurring commitment. All five assets total **1,501,409 raw bytes**, measured gzip potential **108,233 bytes**. Initial four assets: 883,363 raw / 64,221 gzip bytes; Lofoten adds 618,046 raw / 44,012 gzip bytes only when needed. These are file-compression measurements, not verified CDN transfer sizes. At an assumed 10,000 uncached sessions/month: about 0.64–1.08 GB of similarly compressed data, or 8.83–15.01 GB raw depending on regional use; not a traffic forecast or hosting quote. Tiles/HTML/JS and existing account consumption are separate. Vercel plan/commercial eligibility and deployment-wide provider budgets remain release gates.

Local Node 24.19.0 benchmark: 2,095 real records filtered/capped at 150: median **0.31 ms**, p95 **0.50 ms**. A clearly synthetic 4,000-record stress collection: median **0.52 ms**, p95 **0.85 ms**. Synthetic 10,000-vertex route against 2,095 real points: index **20.2 ms**, uncached corridor pass **216.6 ms**. Larger route-corridor work remains a measured bottleneck for future worker/index evaluation. These are CPU tests on this computer, not mobile paint, live routing accuracy or field Web Vitals.

## Validation and delivery status

Local source implementation is validated and reviewable, not a production release.

- Node regressions: **54/54 passed**, including ten new data/geometry/dedupe/cache/failure/source-time/search-client tests.
- Existing browser regressions: 61 assertions passed; new real expansion check: 13 passed. Chromium emulation only. Controlled 503 and synthetic GPS/routing contracts remain labelled tests, not provider validation.
- Lint and standalone TypeScript passed without new warnings; final production build passed. SEO/AEO passed with the three known redirect-stub and two intentional public-llms warnings. Public routes passed 155 checks (14 existing optional OG warnings); live crawlability passed EXACT on all ten configured pages.
- Production-gate verification: `/map` returned 200 with unchanged canonical and no preview workspace. Both GET and POST requests to the preview places/routes APIs returned 404, `no-store` and `noindex, nofollow`. Existing production source, feature gates, credentials and security headers remain unchanged.
- Gitleaks **8.30.1** passed redacted working-tree/untracked-file and all-available-history scans (**188 commits**, zero findings). Private reports and browser artifacts remain excluded from Git. Focused review covered changed provider/data-processing code and bounded offline preparation; no full AI security audit was started.
- Dependency audit: **zero production advisories**, one existing moderate development-only `minimatch` advisory ([GHSA-p9q2-3w37-w9wr](https://github.com/advisories/GHSA-p9q2-3w37-w9wr)). Dependencies and lockfile are unchanged; remediation remains a separate scoped maintenance task.
- Physical iOS/Android, Safari/Firefox, screen readers, independently surveyed entrances, full 30-facility pilot, authoritative protected-area boundaries and authenticated Ruteplan/ferry quality remain release gates.
- Kartverket notice rechecked 31 December: replacement WMTS scheduled **7 January 2027**, maintenance of current service through **13 April 2027**. No guessed future endpoint or premature switch.

### Local previews and screenshots

- [Leaflet/Kartverket default](http://127.0.0.1:3105/map#planner-engine=leaflet)
- [MapLibre alternative](http://127.0.0.1:3105/map#planner-engine=maplibre)

| Engine / real western Lofoten data | Desktop | Mobile |
| --- | --- | --- |
| Leaflet/Kartverket | [Screenshot](../output/playwright/travel-planner-phase3b/lofoten-leaflet-desktop.png) | [Screenshot](../output/playwright/travel-planner-phase3b/lofoten-leaflet-mobile.png) |
| MapLibre/OpenFreeMap | [Screenshot](../output/playwright/travel-planner-phase3b/lofoten-maplibre-desktop.png) | [Screenshot](../output/playwright/travel-planner-phase3b/lofoten-maplibre-mobile.png) |

The stricter licence boundary initially exposed an omitted collection-licence field in the existing official-search client wrapper. The compatible correction supplies the known CC BY SSR collection metadata and retains strict per-record validation; a new client regression plus the real-search browser flow passed afterward. No provider restriction or validation was disabled.

[Google JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) was rechecked 31 December: keep useful public server HTML and crawlable canonical navigation; do not turn client discovery records into generated indexable pages. No SEO rebuild was needed.

Screenshots and detailed local research/private security evidence remain excluded from Git. The report is portable; local evidence links need this workspace. Preserve all earlier artifacts and completed work.

## Phase 3B.1 — discovery UX polish, 31 December 2026

Owner-authorized local refinement of the existing Phase 3B workspace. All five geographic JSON assets are unchanged: **2,095 unique records / 21 path segments**, no new import or upstream discovery requests. Kartverket/Leaflet remains the default; MapLibre remains selectable. No dependency, credential, production `/map`, API, canonical, infrastructure or billing change.

### Map and detail changes

- Shared zoom/map-width sizing reduces visible pins from the former fixed 36 px Leaflet pins / 42 px vector clusters. At comparison zoom 12: ordinary pins are **24 px on the desktop map / 22 px on compact maps**; selected pins are 28 / 26 px. National overview pins are smaller and street-level pins slightly larger. Leaflet retains a 44 × 44 px focus/click target; MapLibre uses a 44 px square point-query target with nearest-point resolution. Dense geographic targets can overlap; clustering and the keyboard-accessible place list remain essential alternatives, not a claim of complete accessibility certification.
- Mapped paths have a light casing and muted teal dashed line. Selection adds a dark casing and a wider **solid muted-gold** line, so state differs by pattern/width as well as colour. Selected paths draw above other path strokes; the selected vector point stays outside clusters. Road/ferry route colours and schematic-route warnings are preserved. An invisible wider path hit area improves pointer selection without adding visual weight.
- Generic titles such as “marked path” display as **“Marked path”** in panels, discovery/search results and Leaflet labels; proper names and source records are unchanged. Category-relevant facts appear first. Hiking panels omit opening-hours, price and live-availability messages. Required source credit and licence links remain visible outside the disclosure.
- A native, keyboard-operable **“Source & data quality”** disclosure contains provider IDs, edit/retrieval dates, coordinates, verification limitations and supplied source context. It starts closed for each newly selected place. Synthetic and estimated reference labels remain prominent; no data is promoted to verified status.
- **“Mapped segment length”** is calculated from every valid vertex in the supplied line, including the 12 legacy paths that lack a stored length. Malformed, over-budget, missing or zero-length lines show no measure. A cached attribute cannot override actual displayed geometry. The estimate describes that segment only, never a complete hike or road distance; historical simplification is disclosed in source details. Elevation remains a supplied value, not ascent/descent.
- A concise visible notice preserves the limits on safety, accessibility, legal access and current conditions. Filtering can hide a selected path while keeping its detail selection; restoring categories returns eligible geometry. Zooming into a representative point does not fabricate a trail through it when the actual path is outside the viewport.

### Verification

**57 Node tests and 89 browser assertions passed** (19 geography, 12 terminology, 8 interactions/GPS, 6 touch, 16 routing contracts, 28 expansion/UX). New checks cover actual/legacy geometry length, invalid geometry and misleading stored lengths; category-relevant attributes; compact/zoom-aware pin sizing; visible source attribution; keyboard disclosure/marker operation; selected path casing/patterns; both-engine category filtering; single scrolling panel; regional cache/failure handling; desktop and mobile screenshots. Real data is used for discovery; GPS fixes, outages and road-routing responses remain explicitly synthetic test contracts. No authenticated routing validation is claimed.

Lint, TypeScript and production build passed. SEO/AEO passed with the existing three redirect-stub / two public-llms warnings. Public-route checks: **155 checks, zero errors, 14 existing optional OG warnings**. Live crawlability: **10 EXACT, zero warnings/failures**. Production smoke checks retain the public `/map` canonical with no development workspace and return 404 / `no-store` / `noindex, nofollow` for the preview places/routes APIs. Browser coverage is Chromium desktop, 320/390/768 px widths, touch emulation and orientation changes; physical iOS/Android, Safari/Firefox and screen-reader verification remain open release gates.

The focused changed-source security review retains React text rendering, allowlisted icons/links, bounded geometry and fixed static data URLs; no new API or trust boundary is introduced. The focused review gate passed with **zero findings and complete changed-source diff coverage**; this is not a full audit. Gitleaks **8.30.1** passed fully redacted working-tree/untracked-file and available-history scans (**188 commits, zero findings**). Private evidence remains ignored. No full AI audit was started.

Fresh npm audit: **zero production advisories**, **two moderate development package findings**, no high/critical findings. The unchanged ESLint → typescript-eslint → minimatch 11.0.19 → @isaacs/nonrecursive-glob-match 1.1.9 chain now reports [GHSA-69rp-mmxg-f33g](https://github.com/advisories/GHSA-69rp-mmxg-f33g), updated 31 December, in addition to the previously recorded [GHSA-p9q2-3w37-w9wr](https://github.com/advisories/GHSA-p9q2-3w37-w9wr). These affect development tooling; no production reachability or exploitation is claimed. Npm full audit exits 1; production audit exits 0. Dependency remediation requires a separate scoped maintenance change; no packages or lockfile were changed here.

No new recurring costs, data transfer pattern or services. The Phase 3B corpus/CPU measurements above are retained as historical measurements, not re-labelled as new device/Web Vitals results. Browser comparisons use the same real western Lofoten path, comparison zoom 12 and 1440 × 1000 / 390 × 844 viewports. Baseline screenshots were captured before these source edits; all earlier artifacts are preserved.

| View | Before | After |
| --- | --- | --- |
| Leaflet desktop | [Before](../output/playwright/travel-planner-phase3b1/before/lofoten-leaflet-desktop.png) | [After](../output/playwright/travel-planner-phase3b1/after/lofoten-leaflet-desktop.png) |
| Leaflet mobile | [Before](../output/playwright/travel-planner-phase3b1/before/lofoten-leaflet-mobile.png) | [After](../output/playwright/travel-planner-phase3b1/after/lofoten-leaflet-mobile.png) |
| MapLibre desktop | [Before](../output/playwright/travel-planner-phase3b1/before/lofoten-maplibre-desktop.png) | [After](../output/playwright/travel-planner-phase3b1/after/lofoten-maplibre-desktop.png) |
| MapLibre mobile | [Before](../output/playwright/travel-planner-phase3b1/before/lofoten-maplibre-mobile.png) | [After](../output/playwright/travel-planner-phase3b1/after/lofoten-maplibre-mobile.png) |

References rechecked 31 December: [W3C target size guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) supports generous targets plus equivalent list controls for dense spatial maps; [Google JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) supports retaining meaningful server-rendered public content and consistent canonicals. No SEO rebuild, new indexed POI/filter pages or accessibility conformance claim.
