# Development checkpoint — Phase 4D.1 / 4D.1.1

Prepared 1 January 2027 (Europe/Oslo) for local owner review on `feature/travel-planner`.

**Status: implementation and recorded validation are ready for owner review; fresh confirmation of Vercel's “Only build production” setting remains outstanding.** This document proposes a development checkpoint, not a release, a completed repository-wide security baseline or completion of all Phase 4D work. No staging, commit, push, merge or deployment is authorized or performed.

Proposed commit message:

```text
feat: add live GPS discovery and refine mobile planner UX
```

## Baseline and change review

The local branch and HEAD remain at the previous published checkpoint, `a389293d607f8b9d8ef9b73918aa87abec98eb74`. All 20 existing changed/new files were inventoried and compared with the final Phase 4D.1.1 SHA-256 inventory: **20 matches, zero differences**. The changed-file set is unchanged. This checkpoint adds only this document; it does not modify application code, dependencies, configuration or the existing documentation changes.

The review covers the combined tracked diff and new authored files listed below, against that checkpoint. It includes GPS lifecycle and privacy boundaries, both renderer follow implementations, nearby geometry/filtering/loading, compact layout and accessibility behavior, authored test coverage, phase/roadmap updates and the two security-maintenance/Dependabot documentation changes. No new blocking source finding was identified in this focused review. It is not a repeated full security audit, broad history/variant investigation or deployed-provider certification.

The package manifest SHA-256 is `f68ab811dd3f46cf199396d8dd128dccd8bf4e99ee722dbbdf7c42375143fced`; the lockfile SHA-256 is `bd274bb06a7bb4e2bf79cde214732959a4d0b917b603b8e12cdb6e33ec8b1a55`. Neither dependency file is proposed for inclusion. Private inventory, review and scanner evidence remains under the locally ignored `.security-audit/`; an inventory is not a compatible completed AI-audit baseline.

## Exact proposed file list

These **21 files only** form the approval proposal. M means modified relative to the published checkpoint; A means newly authored and currently untracked. The list is not staged.

| Status | File | Purpose |
| --- | --- | --- |
| A | `docs/development-checkpoint-phase4d1-4d11.md` | This sanitized approval record |
| A | `docs/dependabot-security-status-2026-12-31.md` | Dated monitoring observations, remaining findings and separate remediation proposal |
| M | `docs/security-maintenance.md` | Maintenance/manual-review procedure and production-only build safeguard |
| A | `docs/travel-planner-phase4d1.md` | Phase 4D.1 implementation and 4D.1.1 refinement evidence/limits |
| M | `docs/travel-planner-roadmap.md` | Accurate milestone status and remaining gates |
| A | `src/components/travel-planner/PlannerLocationControls.tsx` | Consent, GPS/follow status and compact controls |
| M | `src/components/travel-planner/PlannerMap.tsx` | Existing map integration and camera coordination |
| M | `src/components/travel-planner/PlannerPanels.tsx` | Existing details/discovery presentation |
| M | `src/components/travel-planner/PlannerWorkspace.tsx` | GPS-centred nearby workflow and compact panel integration |
| M | `src/components/travel-planner/TravelPlanner.module.css` | Scoped responsive layout, readability and targets |
| M | `src/components/travel-planner/usePlannerLocation.ts` | Foreground location lifecycle and cleanup |
| M | `src/lib/travel-planner/discovery.ts` | Bounded nearby filtering, ranking and coverage states |
| M | `src/lib/travel-planner/geometry.ts` | Actual-geometry straight-line distance helpers |
| M | `src/lib/travel-planner/leaflet-renderer.ts` | Leaflet follow/position behavior |
| A | `src/lib/travel-planner/location.ts` | Pure GPS quality/follow helpers |
| M | `src/lib/travel-planner/maplibre-renderer.ts` | Equivalent MapLibre follow/accuracy behavior |
| M | `src/lib/travel-planner/types.ts` | Existing planner contract extensions |
| M | `tests/travel-planner-interactions.browser.mjs` | Existing interaction regression expectations |
| A | `tests/travel-planner-location-native.browser.mjs` | Native-browser geolocation coverage |
| A | `tests/travel-planner-location.browser.mjs` | Deterministic lifecycle/discovery browser coverage |
| A | `tests/travel-planner-location.test.mjs` | Pure location, geometry, filtering and performance tests |

Exclude `.security-audit/`, all `output/` evidence including screenshots/reports/generated browser harnesses, test results/traces, `.next/`, `node_modules/`, caches, logs, environment files, credentials and private package/audit data. Authored source tests above are included; their generated artifacts are excluded. No credential, private audit report, screenshot, dataset import, dependency file, workflow or infrastructure change is in the proposed list.

## Verified milestone scope

Phase 4D.1 extends the existing workspace, hook, renderers and licensed regional data. Browser permission follows explicit consent; non-location planning remains available. A single guarded foreground watch exposes status, accuracy, update age and optional reliable heading. Stop, denial/revocation, hidden page and unmount clear location-dependent state without deleting the route. Foreground recovery requires an explicit restart; background tracking is not promised. GPS fixes/history are not persisted.

Both engines support explicitly enabled follow, preserve zoom, bound camera updates and pause after manual map movement, selecting a place or fitting a route. Nearby discovery uses the latest GPS fix with 1/5/15/25 km radii, access/category/radius filtering before the cap and distance ranking. Distances identify straight-line reference-point or nearest mapped-segment interpretation. Existing bounded Helgeland/western Lofoten data loading, attribution, warnings and limited/no-match/unavailable distinctions remain; detailed nationwide coverage is not claimed.

Phase 4D.1.1 resolves the four documented Chromium usability findings: collapsed small/landscape map space, delayed first nearby distance, hidden revocation status during editing and small secondary text/touch targets. Compact controls and expandable information reuse the single panel scroll surface; explicit workflow actions bring results into view once, while GPS movement never scrolls it. Desktop space, safe-area/dynamic viewport handling, keyboard access and reduced motion are preserved.

Kartverket/Leaflet remains default with MapLibre supported. The original production `/map`, route editing and weather functionality remain intact. GPS movement does not initiate routing, remote POI searches, reverse geocoding, MET/Entur calls or location analytics. Intentional map centring/following can load tiles for the viewed area. Existing server/provider/security guards remain; no live provider or automatic GPS weather is activated.

## Reused validation evidence

The evidence below was recorded on 31 December 2026 for the exact application/test/documentation content confirmed by the 20-file hash comparison. Tests/builds were not repeated for this documentation-only checkpoint. Hash equality verifies source identity, not that advisory databases, external services or ignored environment configuration can never change.

| Check | Recorded result |
| --- | --- |
| Node regressions | 84 passed, zero failures |
| Existing browser regressions | 197 assertions passed across eight suites |
| GPS lifecycle/discovery browser checks | 128 passed across both engines, desktop/mobile |
| Seven-viewport targeted QA | 126 passed: original 120 plus two usable landscape pan and four keyboard Info checks |
| Additional short landscape/tablet | 54 passed across 568×320, 667×375, 1024×400 and both engines |
| TypeScript, lint, production build | Passed; final build used authorized access to existing public font assets |
| Runtime/provider behavior | Zero uncaught runtime errors; no additional application provider requests from simulated GPS movement in tested flows |
| SEO/AEO | Passed with existing three redirect-stub and two public-llms notices |
| Public route sweep | 155 checks, zero errors; 14 existing optional-image warnings |
| Production guards | Original `/map` 200/canonical with no planner; six planner API GET/POST probes 404/no-store/noindex |
| Live crawlability | 10 PASS EXACT, zero warnings/failures; dated evidence, not repeated at this checkpoint |

All seven requested sizes were covered in both engines: 320×568, 390×844, 412×915, 768×1024, 844×390, 1366×768 and 1920×1080. Relevant before/after screenshots were actually visually inspected during Phase 4D.1.1; this checkpoint reuses that recorded review. At 320×568, nearby map/panel space improved from 93/51 to 136/137 px; search from 15/0 to 113/112 px. At 844×390, nearby improved from 67/71 to 176/166 px; search from 0/4 to 129/119 px. Desktop dimensions were retained. No horizontal overflow or extra planner scroll surface was measured.

Nearby CPU measurements for the existing 2,095 records and 100 moving-point queries at 25 km were median 0.73 ms, p95 1.50 ms, maximum 2.81 ms on Node 24.19.0. These are local measurements, not physical-device rendering or field Core Web Vitals.

Local-only evidence is retained in `output/playwright/travel-planner-phase4d1/`, `output/playwright/travel-planner-phase4d11/` and private `.security-audit/phase4d11/`. None is included in the proposed file list. See [the phase record](travel-planner-phase4d1.md) and [roadmap](travel-planner-roadmap.md) for detailed scope and remaining work.

## Fresh secret scanning

Fresh **Gitleaks 8.30.1** scans on 1 January 2027 passed: working tree **zero findings, exit 0** (approximately 18.09 MB), available local history **zero findings, exit 0**, **190 commits** (approximately 6.63 MB). Both use full `--redact=100` redaction and ignore inline allow comments. Default Gitleaks rules are retained; the working-tree scan excludes only vendor/build/Git/private-report bulk, with no blanket first-party environment/test/output exclusion. History uses default rules without project suppressions. Available local history is not shallow; no fetch or history rewrite is performed. Reports/logs stay private under `.security-audit/checkpoints/phase4d1-4d11-2027-01-01/`. This scan is not a repository-wide AI security audit.

## Dependency and security-maintenance status

The unchanged dependency evidence was recorded on 31 December 2026: 476/476 package/version pairs verified as public, credential-free metadata on the official npm registry; `npm audit` reported **two moderate development-only vulnerable packages** (exit 1), and `npm audit --omit=dev` reported **zero** (exit 0). No audit fix or dependency update occurred. These are dated audit results, not a claim of a fresh 1 January advisory check or absence of other defects.

| Existing package | Advisory | Recorded patched floor |
| --- | --- | --- |
| `minimatch@11.0.19` under typescript-estree | GHSA-p9q2-3w37-w9wr, CPU denial of service | 11.0.25 |
| `minimatch@11.0.19` | GHSA-69rp-mmxg-f33g, memory retention | 11.0.23 |
| `@isaacs/nonrecursive-glob-match@1.1.9` | GHSA-69rp-mmxg-f33g | 1.1.11 |

This is two vulnerable packages, two distinct advisories and three package/advisory matches. Development/CI exposure remains relevant; no application exploit is claimed. Remediation requires a separately authorized compatible dependency change and validation.

The included [Dependabot status](dependabot-security-status-2026-12-31.md) records dated graph/alerts/security-update checks, security updates enabled/unpaused, auto-merge disabled and unmerged PR #4. Its proposed weekly YAML and dependency targets are proposals, not implemented settings or installed fixes. Alert-count/advisory reconciliation and owner notifications remain open. The maintenance documentation preserves manual review and production-only build requirements. This checkpoint does not repeat those external monitoring checks or activate scheduled updates.

## Production and Vercel verification

Fresh read-only GitHub API checks confirmed:

- Production `main`: `9177dd2fce5fca8a9ac439fdf815ddfd39b18fd1`, unchanged from the recorded production baseline.
- Published `feature/travel-planner`: `a389293d607f8b9d8ef9b73918aa87abec98eb74`, unchanged.

Fresh read-only Vercel checks for the Norway project show `tripsnorway.com` resolves to the same READY production deployment, `dpl_2QpuhQv85pdEp9SVUpWyxtAW3fHM`, built from `main` at `9177dd2fce5fca8a9ac439fdf815ddfd39b18fd1`. No production change was made.

**Current “Only build production” confirmation remains open.** The scoped project API omits the Ignored Build Step and production-branch setting. Browser dashboard access is unavailable/blocked in the available tools. Historical direct observation and owner confirmation on 31 December 2026 record “Only build production”; these are corroboration, not fresh verification. Owner confirmation is pending for that setting and production branch `main` at [Norway build settings](https://vercel.com/olaitechs-projects/norway/settings/build-and-deployment). No setting was saved or changed, and no authentication repair or credential request was attempted.

## Remaining acceptance and release gates

- Owner review of this exact file list and the existing implementation/evidence; resolve the fresh Vercel setting confirmation above before treating all checkpoint checks as complete.
- Physical iOS/Android: safe areas, real permission dismissal/revocation, software keyboard, touch/fullscreen/orientation, actual GPS accuracy/heading/staleness and browser/device suspension/recovery. Chromium viewport emulation does not certify those behaviors.
- Safari/Firefox and assistive-technology checks, including screen readers and focus behavior with real mobile controls. Long content can still require ordinary single-panel scrolling.
- Separately authorized remediation/retesting of the two moderate development dependency findings, and monitoring/advisory reconciliation.
- TRIPS-S1 full pre-release security audit and actual deployed/provider-boundary acceptance. The limited prior source review and this hash inventory do not satisfy that gate.
- Route-progress calculation, distributed provider controls and automatic GPS weather remain separate future work; the entire Phase 4D is not complete.
- Any later proposed push requires explicit authorization and exact-revision secret scanning after material changes. Checkpoint approval does not itself authorize staging, committing, pushing, merging or deployment.
