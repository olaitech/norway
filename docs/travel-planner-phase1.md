# Travel planner Phase 1: local implementation report

**Owner acceptance:** accepted as a local development milestone on 2026-12-30. See the subsequent [map-engine evaluation](./travel-planner-map-engine-evaluation.md) for direct local previews, matched zoom comparisons and remaining Phase 2 gates. Historical checks below retain their original scope/counts.

Verification date: **2026-12-30**. Branch: `feature/travel-planner`. Base commit: `9c29b31c5f63c6ddb8542460d8b1a3c50366e2c4`. Changes are uncommitted. The [master roadmap](./travel-planner-roadmap.md), especially section 0, records provider evidence, licensing questions, architecture options and production acceptance gates.

The permanent [SEO-STANDARD.md](./SEO-STANDARD.md) now applies to this phase and all future development. Its [focused baseline and integration report](./seo-standard-baseline-2026-12-30.md) adds current checks and scoped sitemap/validation improvements. Historical test counts below describe the earlier Phase 1 run; the integration report contains the expanded results. Live provider integrations and public rollout remain unapproved.

## Scope and local access

This is a development foundation and renderer comparison, not a live route planner or a production release. Vercel hosting, Cloudflare resources/DNS, Supabase, environment files, credentials, existing security headers and production infrastructure were not changed. No external API credentials were inspected or exercised. No push, commit or deployment was performed.

Enable the preview in a **PowerShell process** without writing an environment file:

```powershell
$env:TRAVEL_PLANNER_DEV_ENABLED = 'true'
npm.cmd run dev
```

Open `/map` on the local server. Stop that process and remove its process variable when finished if reusing the shell:

```powershell
Remove-Item Env:TRAVEL_PLANNER_DEV_ENABLED
```

The server gate also requires `NODE_ENV=development`. Production mode always renders the existing map, including when this flag is true. No query parameter or browser storage enables it. A local preview button restores the existing map; the editorial page, metadata, canonical `/map`, route links, Google Maps options and ferry guide are retained.

## Files and responsibilities

| Files | Responsibility |
| --- | --- |
| `app/map/page.tsx` | Three-line integration: import the gate and wrap the existing `MapExplorer`. |
| `src/components/travel-planner/DevelopmentPlanner.tsx` | Server-only environment decision and conditional preview import. |
| `TravelPlanner.tsx`, `TravelPlanner.module.css` in that directory | Nordic editorial workspace, renderer/source controls, 11 categories, equivalent sample list, detail, reorderable eight-stop draft and explicit developer scenarios. |
| `PlannerMap.tsx` | Renderer lifecycle, initialization timeout, failure messages, cleanup and skip-to-results link. |
| `usePlannerLocation.ts` | Explicit, stoppable permission-based location; latest valid fix in memory only. |
| `src/lib/travel-planner/types.ts` | Common bounded query/result, feature, location and renderer contracts. GeoJSON coordinate order is longitude, latitude. |
| `policy.ts` | Pilot clipping, input checks, bounded in-memory TTL/LRU cache and per-tab request budget. |
| `providers.ts`, `fixtures.ts` | Independent disabled provider instances and original synthetic sample/failure adapters. |
| `basemaps.ts`, `leaflet-renderer.ts`, `maplibre-renderer.ts` | Centralized attributed sources and interchangeable renderers. |
| `tests/travel-planner.test.mjs` | Seven tests against the actual pure TypeScript policy/provider modules, transpiled to a unique temporary test directory. |
| `package.json`, `package-lock.json` | Exact `maplibre-gl@6.23.1` addition with required transitive dependencies. |
| Roadmap, this report, `docs/next-steps.md` | Provider status, decisions, verification and next release gates. |

Existing unrelated untracked files were preserved. New local browser scripts/screenshots are under `output/playwright/travel-planner-phase1-20261230/`; they are evidence artifacts, not application assets. The browser CLI generated session logs under the pre-existing `.playwright-cli/` directory. Its newly generated catch-all `.gitignore` was removed to preserve visibility of the original untracked files.

## Map and data decisions

The initial Phase 1 default used existing Leaflet with unfiltered Kartverket topography. The subsequent owner-confirmed development direction defaults to MapLibre; Leaflet/Kartverket remains selectable. OSM standard raster is an optional comparison with visible attribution. MapLibre uses OpenFreeMap Liberty, custom warm land/blue-green water colours, zoom-dependent vector details and native clustering. Leaflet uses a small screen-space cluster grid. Both expose the same list and selection interface. MapLibre's worker is emitted as a hashed same-origin asset using its documented Next.js/Turbopack ESM integration; no CDN scripts or relaxed CSP were introduced.

Raster topography currently provides the terrain detail. The vector preview does not claim DEM hillshade, 3D terrain or satellite coverage. A final renderer decision requires real-device GPU, memory, bandwidth and accessibility measurements. Keep Leaflet available while measuring MapLibre on representative phones.

Kartverket documents a replacement WMTS launch on **7 January 2027** and legacy maintenance through **13 April 2027**. Configuration records those dates and leaves the replacement URL unset. Re-read actual capabilities after launch; do not infer layer IDs or automatically switch on a date. The [official service notice](https://cache.kartverket.no/) and [Geonorge metadata](https://kartkatalog.geonorge.no/no/metadata/8f381180-1a47-4453-bee7-9a3d64843efa) were checked on 2026-12-30.

Source attribution is visible on both maps, with terms/design credits available alongside them. OpenFreeMap Liberty's upstream design credits are retained through the source notes. See [Liberty licences](https://github.com/hyperknot/openfreemap-styles/blob/main/styles/liberty/LICENSE.md), [Kartverket terms](https://www.kartverket.no/api-og-data/vilkar-for-bruk), [OpenFreeMap](https://openfreemap.org/) and [OSM tile policy](https://operations.osmfoundation.org/policies/tiles/). Basemaps make direct browser requests and reveal the visitor's IP and viewed tile areas to their providers; the source notes disclose third-party map requests. There is no tile prefetch, bulk download, offline archive, public Overpass call or Nominatim call. Browser/provider HTTP caching is used without a custom tile cache or service worker.

The owner reports applications submitted for Vegvesen routing, NOBIL static and DATEX; Enova NOBIL Real-time is pending. These are **owner-confirmed application statuses**, not verified account approvals. All new live data adapters return unavailable without network access. Existing Entur functionality remains in its original guide and is not mixed with sample planner records. MET, NVE/Varsom, Naturbase, Kystinfo and regional OSM are candidates with validation gates in the roadmap. Municipal and Visit Norway commercial redistribution rights remain a separate research task; no tourism content was copied.

All 11 sample points are original invented records, named “Example” and labelled TEST/synthetic in results, detail and draft. There are no invented live charger states, ferry waiting times, road warnings, travel times, toll prices or road-route lines. Sample stops are not geocoded origin/destination inputs. Drafts disappear when leaving the workspace; accounts, persistence, sharing and route calculation remain future work.

## Privacy, quotas and failure handling

- Geolocation is requested only after Start location. It requires a secure browser context. Stop, denied permission, hidden document and unmount clear the watch/current fix. Late callbacks are ignored. Synchronous browser failures receive a manual-exploration fallback. The hook does not upload fixes, write storage, retain history, update the URL or automatically move the map to the fix. Device/browser geolocation services remain outside this application's control.
- Queries are clipped to the Helgeland pilot bounds. A 300 ms debounce and cancellation prevent obsolete query results from replacing current results. Success responses alone enter a 24-entry, 60-second TTL/LRU memory cache. Twelve uncached queries per minute are allowed per workspace instance.
- Those limits protect the **local sample adapter only**. They are not a distributed security boundary, a provider quota guarantee or a cap on map tile requests. Before live adapters, enforce allowed queries, timeouts, schema validation, shared upstream budgets, freshness and cost ceilings server-side.
- Disabled adapters, synthetic outage/quota scenarios, empty results, loading, tile/style failures and initialization failures have explicit messages. No unavailable source silently supplies invented data. The sample list remains usable during map failures, and the renderer can be changed manually.
- Controls have labels, category pressed states, visible focus, generous touch controls and non-drag reorder buttons. List selection provides an alternative to the canvas. Motion-sensitive map focus uses no animation. This is not a screen-reader or WCAG certification.

## Verification results

All checks were local; no production deployment was used for these results.

| Check | Result |
| --- | --- |
| `npm.cmd run lint` | Passed. |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false` | Passed. |
| `node --test tests/travel-planner.test.mjs` | 7/7 passed: production gate, clipping/validation, quota window, TTL/LRU, fixture provenance/filtering, disabled/failure adapters and cache/quota/abort behavior. |
| `npm.cmd run build` with process flag true | Passed; 60 static pages generated, `/map` static, existing Entur route retained. |
| `node scripts/check-seo-foundation.mjs` | Zero errors; three documented redirect-stub sitemap warnings. |
| `node scripts/check-aeo-foundation.mjs` | Zero errors; two documented public-directory llms warnings. |
| `CHECK_ROUTES_ORIGIN=http://127.0.0.1:3101` with `node scripts/check-public-routes.mjs` | 53 checks, zero errors, including existing redirects, robots and sitemap. |
| Local production browser with flag true | Original “Featured routes” map present; no preview location control; canonical remains `https://tripsnorway.com/map`. |
| Local Chromium browser, ordinary preview run | Both renderers load; category clear/select, sample draft add/remove, disabled NOBIL, synthetic outage/quota, existing-map toggle, keyboard activation and reduced-motion checks passed. Zero uncaught page errors/console errors in the clean interaction run. One existing Motion warning explains enabled reduced motion. |
| Responsive checks | No page horizontal overflow at widths 320, 375, 390, 768 and 1440. Vector attribution fits its map at 375 pixels. Desktop and mobile screenshots inspected. |
| Synthetic geolocation browser checks | Eleven assertions passed, including no automatic request, explicit start, stop/clear, denial, synchronous failure, hidden document, unmount, unchanged storage keys/URL and production guard/canonical. No actual device location was requested. |
| Deliberately blocked Kartverket/OpenFreeMap requests | Five assertions passed: error messages, retained list, manual renderer recovery, mobile attribution and overflow. Expected failed-request console errors occurred during these injected outages. |
| `git diff --check` | Passed. |
| Dependency review/audit | One direct exact dependency, 23 new lock entries, no existing package versions replaced/removed; two existing dependencies lose dev-only classification because they are now shared. Install used `--ignore-scripts`. Production audit: zero advisories. Full audit: one pre-existing moderate dev-only minimatch advisory, unchanged from pre-install baseline. |

The existing advisory is [GHSA-p9q2-3w37-w9wr](https://github.com/advisories/GHSA-p9q2-3w37-w9wr), affecting minimatch `>=11.0.0 <11.0.25` under `@typescript-eslint/typescript-estree`; the published patched range starts at 11.0.25. It concerns compile-time CPU exhaustion with crafted patterns. Schedule a scoped compatible development-toolchain maintenance task; no unrelated audit fix was applied here.

Development font downloads were restricted by the local execution environment, so the development server used Next's font fallback. The production build completed with font network access. Browser verification used desktop Chromium with simulated narrow viewports and synthetic geolocation. iOS Safari, real Android/GPU pressure, screen readers, measured colour contrast, full performance budgets and provider account calls remain unverified. The production website's live crawlability check was not repeated because nothing was deployed.

## Phase 2 recommendations and owner steps

1. Obtain provider responses for the three submitted applications; validate access and contractual conditions through approved server-side configuration. Confirm schemas, quotas, attribution, cache/redistribution rights and failure behavior before enabling any adapter. Do not reapply or expose keys in browser bundles.
2. Recheck the new Kartverket capabilities after 7 January, then explicitly approve/test a migration before the legacy maintenance period ends. Keep current/fallback source definitions centralized.
3. Select and independently verify at least 30 licensed Helgeland POIs with source, coordinates, update date and field-level rights. Research municipal/tourism feeds and Visit Norway separately. Scope any OSM-derived regional database with ODbL obligations and an approved refresh/import process.
4. Add the first real bounded server adapter on Vercel, with caller policy, input/schema validation, private credentials, timeout/abort, timestamps, quota ledger, abuse controls, caching and a hard budget. Decide whether an existing infrastructure primitive can enforce shared limits before adding services. No paid activation without owner approval.
5. Validate ferry-aware waypoint routing against Fv17 journeys before adding detours, route progress or cost estimates. Reuse/extend Entur only after planned-date/direction/crossing-time checks. Keep weather and safety information timestamped and non-comprehensive.
6. Test MapLibre and Leaflet on actual low/mid-range phones and assistive technology, quantify load/GPU/network cost, review security/Permissions-Policy and third-party privacy disclosures, and choose the production renderer. Preserve `/map` server content and canonical; arbitrary filters/routes must not create indexed pages.

No database or cloud provisioning is needed for this local foundation. Incremental paid infrastructure cost is **zero**; local development and free third-party basemap requests still consume network/provider resources and carry no availability guarantee. Production operating cost cannot be certified until expected traffic, provider grants, enforced budgets and actual usage are measured. Phase 2 implementation and any production rollout await owner approval.
