# Local development checkpoint proposal — Phases 3B and 3B.1

Prepared 31 December 2026 for owner review. **Proposal only: do not stage, commit, push, merge or deploy without separate owner approval.** This report does not authorize those actions or waive release/security gates.

Repository root: `C:/Users/kewin/Documents/norway`.

- Current branch: `feature/travel-planner`, tracking `origin/feature/travel-planner`.
- Current HEAD and approved Phase 1–4A base: `9fcc022638d32106226969ebb08eae9bd6f2c59a`.
- Configured origin: `https://github.com/olaitech/norway`. Read-only `git ls-remote` confirms the remote feature branch remains at `9fcc022638d32106226969ebb08eae9bd6f2c59a` and remote `main` at `9177dd2fce5fca8a9ac439fdf815ddfd39b18fd1`. No fetch/push or ref change.
- Index: empty. Initial working tree: 20 modified tracked files and eight untracked proposal files. This report adds one more untracked file.
- Intended checkpoint: **29 exact files**, comprising 20 modifications and nine additions, with no deletions or renames.
- Proposed commit message: `feat: expand geographic discovery and refine map UX`.
- Readiness: **ready for owner approval of a local source commit** with the disclosed development advisories. **Push readiness remains conditional on current Vercel build-skipping verification**, which could not be completed through the available interfaces. Application source has not changed during checkpoint preparation. Nothing has been staged or committed.

## Included scope

Phase 3B adds bounded Helgeland/western Lofoten geographic discovery, conservative identity deduplication, provenance/licensing/freshness validation, regional caching and failure handling, two maintained offline data tools and 21 actual mapped path segments. The resulting distributions contain 2,095 unique source records. The original 793 OSM and 100 official town reference files remain unchanged.

Phase 3B.1 adds shared zoom/map-width marker sizing with separate interaction targets, clearer path casings/selection, useful category-specific detail facts, geometry-derived **Mapped segment length**, visible safety/attribution and expandable **Source & data quality**. Both engines, geographic search, draft editing/undo, GPS permission controls and the single-scroll workspace are retained. Kartverket/Leaflet remains the default; MapLibre remains supported.

The three new JSON files are intended, licensed application data distributions, not browser/download artifacts. Their provider IDs, source links, dates and ODbL credit remain with the data and in the README/UI. National overview records are subsets, not a complete inventory. Source records have not all been independently verified; schematic lines and mapped hiking segments are not presented as real driving routes or complete hikes. No new provider account, telemetry, payment, database or infrastructure was activated.

## Exact proposed commit files

This allowlist is exhaustive, **including this report**. A future approval must stage explicit paths and verify the staged set against these 29 paths; do not use a broad staging command. Preserve any additional or excluded work that appears later. Revalidate changed content and scans if this set or its contents change.

```text
docs/development-checkpoint-phase3b-3b1.md
docs/travel-planner-data-sources.md
docs/travel-planner-phase3b.md
docs/travel-planner-roadmap.md
public/data/travel-planner/README.txt
public/data/travel-planner/helgeland-expansion.json
public/data/travel-planner/lofoten-osm.json
public/data/travel-planner/norway-overview.json
scripts/check-planner-data.mjs
scripts/prepare-planner-region.mjs
src/components/travel-planner/PlaceSearch.tsx
src/components/travel-planner/PlannerNotes.tsx
src/components/travel-planner/PlannerPanels.tsx
src/components/travel-planner/PlannerWorkspace.tsx
src/components/travel-planner/TravelPlanner.module.css
src/lib/travel-planner/category-icons.ts
src/lib/travel-planner/discovery.ts
src/lib/travel-planner/geographic.ts
src/lib/travel-planner/geometry.ts
src/lib/travel-planner/leaflet-renderer.ts
src/lib/travel-planner/maplibre-renderer.ts
src/lib/travel-planner/presentation.ts
src/lib/travel-planner/search-client.ts
src/lib/travel-planner/snapshot.ts
src/lib/travel-planner/types.ts
tests/travel-planner-data-expansion.browser.mjs
tests/travel-planner-geography.browser.mjs
tests/travel-planner-geography.test.mjs
tests/travel-planner-interactions.browser.mjs
```

| Group | Files | Review purpose |
| --- | ---: | --- |
| Documentation | 4 | Source registry, roadmap, phase report and this proposal. |
| Licensed public distribution | 4 | README and three deliberately prepared regional/overview data files. |
| Maintained scripts | 2 | Bounded offline preparation and structural/data-quality inventory; no scheduled importer. |
| Planner components/styles | 5 | Data loading/recovery, search, disclosures, responsive marker presentation and details. |
| Planner libraries | 10 | Validated data model, classification, deduplication/discovery, geometry, shared presentation and both renderers. |
| Regression checks | 4 | Real geography/data boundaries, UI/keyboard/source disclosure and both-engine discovery. |
| **Total** | **29** | **20 modified + nine new; zero deletions.** |

## Exclusions and preserved files

Do not include any path outside the allowlist. In particular:

- `output/`: screenshots, before/after comparisons, browser wrappers/results, downloaded/sanitized research inputs, one-off acquisition/query scripts and local benchmark reports. At initial inventory: 476 files / 67,697,280 bytes. These are preserved physically and remain ignored.
- `.playwright-cli/`: browser logs/snapshots and session artifacts. At initial inventory: 65 files / 970,817 bytes. No browser artifacts are proposed as source.
- `.security-audit/` and task-owned OS temporary review directories: private scanner reports/logs, hash inventories, review packets/gates, audit results and checkpoint preparation. Ignore rules are not encryption or a durable backup guarantee.
- `.env*` credential/configuration files, private keys, `.vercel/`, local connector/editor configuration, vendor/build/cache directories (`node_modules/`, `.next/`, `out/`, `build/`, `coverage/`), `*.tsbuildinfo` and generated `next-env.d.ts`. No environment values or credentials belong in the proposal.
- Unchanged files: `package.json`, `package-lock.json`, production `app/map/`, `app/api/travel-planner/`, security headers/configuration, `AGENTS.md`, both permanent standards and the original two geographic JSON distributions. They are preserved and require no re-staging.
- The historical Phase 1–4A checkpoint report is retained unchanged. Its old SHA/remote-branch/settings observations describe that earlier task, not current Git state or current deployment authorization.

Existing root ignores cover `/output/`, `/.playwright-cli/` and `/.security-audit/`; no ignore or scanner-suppression changes were added for this checkpoint. No tracked files were found under these artifact/private or build directories. The existing tracked `.env.example` template is unchanged and excluded from the proposal; actual environment files are excluded. No unrelated modified/untracked source was identified among the initial 28 paths. Do not delete excluded material to obtain an apparently clean tree.

Screenshot links in the phase report refer to excluded local evidence and will not become portable GitHub image links in this source-only checkpoint. The sanitized written report remains portable. A separately approved, curated/redacted image appendix could be prepared later; do not stage whole artifact directories to repair local links.

## Validation evidence and integrity

All **28 pre-existing proposal files match their SHA-256 entries** in the accepted Phase 3B.1 validation inventory dated 31 December 2026, 03:03:43 UTC. The focused diff review gate remains available with zero findings/blockers and complete changed-source diff coverage. That inventory establishes content continuity, not a completed full-audit baseline. This proposal is the only new project file from checkpoint preparation.

The following distinguishes checks refreshed for preparation from accepted implementation evidence carried forward after the hash comparison. No application changes justify repeating the entire browser/build cycle solely for this documentation proposal.

| Check | Result / evidence scope |
| --- | --- |
| Node regressions, refreshed | **57/57 passed**, zero failures/skips. |
| Browser regressions, accepted unchanged implementation | **89 assertions passed**: geography 19, terminology 12, interactions/GPS 8, touch 6, routing contracts 16, expansion/UX 28. Chromium desktop/mobile/touch emulation; no runtime exceptions reported. GPS fixes, outages and routing contract responses are explicitly synthetic, not real location/live provider validation. |
| ESLint / TypeScript, accepted unchanged implementation | Passed; no new lint warnings; standalone `tsc --noEmit` produced no diagnostics. |
| Production build, accepted unchanged implementation | Passed, exit 0. No deployment performed. |
| Public routes/canonicals, accepted unchanged implementation | **155 checks, zero errors**, 14 existing optional Open Graph URL warnings. |
| Production preview/API gates, accepted unchanged implementation | `/map` retains its canonical and no preview workspace; preview places/routes GET and POST return 404, `no-store`, `noindex, nofollow`. |
| SEO / AEO, accepted unchanged implementation | Passed with three known redirect-stub and two intentional public-llms warnings. No indexed POI/filter routes added. |
| Live crawlability, accepted unchanged implementation | **10 PASS EXACT**, zero warnings/failures. This preparation did not make a new production crawl or alter production. |
| Dependencies, refreshed | Production audit: **zero findings**, exit 0. Full audit: **two moderate development package findings**, zero high/critical, exit 1. Nonzero exit remains disclosed, not suppressed or fixed. |
| Focused security review, accepted unchanged source plus proposal inspection | Zero findings/blockers in the existing bounded review; imported text/links/icons, fixed destinations, geometry limits, cache/response budgets and production gates retain their controls. No full AI security audit or remote configuration certification. |
| Gitleaks working tree / available history / exact proposal, refreshed | **8.30.1, exit 0, zero findings** in all three scopes, including direct scans of all **29 files**. Final report wording is scanned after readiness updates; private redacted evidence is stored separately. |
| Working-tree integrity | No source/dependency/configuration changes during proposal preparation; staged list remains empty. Whitespace check passed and the exact 29-file list reconciles with every nonignored working-tree change. |

The two development package findings are `minimatch` 11.0.19 and `@isaacs/nonrecursive-glob-match` 1.1.9 under the ESLint/typescript-eslint tooling chain. Relevant advisories are [GHSA-p9q2-3w37-w9wr](https://github.com/advisories/GHSA-p9q2-3w37-w9wr) and [GHSA-69rp-mmxg-f33g](https://github.com/advisories/GHSA-69rp-mmxg-f33g); the latter is reported against both packages. Two package findings do not mean three distinct vulnerabilities. Dependencies/lockfile are unchanged. Remediation remains a separate scoped maintenance item; this checkpoint is not a risk waiver or production release approval.

## Gitleaks scope and limitations

The installed **Gitleaks 8.30.1** completed working-tree, available-history and all 29 direct-file scans with default detection rules, full `--redact=100`, exit 0 and zero findings. No confirmed credential leak was found. No secrets, raw matches, environment values or provider authentication state appear here. No credential authentication/rotation or history rewrite was performed or authorized. Future confirmed leaks stop the affected checkpoint/push action.

The reviewed working-tree scanner configuration excludes only vendor `node_modules`, generated `.next`, `.git` storage and private `.security-audit` evidence. It includes new/untracked project files, text browser/download artifacts and relevant ignored first-party files such as environment files if present. No blanket tests/JSON/data exemption. History uses default rules without project path suppressions. No project `.gitleaksignore` or inline `gitleaks:allow` exemption is applied. Built-in default rule allowlists remain active.

This repository is not shallow. There are **195 reachable commits** in local refs: **188 with text patches, two binary-only and five with no listed patch**. The history scanner's 188 scanned commits therefore reconciles with available text-patch coverage; it is not a missing-history pass. No fetch or ref update is performed. Unfetched/deleted/unreachable history, binary contents, recursive archive extraction and followed symlinks are outside the claimed text scan. A zero-findings result is not proof that every possible secret is absent.

Private checkpoint evidence lives under `.security-audit/checkpoints/phase3b-3b1/`; prior evidence is preserved. An exact-file hash manifest is a checkpoint integrity record, not a compatible completed unit-audit baseline. Before any later authorized push, rerun the required scans for that exact revision and verify remote conflicts and deployment settings; neither a clean scan nor this report authorizes pushing.

## Remaining risks and approval boundary

- Complete independent facility/access samples, physical-device and assistive-technology checks, WMTS transition verification and the full pre-release security audit remain open. No claim that all 2,095 locations are individually verified or that mapped trails establish safe/legal access.
- Authenticated Ruteplan/alternative routing and live ferry/provider validation remain pending. Existing local in-memory quota/cache limits are not deployment-wide public abuse/cost controls.
- The two moderate development dependency findings need maintenance triage. Remote Dependabot monitoring/notifications and branch protection remain unverified. Current Vercel Ignored Build Step verification is blocked as described in the current review below; the earlier checkpoint's canceled preview is historical evidence only.
- Local checkpoint readiness does not approve production release, merge, push, paid services or infrastructure changes. No cloud/database resources, settings or credentials were changed.

After owner approval for a local checkpoint, stage **only** the 29 explicit files, compare the staged names/count/content with the reviewed private manifest, and stop on unexpected differences. A local commit would still not authorize a push, merge or deployment. Until then, keep the index empty and preserve all excluded work.

## Current checkpoint review — 31 December 2026

This read-only application review revalidated the existing proposal rather than creating another allowlist. All 28 implementation/documentation files in the Phase 3B.1 inventory still match their recorded SHA-256 values. Only this checkpoint report is updated during preparation. The branch, HEAD, configured origin, empty index and exhaustive 29-file scope remain as listed above. Provider/data/UX changes are confined to the authorized Phase 3B/3B.1 scope; no unexpected application, dependency, endpoint, deployment or instruction changes were found.

Node regressions were refreshed: **57 passed**. SEO and AEO were refreshed with the same **three / two known warnings and zero errors**. Browser (89 assertions), lint, TypeScript, production build, route/canonical checks and live crawlability evidence remain valid for the identical implementation hashes. These are retained evidence, not a claim that every browser/build/live check ran again. Fully redacted working-tree/history/exact-allowlist scans are refreshed for the final report content. Evidence for this review is private under `.security-audit/checkpoints/phase3b-3b1/current-review/`; nothing there is proposed for Git.

### Development advisory assessment

| Installed package | Dependency path / advisory | Actual exposure and available patch |
| --- | --- | --- |
| `minimatch` **11.0.19** | Transitive development-only: `eslint-config-next` 16.5.3 → `typescript-eslint` 8.76.0 → `@typescript-eslint/typescript-estree` 8.76.0 → `minimatch` (^11.0.1). [GHSA-p9q2-3w37-w9wr / CVE-2026-162207](https://github.com/advisories/GHSA-p9q2-3w37-w9wr), and [GHSA-69rp-mmxg-f33g / CVE-2026-162208](https://github.com/advisories/GHSA-69rp-mmxg-f33g). | The first concerns compiling hostile glob patterns; the second concerns repeated hostile matching strings even with fixed patterns. It is used by lint/TypeScript project-discovery tooling, not imported by planner/application/provider code. Untrusted checkout names/configuration can still affect developer/CI availability. **11.0.25** is published and covers both stated affected ranges; its Node `20 || >=22` requirement matches this project's Node 24 and existing parent range. |
| `@isaacs/nonrecursive-glob-match` **1.1.9** | Transitive development-only beneath that `minimatch`; [GHSA-69rp-mmxg-f33g / CVE-2026-162208](https://github.com/advisories/GHSA-69rp-mmxg-f33g). | Reused matching state can retain excessive memory for hostile strings. Published **1.1.11** is the advisory's minimum patched version. The published `minimatch` 11.0.25 metadata requests **^1.1.13**, so a future repair should resolve that supported child range rather than force the older minimum. |

Registry versions/integrity metadata and official advisory ranges were checked on 31 December. A focused lockfile-only transitive update through the existing parent range is the proposed compatible repair, followed by clean-install, lint/types/build/audit checks in a separately authorized maintenance task. It has **not** been installed or compatibility-tested here. No broad override, `audit fix`, package update or lockfile edit was made.

Fresh audits confirm **two moderate affected development packages, zero production/high/critical findings**; there are two distinct advisory identifiers, with one reported for both packages. The graph is unchanged from the previous checkpoint. No production endpoint feeds these glob matchers, and no new exposure was found in Phase 3B/3B.1. These findings **do not block a local development checkpoint commit or its source-only push** on the inspected evidence, but remain an explicit owner-visible maintenance risk and are not waived for a public release. Treat untrusted checkout/configuration processing in CI as a relevant exposure; zero production findings is not a general safety guarantee.

### OSM licensing and distribution review

Reviewed official [OSM copyright guidance](https://www.openstreetmap.org/copyright), [ODbL 1.0 sections 4.2–4.7](https://opendatacommons.org/licenses/odbl/1-0/) and [OSMF attribution guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines), 31 December. Commercial use is permitted; the normalized regional/overview extracts are treated conservatively as derivative databases under ODbL.

Preserve contributor credit and direct licence links in JSON metadata, README and visible map/detail attribution. Public recipients must retain ODbL reuse rights; do not add conflicting data-use restrictions. When publicly using the derived data/map, offer the derived database or complete alterations in machine-readable form, free online. The exact JSON distributions and UI download links implement that offer; Git publication of these assets also redistributes the licensed data. Keep source notices, dates and normalization/simplification descriptions. SSR remains separately distributed under CC BY 4.0, with Kartverket credit. The ODbL data licence does not license unrelated code, tourism copy, photos, partner databases or basemap services. Future merged commercial/third-party datasets need separate compatibility review. No tourism text, imagery or proprietary database is included.

### Focused security review

Assumed less-trusted inputs: provider search responses, downloaded geographic records and owner-selected offline import files. Reviewed changed snapshot validation, stable IDs/source links/licences, factual-field allowlists, safe deduplication, category/region selection, bounded static-file caches and partial failure, geometry traversal/display and the two offline tools. Imported labels/descriptions render as text; icon markup stays an application-controlled allowlist. Offline input must be a regular JSON file resolving inside `output/`, ≤8 MB; fixed output destinations require reviewed replacement, validated records and ≤1.5 MB output. Discovery reads only five fixed same-origin assets, with byte/deadline/cache/geometry/record limits. No arbitrary provider relay, automated Overpass refresh, credential handling or new endpoint is introduced.

The existing search/routing endpoints and development flag are unchanged: production fails closed, server-side request/provenance validation remains, search has fixed upstream destination/limits and no automatic retries, and pending routing credentials/terms are not bypassed. Shared production abuse controls remain a release gate. No introduced blocking source defect was identified in this focused review; it is not a full audit, cloud certification or real-world access/safety validation.

### Vercel read-only verification and push prerequisite

The existing connector confirms project **norway** (`prj_PTEJrs0VFIjrVMDkXHCkIuIiaKom`) in **olaitechs-projects**, linked to `olaitech/norway`. It reports the feature-branch deployment for `9fcc022638d32106226969ebb08eae9bd6f2c59a` as **CANCELED** (`dpl_7A1hkGM5L3kNwvoSCNJyEnVmXnmM`), consistent with the previous owner-configured production-only workflow but not proof of today's ignore command.

Current project/detail tools omit the Ignored Build Step/ignore command. The browser bridge is unavailable; native Chrome inspection also failed because the window was minimized and the available interface could not read it. **The current “Only build production” setting is therefore unverified.** No settings, deployments, DNS, resources or billing were changed, and TillaLand was not inspected or modified.

Before any separately approved push, verify [Trips Norway Git settings](https://vercel.com/olaitechs-projects/norway/settings/git) still use **Only build production** and the intended production branch, or restore read-only dashboard access so this can be checked. A canceled historical deployment does not satisfy current-settings verification. This unresolved prerequisite affects push readiness, not the integrity of the proposed local commit. Nothing is staged, committed or pushed by this report.
