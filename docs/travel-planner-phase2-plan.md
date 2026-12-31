# Phase 2: bounded UX implementation plan

Updated **2026-12-30** from the owner's competitive-research and engine direction. Read [SEO-STANDARD.md](./SEO-STANDARD.md), [competitive UX research](./travel-planner-competitive-ux.md), the [engine evaluation](./travel-planner-map-engine-evaluation.md) and [master roadmap](./travel-planner-roadmap.md) before work. This is the current local Phase 2 sequencing plan; the older evaluation sequence remains historical evidence.

**Current delivery:** the owner subsequently approved local Phase 2 implementation. Bounded **P2-A/B/C interactions are implemented locally**: MapLibre workspace, Kartverket/Leaflet alternative, shared map/list/editor state, local search, ordered stops/undo, viewport/radius discovery and clearly schematic corridor tests. See [implementation evidence and limits](./travel-planner-phase2.md). **P2-D/E/F stay provider-gated**; there are no live road routes, alternatives, network detours or conditions feeds. Production replacement and paid services remain unapproved. The [commercial architecture](./travel-planner-commercial-architecture.md) is future requirements only; core planning stays free.

“Phase 2” here is the next local product iteration. Its early UX work refines master-roadmap **TP1**; calculated routing/corridors map to **TP2**, and live conditions to **TP3**. It does not authorize implementing all master milestones or silently pull TP4–TP6 into this iteration.

## Phase 2.1 refinement acceptance

Phase 2 is owner-accepted as a functional local milestone. Direct owner testing changes the development default to **Kartverket/Leaflet**, retaining MapLibre/OpenFreeMap. Current [Phase 2.1 implementation evidence](./travel-planner-phase21.md) supplements the historical P2-A/B/C delivery below.

Acceptance: viewport-sized map-first workspace; fixed search/category actions; only one independent scrolling sidebar, no nested result scrolling; compact labelled icon tools; map/list/itinerary selection without implicit camera movement; explicit locate/fit actions; collapsible mobile bottom panel; fullscreen entry, Escape/button/page exit and restored focus/scrolling; both renderers preserve draft/selection/camera. Test desktop wheel, touch pan/pinch, orientation, keyboard, narrow screens and production gate. Real-device/assistive-technology verification remains explicit rather than inferred from emulation. No provider, paid service, SEO rebuild or production replacement is included.

## Scope and completed work to preserve

- Keep `/map`, Next.js/Vercel, metadata/canonical, meaningful server HTML, guide links, robots, llms, sitemap and existing security/consent behavior. No new indexable journey/filter/coordinate routes.
- Reuse `DevelopmentPlanner`, `TravelPlanner`, `PlannerMap`, `MapHandle`, both renderer modules, normalized zoom, typed provider boundaries, synthetic fixtures, bounded cache/budget, memory-only draft and `usePlannerLocation`.
- Default the already-gated local workspace to Kartverket/Leaflet per the Phase 2.1 owner decision; keep MapLibre selectable. Explicit `#planner-engine=leaflet` and `#planner-engine=maplibre` links retain their behavior. Production continues rendering existing MapExplorer even if the development flag or fragment is present.
- Retain the present eight-stop draft limit during initial UX work, including origin/destination once explicit roles are introduced. Raising limits requires measured payload/quota/interaction evidence; do not copy another product's stop capacity.
- Do not discard current components, add a state framework/database, replace providers, redesign unrelated pages or enable new live APIs as a side effect of UX work. Extract a small controller only as the editor/detail synchronization requires it.

## Shared workspace and state

Four entry modes — **Plan, Explore, Scenic journeys, Assist** — are views over one working draft. Switching modes must not reinitialize stops, selections or provider grants. Do not create four independent tools or routes.

```mermaid
flowchart LR
  J[Plan / Explore / Scenic / Assist] --> S[Shared planner controller]
  E[Compact editor and itinerary] --> S
  S --> E
  S --> M[MapLibre or Leaflet map adapter]
  M -->|Select place or move viewport| S
  S --> D[Results and place details]
  D -->|Select or add stop| S
  S -->|Explicit bounded requests| P[Independent provider adapters]
  P -->|Validated latest revision only| S
```

The controller owns ordered stop identity, selected place, active alternative, discovery settings, query status and input revision. Map viewport is UI state; changing it does not recalculate the route. Camera moves never change stop order. Keep map providers replaceable through the current adapter rather than passing engine instances into editor components.

Distinguish a **place** (stable source/provenance identity), a **stop** (a visit instance with its own ID, place reference and role), and a **route result** (versioned provider geometry/legs/assumptions for one input revision). The same place may intentionally be visited twice without unstable index keys. Explicit duplicate handling should offer select-existing or add-another-visit; never silently multiply imported scenic stops.

A bounded detail registry retains the selected place while filters hide its marker; show “outside current filters” where appropriate. Result loading must not close details or erase a draft stop. Do not persist GPS in that registry. Preserve attribution and source/licence/freshness/status for enabled data; do not treat TypeScript types as validation of remote responses.

Route state distinguishes editing/needs-update, pending, current, unavailable, invalid and stale. New input revisions cancel/ignore old responses. Prior metrics cannot remain labelled current after edits; retain old geometry only with an unmistakable outdated state or hide it. Pending/error states retain editable stops. Undo is bounded in-memory draft history and must exclude GPS fixes.

## Priority and acceptance slices

All acceptance below includes the shared quality gate at the end. Dependency-blocked slices do not block independent local UX work and cannot be relabelled complete using invented live results.

| Slice / priority | Bounded change | Acceptance criteria and dependency |
| --- | --- | --- |
| **P2-A — workspace and synchronization / first** | Map-first layout; four mode entry choices; one map/list/detail/draft state; category-specific markers/legend and clearer vector hierarchy. | J2 works without a route, login or GPS. Mode and renderer changes retain the draft and selected place. Marker/list selection opens the same details and highlights the same identity; filtering does not destroy selection. Only one primary contextual panel competes with the map. Attribution remains visible at all tested sizes; all categories have text and an independently licensed glyph. No source-data/terrain completeness claims beyond verified coverage. |
| **P2-B — compact route editor / next** | Labelled origin, destination and ordered vias; add/remove/reorder, reverse, explicit insertion and undo. Reuse existing draft operations. | J1 supports at least two intermediates inside the total eight-stop bound. Controls are keyboard/touch usable without dragging, with focus restored after removal. Explicit Update route is unavailable until enough locations are resolved and an allowed routing provider is enabled. Provider-unavailable state never shows fake travel metrics. Edits mark the current route outdated and preserve the draft on failure. No unrestricted geocoding service is introduced. |
| **P2-C — discovery and curated customization / next local slice** | Category controls, explicit area refresh, selected-route corridor control and conversion of existing editorial journeys into drafts. | J2 remains independent of a route; J3 copies references into a personal draft without changing published content. Existing approximate editorial stop sequences stay labelled approximate. Replacing a nonempty draft needs an explicit choice; append/replace never silently loses or duplicates stops. Corridor controls are disabled with an explanation until usable geometry exists. The same corpus/settings produce matching results through both map adapters. |
| **P2-D — approved routing and alternatives / provider-gated** | First bounded Vercel routing adapter, one selected alternative, geometry/legs and explainable comparisons. | Validate actual endpoint, rights, quota, supported departure date, waypoint/vehicle semantics and ferry treatment. Before creating any route, document callers: anonymous planners through a tightly bounded public read interface only if approved, never arbitrary upstream URLs/profiles. Enforce input/output schema, stop/area/payload limits, timeout/abort, shared quota/cost caps and provider failures server-side. UI compares only returned/independently validated alternatives, with reason/assumptions; no invented “scenic” or “fastest” label. Selecting an alternative updates its summary, corridor and details consistently. |
| **P2-E — network detour distance / after D** | Evaluate a selected POI insertion against the current route; preview added road distance before confirming. | A point across a fjord is not treated as a short detour from proximity. Compare the affected drivable leg via the POI with the same baseline leg/profile/date; show provider/source and revision. Request only an explicit selected candidate within a verified budget; never one route/matrix call per visible POI. Unknown/disconnected/unsupported detours are not zero and cannot be ranked as verified. Time-based detours remain deferred until ferry/schedule semantics pass. |
| **P2-F — ferry/traffic/weather assistance / provider-gated, scope-limited** | Assist view over existing itinerary with next relevant ferry/place and dated official conditions. Reuse the existing Entur boundary after validation. | J4 works manually when location is denied/off. Planned/estimated/cancelled/unknown ferry states and traffic/weather validity are distinct; stale feed cannot imply safe roads. Validate quay/direction/date/Europe-Oslo/DST and no double-counted crossing/waiting. No invented queue time, guaranteed sailing, comprehensive safety coverage or auto-reroute claim. Follow is a separately explicit control; manual pan and Stop/hide end follow, without recording history. |

P2-A/B/C are incremental local UX slices using known editorial records and clearly labelled synthetic fixtures. They are not a commitment to build all four modes' live backends simultaneously. P2-D/E/F require provider evidence and bounded authorization before activation. A successful mock scenario demonstrates interaction handling, not real route/provider correctness.

## Corridor and detour contract

**Corridor proximity** is geographic distance from a selected route geometry, not added driving distance or time. Proposed test presets: **1, 5 and 15 km each side**, default 5 km, maximum 25 km. These are design assumptions for usability/quota review, not an established best default or unlimited query entitlement. Label the control “within X km of the route”; never “X km extra driving.” A single distance unit/definition is used by map and list. Category and width updates are debounced/cancellable and keep bounded response sizes.

Only trusted provider geometry can support a real-route corridor. Existing approximate curated lines can support an explicitly labelled editorial/schematic preview, never a verified driving corridor. No geometry: stay in regional Explore and explain why route-corridor mode is unavailable. If the route/date/profile changes, invalidate corridor candidates and detour estimates for the old revision.

Use geographically appropriate distance calculations at Norwegian latitudes, with antimeridian/coordinate-order and bounding validation in the relevant implementation tests. Do not approximate road reachability by doubling straight-line distance. Sort first by a transparent discovery rule; mark network detour unknown until evaluated. A future ahead/behind indicator is route progress, not ETA.

**Added road distance** is the verified affected-leg distance through the proposed stop minus its baseline, with the same endpoints/profile/date assumptions. Preserve user-specified via order and ferry constraints; show an insertion choice rather than silently optimizing the whole trip. An alternative that changes ferry legs must explain that difference. **Added elapsed time** is deferred: drive time, crossing, waiting and missed-sailing consequences cannot be collapsed into a trustworthy number before date-aware validation. Never use a constant road speed to imply a real detour time.

## Journey acceptance scenarios

| ID | Helgeland/Fv17 scenario | Required outcome |
| --- | --- | --- |
| **J1-1** | Origin → two intermediate stops → destination; reorder, reverse, remove and undo. | Map stop numbers, compact editor and itinerary retain one order/identity. Old route responses are ignored; no unresolved input or stale metric is labelled current. |
| **J1-2** | Compare an inland/coastal option where a permitted provider actually supplies them. | Choices expose real route differences and ferry assumptions; no fake alternative when only one exists. Restored draft survives timeout/quota refusal. |
| **J2-1** | Explore the same pilot area before entering endpoints; toggle outdoor/facility categories, select list/cluster/marker, change filters and switch renderer. | Same place/detail identity; draft persists; accessible list and outside-filter selection work without GPS or WebGL. Panning does not recalculate a road route. |
| **J2-2** | Candidate near the route across water, disconnected island, no categories selected, out-of-coverage area. | Proximity remains separate from verified detour; unknown/disconnected is explicit, not zero or “nearby by car.” Empty/coverage messages do not claim missing facilities do not exist. |
| **J3-1** | Customize the existing Helgeland coastal editorial journey, then add it when another draft already exists. | Published route/canonical is unchanged; source is retained; user chooses append/replace/cancel. Approximate stops are not displayed as calculated driving geometry. |
| **J4-1** | Ferry cancellation, tomorrow's last sailing, midnight/DST boundary and expired traffic/weather data. | Relevant date/quay/direction and stale/unknown status remain visible; no catch-the-ferry or safe-road guarantee. Source outage has an official handoff and does not erase stops. |
| **J4-2** | Explicit position/follow, manual pan, denied permission, low accuracy, hidden tab and Stop. | No prompt on load, no forced recentring during inspection, no default history/log upload. Manual list/map use remains possible after stopping or refusing position. |

Use original labelled fixtures for unavailable-provider interaction cases; independently verified provider samples for real route assertions. Do not copy any reference product's routes, places or private test data. The current 11 invented fixtures do not satisfy the master roadmap's 30 licensed/hand-checked POI release gate.

## Mobile, visual and performance constraints

Keep the cinematic framing and original Trips Norway cartography direction. Map-first means a compact working area, not deleting meaningful server HTML or redesigning the homepage. A desktop rail and a collapsible mobile sheet expose the same controls; the software keyboard must not cover the active input, Update action or attribution. Controls must remain reachable at 320 px, 200% zoom and reduced motion. Canvas is supplemental to semantic content; no canvas-only operation is accepted.

Do not shrink map labels to fit more categories. Use icon shapes, a restrained category palette, selected-route priority and zoom-dependent density. Preserve natural water/land/terrain and distinct roads; licensed trail/DEM coverage is its own gate. No auto fly-through, satellite/3D rollout or imported proprietary icon set is required.

Reuse the [matched engine measurements](./travel-planner-map-engine-evaluation.md) as historical lab evidence, not a public performance promise. Capture a fresh same-device baseline when workspace changes begin. Proposed investigation trigger: >20% median ready-time regression under matched conditions; ratify budgets before a release gate. Measure main thread, workers/GPU, payload and actual touch devices separately. A large-POI benchmark uses a bounded local synthetic harness, not national live downloads. Do not add a database or service merely for a benchmark.

## Deferred features and explicit exclusions

Future vehicle profiles may represent car/EV/camper inputs with units, source and provider support; an input cannot guarantee road suitability. Static NOBIL stations do not establish live availability or range feasibility. Future day grouping should reuse stable stop IDs with optional scheduling constraints and Europe/Oslo handling; it must not require a second itinerary data model now.

Defer EV telemetry, precise location history, automated multi-day optimization, reservations/email imports, account persistence, collaborative editing, offline map packs, national scale and new paid services. Sharing remains opt-in/non-indexable with object authorization when separately built. No profile fields, migrations or unused databases are added in anticipation. Basic trip planning remains free.

## Shared security, SEO and release gate

Every slice follows master-roadmap section 7 and the permanent standard. Preserve `/map`, canonical/server HTML, robots/Content-Signal/llms and public editorial routes. Modes, filters, sort, zoom and private draft combinations do not become indexed landing pages or sitemap entries. Dynamic source timestamps never advance editorial lastmod. Competitor product pricing/content is not a Trips Norway data entitlement.

Keep private credentials on the server; remote response validation and cancellation are mandatory. Shared cache entries must not contain GPS, private itineraries or identity-bearing route requests. No new public arbitrary proxy, unconstrained upstream fan-out or hidden auto polling. Shared budgets must fail closed before a live provider is exposed. Retain explicit source attribution, freshness and uncertainty; errors must not leak upstream internals. CSP/Permissions-Policy and consent/source-disclosure review remain pre-launch gates; do not silently loosen existing controls.

Run appropriate existing lint, TypeScript, tests, build, SEO/AEO and bounded local route checks. For affected UI, verify both engines, default/fragment selection, draft synchronization, keyboard/mobile/focus, no-WebGL/tile outage and GPS permission/stop. Report actual new evidence separately from historical results. Real assistive-technology/device tests, independent Fv17 provider correctness, data rights and cost limits remain open until performed. No migration, production configuration, paid activation, push or deployment is authorized by this plan.

## Historical research integration verification — 2026-12-30

The results below belong to the earlier research-only pass. Subsequent owner-approved implementation and current validation are in [Phase 2 evidence](./travel-planner-phase2.md).

This research/architecture pass changed documentation and the single development-default expression in `TravelPlanner.tsx`. It did not implement P2-A–F, replace components, change dependencies or enable a provider. The new plan and journey criteria are future acceptance requirements, not passing feature tests.

Current checks: lint, standalone TypeScript, **12/12 existing tests**, production build and SEO/AEO checks passed. SEO has three known redirect-stub warnings; AEO has two known public-directory llms warnings. The bounded local production route check passed **155 checks, zero errors**, with the same 14 recorded optional OG completeness warnings. Browser checks confirmed `/map` defaults to MapLibre in enabled development, both explicit renderer fragments still work, and production retains the original map with canonical `https://tripsnorway.com/map` and no preview controls. `git diff --check` passed.

Research artifacts contain a small public-control inspection script and local route-check results under `output/playwright/competitive-ux-20261230/`, not copied competitor assets/databases. The temporary research browser/production test server are closed after verification; the existing loopback development preview on port 3105 is retained. Work remains uncommitted on `feature/travel-planner`; previous changes and unrelated untracked files are preserved. No paid activation, infrastructure change, migration, push or deployment occurred.
