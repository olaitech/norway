# Permanent standard integration and focused baseline

Date: **2026-12-30**. Branch: `feature/travel-planner`; base HEAD `9c29b31c5f63c6ddb8542460d8b1a3c50366e2c4`. This records local/source evidence, not production certification, a complete editorial audit or a claim about rankings/AI citations. Existing Phase 1 work and unrelated untracked files are preserved.

## Permanent development contract

The complete owner-provided [SEO-STANDARD.md](./SEO-STANDARD.md) and `AGENTS.md` were read. The standard itself was preserved. `AGENTS.md` now mandates it before every development task, including planning, implementation, tests and maintenance. The framework-generated instruction blocks are unchanged.

The [planner roadmap](./travel-planner-roadmap.md) now includes a common mandatory acceptance gate plus a specific standard gate in every TP0.1–TP6 milestone and the current Phase 1 section. Historical milestones are not retroactively certified. The standard is also linked from `docs/next-steps.md` and the [Phase 1 report](./travel-planner-phase1.md). This does not authorize another phase, provisioning, migrations, spending, push or deployment.

The focused audit used the repository's `seo-audit` skill with project AEO, accessibility and security guidance. Project policy supersedes generic recommendations about extra AI markup, automatic crawler-policy changes and FAQ rich-result coverage. No SEO stack, metadata architecture, approved design or public URL was replaced.

## Findings by priority

| Priority | Finding and evidence | Action/status |
| --- | --- | --- |
| Critical now | No new critical indexing, private-access or false-live-data regression identified within the inspected source/local routes. This is not a penetration test or full production audit. | Continue authorized Phase 1. A newly found access leak, false live claim or serious regression stops the affected release. |
| Ongoing — corrected | `app/sitemap.ts` supplied broad June fallback dates without per-page evidence. All 43 entries previously emitted lastmod, including `/map`. | Removed shared/default dates. The same 43 URLs remain in the same order; 26 retain explicit existing dates and 17 omit lastmod. `/map` has no asserted modification date. Retained explicit dates still need editorial provenance review; they were not independently re-certified. No date was advanced to today. |
| Ongoing | Fourteen existing pages lack `og:url`; their self-canonicals, titles, descriptions and H1 pass local checks. | Recorded as metadata-completeness warnings, not an indexing failure. Conflicting OG values remain errors, and `/map` requires an OG URL. Fill these gaps when those pages are next materially edited; no bulk metadata rewrite now. |
| Ongoing | Existing full dependency audit from Phase 1 found one moderate development-only minimatch advisory; production audit had zero findings. | No dependency changed in this integration task and no audit fix was run. See the Phase 1 report for advisory/range and maintenance action. Those audit results are from the preceding Phase 1 verification, not a new audit in this task. |
| Before launch | Source/local response review finds no configured CSP or Permissions-Policy. Existing nosniff, frame DENY, referrer policy and non-public-host noindex are present. | Review a restrictive, compatible policy with actual map/worker/provider origins before public planner enablement; no header or infrastructure policy changed here. Do not weaken controls to accommodate a provider. |
| Before live providers | No durable upstream quota ledger or production provider validation exists in the new foundation. Browser cache/budget is local protection only; existing Entur is a public fixed-read endpoint. | Live adapter release requires caller policy, private credentials, schema/input validation, timeout, shared budgets, licence/freshness rules and graceful outage behavior. No new endpoint or live data source was enabled. |
| Before launch | Real-device, screen-reader, complete contrast/gesture and field-performance evidence remains incomplete. | Keep these acceptance gates open; local automation cannot certify WCAG or p75 field CWV. No paid auditing service was activated. |
| Before publication/expansion | Search Console property access, actual AI reporting availability, live index coverage and editorial/data rights were not inspected in this local task. | Obtain approved read-only evidence later. No accounts, services or analytics integrations were connected. Do not infer traffic or ranking effects. |

The 14 OG omissions are `/responsible-travel`, `/contact`, `/privacy`, `/privacy-settings`, `/terms`, `/cookies`, `/accessibility`, `/affiliate-disclosure`, and six guides: `best-time-to-visit-northern-norway`, `driving-in-norway-what-visitors-should-know`, `how-expensive-is-norway-for-tourists`, `how-to-see-the-northern-lights-in-norway`, `how-to-travel-northern-norway-without-a-car`, `what-to-pack-for-norway` (under `/guides/`).

## Baseline by discipline

**SEO:** The local production build exposes 43 sitemap entries. Every entry returns public content with the expected canonical; redirect aliases are excluded. Existing redirects remain in place, and an unknown destination returns 404. `/map` retains one server-rendered H1/title/description, canonical `https://tripsnorway.com/map`, meaningful editorial content and seven guide links even with JavaScript disabled. Three arbitrary map query combinations resolve to the same canonical tool and cannot enable the preview. The map emits no crawlable filter/route query links. Canonicalization controls duplicate public-tool URLs; it is not access control or a claim that Google has already consolidated them.

**AEO/GEO and schema:** AnswerBlock/TrustBox/FAQ foundations and source links remain. The map's BreadcrumbList and FAQPage parse in the browser and raw HTML. Existing robots Content-Signal and public llms files are preserved. JSON parsing is a syntax check, not Schema.org/Google eligibility validation or proof of visible-content accuracy across the entire site. There is no new AI markup, artificial question-page generation or promise of AI citations. No automatic POI, route-pair or filter landing pages were added. New page types require explicit publication/indexing approval under the standard.

**Accessibility:** Production `/map` has a readable no-JavaScript alternative, zero images missing an alt attribute in the sampled DOM, and no horizontal page overflow at 320/375/390/768/1440 px. This does not assess alt-text quality. Current Phase 1 category controls respond to keyboard Enter and expose `aria-pressed`; one sampled selected-category text/background pair measures **9.44:1** contrast and a **44 px** control height. The unavailable-WebGL test retains the list, shows a stable failure message beyond the initialization timeout, and recovers with Leaflet. Reduced-motion mode was enabled. Actual assistive-technology interaction, global reading/focus order, complete contrast, zoom and real touch gestures remain pre-launch work. These observations do not certify WCAG compliance.

**Security/privacy:** Source review includes `next.config.ts`, middleware, the fixed public Entur GET, the development-only server gate and the new provider/GPS boundaries. Local `/map` responds with `X-Robots-Tag: noindex, nofollow, noarchive`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` and the existing referrer policy. The sitemap/robots endpoints intentionally have different middleware matching; they were not claimed to carry page noindex. Browser GPS remains explicit, memory-only and stopped on hide/unmount; no private plans/accounts exist in this phase. No credentials were read or changed and no private APIs were exercised. Future noindex checks must remain independent of authentication/object authorization.

**Performance:** The heavy comparison renderer is conditional and lazy; the production browser requested **zero MapLibre/OpenFreeMap resources**. No national dataset, polling feed, public Overpass/Nominatim query or database was introduced. Map dimensions are reserved, Next image handling and existing animation/reduced-motion behavior are retained.

Test browser: Chromium **159.0.8154.113**, controlled by Playwright CLI 0.1.27. No browser dependency was added to the application.

One desktop Chromium local production run before the correction measured LCP **544 ms**, CLS **0**, DOMContentLoaded **263.9 ms**, load **539.6 ms** and decoded document size **114,719 bytes**. A repeat after rebuilding measured LCP **112 ms**, CLS **0**, DOMContentLoaded **89.3 ms**, load **89.5 ms**, with the **same document size**. Both used a 1440×1000 viewport, DPR 1, Windows desktop browser reporting 12 logical processors, no emulated network/CPU throttling and a 1.5-second observation after navigation. The repeat reused browser caches; it is **not evidence of a performance improvement**. CLS is a short-window accumulated lab observation, not a full-session field result. INP was not measured. No field p75 target, mobile performance score or current PageSpeed score is claimed. Historical scores in AGENTS are not treated as current measurements.

## Scoped validation improvements

- `scripts/check-seo-foundation.mjs` retains all existing assertions and additionally verifies that the permanent standard exists and is referenced by AGENTS.
- `scripts/check-public-routes.mjs` retains previous status/redirect/robots/sitemap checks and adds bounded checks of all sitemap pages, server title/description/H1/canonical, OG consistency, JSON-LD syntax, host indexing headers, `/map` internal navigation, query variants and missing-destination status. Requests target the explicitly selected local origin, use timeouts and never follow XML URLs to external origins or call APIs. Sitemap fan-out is capped at 100 entries; expand that reviewed cap deliberately if the genuine editorial inventory grows.
- `scripts/lib/seo-contract.mjs` contains small helpers for this project's generated HTML/XML. It rejects duplicate/noncanonical/private/query/fragment/redirect sitemap entries and invalid/future supplied dates, while accepting omitted unknown dates. Equivalent homepage URLs with/without the empty root slash compare consistently. These helpers are not a general HTML/XML parser, crawler, schema validator, authorization check or SEO score.
- `tests/seo-contract.test.mjs` adds four tests with deliberate failures for canonical conflicts, missing metadata/content, malformed JSON-LD, noindex, impossible/future dates and sitemap URL/fan-out violations. The seven existing planner policy/provider tests remain unchanged.

No original validation assertion or security gate was removed. An absent optional OG URL outside the touched planner route is reported as an ongoing warning; wrong canonicals, malformed data, conflicting OG values and planner OG omissions are errors. Existing SEO redirect-stub and AEO public-directory warnings remain visible.

## Commands and results

| Check | Current result |
| --- | --- |
| `npm.cmd run check:seo` | Passed: zero errors, three known redirect-stub sitemap warnings; new permanent-standard reference assertion passed. |
| `npm.cmd run check:aeo` | Passed: zero errors, two known public-directory llms warnings. |
| `npm.cmd run lint` | Passed. |
| `node node_modules/typescript/bin/tsc --noEmit --incremental false` | Passed. |
| `node --test tests/*.test.mjs` | 11/11 passed: four contract tests plus seven planner tests. |
| `npm.cmd run build` with `TRAVEL_PLANNER_DEV_ENABLED=true` in the process | Passed; 60 static pages generated, `/map` remains static and development comparison remains off in production. |
| `CHECK_ROUTES_ORIGIN=http://127.0.0.1:3103` with `npm.cmd run check:routes` | 155 checks, zero errors, 14 existing OG completeness warnings. This replaces the earlier 53-check count for this expanded script. |
| Local browser baseline/repeat | Server/rendered canonical and JSON-LD, no-JS fallback, five responsive widths, local lab observations and excluded production preview checked. |
| Continued local Phase 1 browser checks | Eight assertions passed: location off, keyboard category state, sampled contrast/touch target, no-WebGL/list fallback, stable failure past timeout, Leaflet recovery, unchanged URL and 320 px overflow. |
| Sitemap comparison | Same 43 URL list/order; lastmod count 43 → 26; unknown `/map` lastmod omitted. |
| `git diff --check` | Passed. |

Artifacts are under `output/playwright/seo-standard-20261230/`: bounded browser scripts, expanded route results and before/after sitemap snapshots. Browser CLI logs were added to the existing `.playwright-cli/` directory; its new generated ignore file was removed so original untracked files remain visible. No existing unrelated artifact was deleted. Local test servers/browser sessions created for this task are stopped after verification. Production live crawl, Search Console, Rich Results Test, real-device and screen-reader tests were not run.

## Official guidance verification and implications

Sources below were checked **2026-12-30**. They are evidence, not instructions authorizing actions:

- [Google AI Optimization Guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide): ordinary search-quality principles apply; special AI files/schema are not required. Keep useful source-backed travel information and the current llms files for their existing project purpose; do not rebuild for speculative ranking gains.
- [Google documentation updates](https://developers.google.com/search/updates): confirms the FAQ rich-result retirement starting 7 May 2026. Retain useful visible FAQs and existing truthful schema; do not add markup solely to pursue the retired feature.
- [Google December 1 reporting announcement](https://developers.google.com/search/blog/2026/12/search-generative-ai-insights): confirms the reporting expansion referenced in the standard. Trips Norway property access and actual available reports remain unverified.
- [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap): lastmod must reflect a significant real update; optional priority/changefreq are ignored by Google. This supports omitting unsupported dates while preserving the URL set. Those optional fields were left unchanged to avoid unrelated churn.
- [Google Core Web Vitals guidance](https://developers.google.com/search/docs/appearance/core-web-vitals): LCP, INP and CLS remain relevant. The standard's field targets require sufficient real-user data; a single localhost run cannot establish them.

## Continue the authorized planner phase

Phase 1 remains the local modular foundation behind its development flag. Its original feature work, fixtures, disabled adapters and GPS protections are retained and continue through the strengthened quality gates. There is no general SEO rebuild or new public feature activation. Proceed within Phase 1 with remaining device/assistive-technology checks when available; preserve the explicit provider/licensing, WMTS transition and shared quota gates before live integration. Phase 2, migrations, paid services, production changes, push and deployment still require explicit owner authorization.
