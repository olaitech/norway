# Development checkpoint proposal — Phases 3C.1 and 3C.1.1

Prepared **31 December 2026** for owner approval. Proposal only: **do not stage, commit, push, merge or deploy** without explicit approval for the action. No application source, dependency, credential or infrastructure change was made during this checkpoint preparation; this report is its only proposed project-file addition. The existing uncommitted implementation is preserved.

## Repository and decision

- Root: `C:/Users/kewin/Documents/norway`.
- Branch: `feature/travel-planner`, upstream `origin/feature/travel-planner`.
- HEAD and previous approved remote checkpoint: `95ffcbd935e9873e9ddec6f59760c61a8f0f4e0a`.
- Origin: `https://github.com/olaitech/norway`.
- Read-only remote verification: feature branch still `95ffcbd935e9873e9ddec6f59760c61a8f0f4e0a`; `main` still `9177dd2fce5fca8a9ac439fdf815ddfd39b18fd1`. No fetch, ref update or push.
- Initial scope: **19 changed files** (10 tracked modifications, nine additions). This report adds one addition: **20 proposed files**, 10 modifications and 10 additions, no deletion/rename.
- Index remains empty. All 19 implementation files match the content hashes recorded after final Phase 3C.1.1 validation. No unrelated non-ignored change was found.
- Proposed commit message: `feat: integrate MET weather and expand map workspace`.
- Decision: **ready for owner approval of the exact local source commit**, with the disclosed development advisories and production blockers. The feature-branch push is technically eligible after an approved commit, fresh exact-revision/staged secret verification and a renewed remote/settings check; **push is not authorized now**. Public release is not ready.

Read [AGENTS.md](../AGENTS.md), [SEO-STANDARD.md](SEO-STANDARD.md), [SECURITY-STANDARD.md](SECURITY-STANDARD.md), [security maintenance](security-maintenance.md), [permanent MET rules](travel-planner-data-sources.md#permanent-met-norway-traffic-and-cost-guardrails), roadmap and [phase evidence](travel-planner-phase3c1.md). The owner personally accepted MET terms before the earlier real-weather validation.

## Exact proposed checkpoint files

This exhaustive **20-file allowlist includes this report**. A later approval must stage explicit paths and compare the staged paths/count against this block; never use a blanket add. If content or scope changes, repeat the affected review/scans.

```text
app/api/travel-planner/weather/route.ts
docs/development-checkpoint-phase3c1-3c11.md
docs/travel-planner-data-sources.md
docs/travel-planner-phase3c1.md
docs/travel-planner-roadmap.md
scripts/check-planner-weather-live.mjs
src/components/travel-planner/PlannerNotes.tsx
src/components/travel-planner/PlannerPanels.tsx
src/components/travel-planner/PlannerWeather.tsx
src/components/travel-planner/PlannerWorkspace.tsx
src/components/travel-planner/TravelPlanner.module.css
src/components/travel-planner/useWorkspaceMode.ts
src/lib/travel-planner/leaflet-renderer.ts
src/lib/travel-planner/providers.ts
src/lib/travel-planner/weather-server.ts
src/lib/travel-planner/weather.ts
tests/travel-planner-data-expansion.browser.mjs
tests/travel-planner-weather.browser.mjs
tests/travel-planner-weather.test.mjs
tests/travel-planner-workspace.browser.mjs
```

## Scope review

| Change | Authorized phase / rationale |
| --- | --- |
| Weather endpoint, provider, pure data/time/GPS helpers, destination/stop panels | 3C.1: explicit forecast/optional warning/Nowcast requests, real timestamps/units, Europe/Oslo DST, missing-data handling, bounded local controls and production denial. |
| Planner panel/workspace/notes/provider status and scoped weather CSS | 3C.1 integration into existing UI and source/privacy disclosure; no alternative POI source or production map replacement. |
| Leaflet teardown | 3C.1 browser regression exposed removal during an active zoom timer. Wait for public zoom completion before removal; no animation disablement or dependency change. |
| Data-expansion browser selector | Existing source-quality selector now targets its own disclosure explicitly, because weather adds another disclosure. No data behavior change or weakened assertion. |
| Desktop sizing and wheel boundaries | 3C.1.1: responsive 850 px maximum map/panel grid, approximately 805 px map canvas on large desktops; smaller desktops gain about 193 px; mobile/tablet preserved. Normal page scroll restored outside fullscreen while map/fullscreen containment retained. |
| Tests, maintained bounded live validator and documentation | Direct validation/provenance for these two phases. Live validator uses fixed public reference points through local cache/gates, not a scheduler or direct MET bypass. |

Both engines, Kartverket/Leaflet default, geography, filters, route editing/undo, permission-based GPS, source attribution, public `/map`, editorial content and SEO architecture remain intact. No new imports, migrations, account provisioning, analytics, payment or infrastructure. Package manifest/lockfile, security headers, robots, sitemap, public content and existing geographic distributions are unchanged from the approved base.

## MET compliance review

Official sources rechecked **31 December 2026**: [terms, revision 5 November 2026](https://api.met.no/doc/TermsOfService), [licence](https://api.met.no/doc/License), [Locationforecast FAQ](https://api.met.no/doc/locationforecast/FAQ), [Nowcast](https://api.met.no/weatherapi/nowcast/2.0/documentation), [MetAlerts](https://api.met.no/weatherapi/metalerts/2.0/documentation). This verifies current local implementation conditions, not approval for production volume or an SLA.

| Requirement | Evidence / qualification |
| --- | --- |
| Identification | Fixed Trips Norway application/version User-Agent with public contact and repository links; HTTPS/compression, fixed official product paths and bounded same-host/path redirects. No random/fake provider identification; local random client namespace is never sent to MET. Operational contact/change-notification ownership remains a release gate. |
| Attribution / licensing | UI links MET data source and CC BY 4.0, discloses field selection/local date grouping; no endorsement claim. Official policy also lists NLOD 2.0. No official symbol assets copied; existing Lucide icons supplement source codes/text. MIT icon notices would be required if official assets are later vendored. |
| Caching | Three-decimal idempotent coordinate keys; Expires, Cache-Control/Age, exact Last-Modified and ETag conditionals; no-store refusal, no-cache stale; 304 preserves retrieval versus validation time. Product floors: Nordic core 30 minutes, outside conservative core three hours, Nowcast five minutes, shared warnings ten minutes; longer headers respected. Bounded 64-entry server cache, fresh-key retention and concurrent deduplication/tombstones prevent stampedes/cache-bypass churn. |
| Traffic | Official terms require total traffic below 20/sec plus product intervals. Internal initial requirement is **five actual upstream HTTP requests/sec across the entire application**, including redirects. Local implementation adds one start/sec, one operation in flight, 20 starts/minute, 500/day, per-client 12 POST/minute and aggregate 60/minute. These are conservative safety choices, not official allocations. |
| Distributed limit | **Not verified/provisioned.** Memory/globalThis limits and caches are process-local and reset on restart. They cannot guarantee the five/sec limit across production instances. Public weather remains blocked pending shared atomic admission, cache/deduplication/cooldown and trusted client-abuse controls. Parallel instances/restarts must never be used to bypass terms. |
| Warnings | One shared current feed, no automated poll, at least ten minutes between fetches or longer headers. Rounded-point polygon matching; severity/area/validity/full source text/link retained; stale/expired data explicitly not current. No returned warning does not imply safety. Beta GeoJSON unsuitable for high-volume production remains a transport/lifecycle release gate. |
| GPS / hidden app | No GPS-to-weather request wiring. Pure Phase 4D helper requires opt-in, visible app, configurable initial **5 km movement and expired cache**, subject to all provider limits. Explicit destination requests use the same gateway. No POI/pan/zoom/fix-driven weather loading; hidden browser loading refused. |
| Privacy / costs | Server proxy sends rounded selected-place coordinates/product, not browser IP, dates, route labels or GPS history. No new persistent tracking/analytics. Aggregate in-memory counters contain no location history. Local caches are memory-only; no secret needed for these open endpoints. No paid fallback, resource provisioning or quota increase. Hosting/shared-control costs remain plan/traffic dependent. |

**Production denial is explicit in both paths:** `isTravelPlannerEnabled` requires development and the preview flag; the weather endpoint uses it, while the reusable provider independently rejects `NODE_ENV=production`. Human terms acceptance is an additional server-only gate, never browser-enabled. Existing production-build tests with both flags true return GET/POST weather **404**, `no-store`, `noindex, nofollow`; no upstream operation. Production `/map` is 200/canonical and contains no planner workspace.

## Focused security assessment

Bounded source diff review using the installed security-audit skill's diff workflow, one reviewer, no full audit/delegation/probing. Reviewed changed endpoint, provider/cache/backoff, response geometry/time parsing, UI text/links, map teardown, responsive scrolling and test/validation entry points. Assumed attackers: same-origin local preview clients, hostile cross-origin requests and untrusted provider content. No compatible full-audit baseline or production security certification is claimed.

No new blocking exploitable defect was identified for the documented **local-only** scope. Input keys/products/coordinates and byte/time limits are enforced. Outbound host/product paths are fixed; redirects bounded. Provider fields/units/geometry/strings are validated; React renders warning text without HTML injection, source links are allowlisted. Errors avoid upstream internals/secrets. Client namespaces are explicitly **not authentication**; rotation still hits local aggregate/provider caps. Production requires trusted shared abuse controls.

The all-instance rate-limit gap, process restart/cache reset, beta warning lifecycle, operational monitoring and lack of public-release audit remain disclosed blockers rather than claims of production protection. Existing security controls were not weakened. No credential, environment, security-report, dependency, permission or infrastructure file is in the proposal.

## Dependency advisory assessment

Fresh full audit: **two moderate development-package findings**, no new finding versus the accepted previous assessment. Production-only audit: **zero**. Full audit exits 1 because findings exist; this is recorded, not suppressed. No dependency update or audit fix was run.

| Installed package | Advisory / fixed release | Exposure and disposition |
| --- | --- | --- |
| `minimatch` **11.0.19**, nested under `@typescript-eslint/typescript-estree` | [GHSA-p9q2-3w37-w9wr](https://github.com/advisories/GHSA-p9q2-3w37-w9wr), CVE-2026-162207, fixed 11.0.25; [GHSA-69rp-mmxg-f33g](https://github.com/advisories/GHSA-69rp-mmxg-f33g), CVE-2026-162208, fixed 11.0.23. Both covered by >=11.0.25 in this major. | Transitive development/lint dependency, not a new weather runtime import. First issue concerns untrusted glob compilation; second also affects fixed patterns matching hostile Unicode strings/filenames. Do not dismiss the second solely because patterns are trusted. Untrusted checkout/CI input remains development exposure. |
| `@isaacs/nonrecursive-glob-match` **1.1.9** | GHSA-69rp-mmxg-f33g, CVE-2026-162208; fixed **1.1.11**. | Transitive matching engine in the development dependency chain. No request-controlled file/glob processing was added. Hostile repository/CI filenames remain relevant. |

Official GitHub advisories and npm audit rechecked on the verification date; audit reports fixes available. A compatible, separately scoped update to both fixed dependency versions should follow security-maintenance.md and repeat validation; target compatibility has not been exercised here. These existing findings **do not block this local development checkpoint**; they remain tracked maintenance/release risk, not a waiver or claim that development tools are harmless. Public release needs a fresh risk decision/audit.

## Validation evidence

All 19 implementation files match the private final Phase 3C.1.1 hash inventory. Existing complete build/browser evidence therefore remains applicable without rerunning provider calls. New checkpoint-time checks are distinguished below.

| Gate | Result / evidence |
| --- | --- |
| Fresh Node, lint, TypeScript | **78/78**, lint zero warnings, `tsc --noEmit` pass. Tests use synthetic provider responses; no new live MET requests for this checkpoint. |
| Fresh SEO/AEO | Both pass; existing redirect-stub/public-llms notices remain known. No SEO rebuild. |
| Retained exact-source production build | Pass, exit 0; source hashes unchanged since the final 3C.1.1 build. |
| Retained browser regression | **196 assertions**: 113 existing geography/terminology/interactions/touch/routing/data/weather plus 83 expanded-workspace assertions. No runtime errors recorded. Both engines, all requested desktop sizes, tablet/mobile/orientation, categories, route/undo, synthetic GPS, keyboard focus/Escape/fullscreen, single sidebar, page scroll and warning/failure states. |
| Retained public/crawlability | **155 route checks**, zero errors, 14 existing optional-image warnings. Live crawlability **10 PASS EXACT**, zero warnings/failures. Production provider gates and public `/map` preserved. |
| Real MET evidence from 3C.1 | Five Norwegian public reference points; bounded run **9 local requests, 7 upstream**; shared warning/forecast cache hits. Distinct from browser fixtures and not repeated during checkpoint preparation. |
| Accessibility limits | Keyboard/labels/44 px weather controls, focus return, no horizontal overflow and scroll behavior checked. No physical-device, actual screen-reader, Safari/Firefox or WCAG conformance certification. Field Web Vitals not measured by this checkpoint. |
| Gitleaks 8.30.1 | Fully redacted working tree, available history and **exact proposed 20-file snapshot** scans all **passed, exit 0, zero findings**. History covered 189 text commits in the non-shallow available repository. Results and content manifest remain private; any later nonzero result blocks approval readiness. |

## Vercel and remote verification

Read-only connector confirmed project **norway**, its Trips Norway domains and the existing canceled feature deployment for `95ffcbd`. The connector's project response omitted Ignored Build Step; the existing signed-in [Build and Deployment dashboard](https://vercel.com/olaitechs-projects/norway/settings/build-and-deployment) was inspected read-only. **Behavior: Only build production**. Displayed command checks production environment and skips other builds; Save was disabled. No field, setting, billing or resource was changed. TillaLand was not inspected or changed.

Latest production deployment: **READY**, main SHA `9177dd2fce5fca8a9ac439fdf815ddfd39b18fd1`, unchanged. Latest feature checkpoint deployment is **CANCELED** at `95ffcbd935e9873e9ddec6f59760c61a8f0f4e0a`. Production-only is not a universal deployment lock: a future main push can still build, and settings must be rechecked at approved push time. No deployment was triggered here.

## Exclusions, scanning and remaining blockers

Exclude all `.security-audit/`, `output/`, `.playwright-cli/`, `.next/`, `node_modules/`, environment/credential files, temporary downloads, screenshots, browser traces, scanner packets/reports and generated output. These paths remain ignored and preserved; none belongs to the exact allowlist. No unrelated non-ignored untracked file was found. Do not broadly stage later files that appear.

Private checkpoint evidence: `.security-audit/checkpoints/phase3c1-3c11/`. The working-tree scanner uses default rules with reviewed vendor/build/Git/private-report bulk exclusions, **not** blanket test/JSON/env exclusions. History uses default rules without project suppressions; non-shallow available local history only, not deleted/unavailable remote history. Exact files are copied to an ignored review snapshot, checked for identical hashes/set, and scanned with default rules **without the private-directory exclusion**. All matches/redaction reports stay private; no secrets are reproduced in this report. The private inventory is not a full-audit baseline.

Before a public release: shared distributed five/sec admission and cache/circuit controls; trusted client-abuse identity; reviewed supported warning transport/CAP updates/cancellation; operational contact/change monitoring; physical-device/assistive-technology/browser checks; updated dependency risk decision and explicitly scoped full security audit. Future automatic GPS needs consent/privacy review and the documented movement/freshness/visibility guards. Live road routing and Kartverket's post-7 January 2027 WMTS verification remain separate existing gates. No new paid service is enabled to resolve any gate.

Owner approval is the next required action. No staging, commit, push, merge, deployment, infrastructure change, credential change, migration or paid activation has occurred.
