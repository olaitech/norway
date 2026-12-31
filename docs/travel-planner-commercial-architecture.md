# Travel planner: future commercial architecture

Date: **2026-12-30**. Architectural requirements only. Core travel planning remains **free**. This document creates no payment flow, entitlement service, partner account, analytics integration, billing commitment or database. All future activation requires a separate owner-approved scope and current contractual/privacy/security review. Follow [SEO-STANDARD.md](./SEO-STANDARD.md), [security maintenance](./security-maintenance.md) and the [Phase 2 plan](./travel-planner-phase2-plan.md).

## Research references and evidence limits

Public official material was reviewed on 2026-12-30; no purchases, accounts, subscriptions, partner negotiations or proprietary data extraction occurred. No competitor revenue, commission, conversion or subscriber estimates are asserted. Features marketed on a website are not proof of Norwegian coverage or an integration licence. Prices and commission rates remain deliberately unspecified.

| Reference | Publicly documented signal | Trips Norway architectural implication, not a copied offering |
| --- | --- | --- |
| [Roadtrippers memberships](https://roadtrippers.com/membership/) | Paid planning memberships/trials and recurring plans are presented. | Keep any optional annual entitlement separate from the free planning domain; do not reproduce trial mechanics or impose a subscription on occasional travelers. |
| [Wanderlog Pro](https://wanderlog.com/pro), [official planning features](https://wanderlog.com/plan-a-trip) | Public material distinguishes planning from optional Pro conveniences; the Pro page's full offer was not readable in the text view. | An enhancement can be sold without making basic map/itinerary use dependent on payment. Exact current tier/booking economics were not verified. |
| [ViaMichelin routes](https://www.viamichelin.com/routes) | Public route material connects routes, accommodation/restaurants and partner transport choices. | Contextual outbound offers can accompany a route without becoming its calculation engine. No commission rate or inventory right follows from this observation. |
| [Komoot Premium](https://www.komoot.com/premium) | Premium material presents multi-day, weather, map and partner benefits. | Separate optional convenience entitlements from data rights and safety. Offline or specialized maps require independent licences; do not promise them in a paid tier prematurely. |
| [NAF Camp terms](https://nafcamp.no/brukervilkar), [NAF Utflukt product explanation](https://nafutflukt.no/artikkel/naf-camp-i-ny-drakt-og-med-flere-oppgraderinger-og-snart-kommer-en-stor-nyhet) | Indexed official material describes business-managed profiles and direct business booking/contact; full terms were not readable through the text tool. | A moderated business portal can maintain partner facts while booking remains with the merchant. This is not evidence of a specific NAF fee/commission model. |
| [ABRP Premium](https://abetterrouteplanner.com/premium/) | Optional premium/live vehicle and condition features are marketed. | Entitlement, vehicle-data permission and provider access are independent boundaries. Do not import telemetry/history into the free planner or assume approval for live charging data. |
| [Grand Tour Switzerland app](https://www.myswitzerland.com/en-us/experiences/experience-tour/grand-tour-of-switzerland/grand-tour-of-switzerland-app/) | Official tourism material describes partner offers alongside curated travel experiences. | Curated editorial journeys and clearly disclosed offers can coexist. No Swiss itinerary, imagery, reward system or partner agreement is reused. |

## Free core and domain boundaries

Free core includes the map, ordinary place discovery/search, ordered waypoint editing, basic itinerary, available permitted route/corridor functionality, explicit-permission position and safety/source information. Fair-use/provider budgets apply to everyone; payment never bypasses quotas, data rights or safety requirements. No paywall hides an important closure, cancellation, expiry or source limitation.

Keep independent concepts: `Place/Route/TripDraft` for planning; `Offer/Partner/Disclosure` for commercial material; `Entitlement` for optional benefits; `Measurement` for consent-qualified aggregate reporting. Do not add empty services/tables/interfaces to Phase 2 in anticipation. Stable place/stop IDs and provenance are sufficient now. The planner must work when every commercial/measurement subsystem is absent or down.

## 1. Route-aware affiliate integrations

Future categories: accommodation, rental cars, restaurants, activities and experiences. Show offers only where their geography, travel dates if explicitly provided, visitor intent and verified availability support relevance. Route corridor proximity alone is not driving accessibility. Rental pickup/drop-off, opening times and ferry access must remain explicit assumptions. Unknown prices/availability remain unknown.

Offers reference independently sourced place IDs and an approved merchant destination, with partnership type, disclosure, rights, territory, validity and optional campaign ID. Keep organic discovery/routing scores independent of commission. Use a separately labelled commercial section; no silent replacement of a better-matching free/organic result. Sponsored pins must be visibly distinguishable without overwhelming ordinary category markers.

Prefer ordinary disclosed outbound links before booking embeds. Use allowlisted HTTPS merchant destinations; no arbitrary browser-selected redirect target or exposed affiliate secret. Do not put precise GPS, the complete itinerary, private tokens or health/accessibility preferences in outbound URLs. Minimize referrer leakage and show that booking occurs with the merchant. A future redirect/click endpoint needs explicit allowed callers, URL validation, abuse controls and the existing consent policy; it must never become an open redirect. No such endpoint is created now.

## 2. Direct partnerships and self-service dashboard

Possible relationships: verified business listing, factual profile maintenance, clearly marked sponsorship or licensed experience offers. A business may correct its own factual data but cannot buy route safety status, remove competitors or edit independent editorial evaluations. Maintain source dates, rights, moderation status and an auditable publication process. Unsupported claims, reviews, imagery and accessibility certifications are rejected.

Future dashboard roles: verified business editor, organization manager and Trips Norway moderator, with least privilege and object-level ownership on every read/write/upload. Derive identity/tenant/membership from a verified session, never a body-supplied role or organization ID. Verify business authority, invitations, revocation and cross-tenant isolation. Sensitive changes and publication require appropriate moderation; contact/booking URLs need safe protocols/domains and review.

Uploads require format/size limits, malware/content handling, rights evidence and private staging. Email notifications use fixed server templates/recipients derived from authorized records, not a generic mail relay. Rate-limit writes, defend against CSRF, validate server-side, retain an audit trail and support correction/deletion/contract expiry. No dashboard, authentication resource, upload bucket or email integration is provisioned in this phase.

## 3. Optional one-time Travel Pass per trip

Proposed product: a clearly priced, **one-time purchase for one trip**, without mandatory renewal/subscription. Candidate extras are an original trip booklet/export, optional planning conveniences or verified partner benefits. None is promised until value, fulfilment costs and licence rights pass review. Free core and essential conditions remain usable without a pass.

Define trip ownership, what a trip revision/copy means, covered dates, grace period, amendments, transferability, refund and expiry before sale. A copied/shared itinerary must not silently transfer a purchased entitlement; nor should a small edit unexpectedly charge again. Document restore/access and offline-failure behavior. A pass is not permission to redistribute provider data or bulk-download tiles.

Future entitlement verification is server-authoritative and scoped to the verified owner/trip/product, with explicit pending/active/refunded/revoked/expired states. Never trust browser payment-success parameters. A separately approved payment integration would need authenticated purchase ownership, provider-verified idempotent webhooks, replay protection, reconciliation and recovery; no billing keys/SDK/webhooks are added now. Consumer terms, tax/invoice and refund obligations require owner/professional review before launch.

## 4. Optional annual premium membership

For frequent travelers, campervan users and outdoor enthusiasts, consider optional convenience benefits that span multiple trips. Proposed membership and per-trip pass are alternative entitlements; do not charge twice for the same benefit. Define start/end dates, renewals, cancellation, downgrade/expiry and existing-trip access clearly. Avoid dark-pattern trials or accidental renewal. Annual membership is optional and never required for a single ordinary journey.

Vehicle profiles, multi-day convenience and outdoor layers remain provider/rights/quality dependent even for premium users. No unsupported suitability, EV range or safety guarantee. Reject any business model that needs precise location history or sells traveler routes. Pricing/benefit packaging and sustainable support costs remain unverified product decisions.

## 5. B2B licensing and embeddable planners

Possible licensees: hotels, campsites, municipalities, tourism offices and destination management organizations. Options include a bounded original regional journey widget, destination discovery embed or hosted planner configuration. Contractually define permitted branding, region, source datasets, refresh ownership, service expectations, accessibility and support; a business licence does not grant sublicensing rights to NOBIL, map imagery, tourism copy or other third-party data.

Tenant configuration must not bypass safety/disclosure, provider or global cost limits. Public embed identifiers are configuration IDs, not secrets or authorization. Private tenant/admin actions require verified membership and object checks. Bound all themes, HTML, links, regions, filters and request complexity; never execute tenant-supplied script. Separate per-tenant quotas plus provider-wide admission control prevent one embed exhausting the shared budget. Add suspension/revocation and export/delete processes before launch.

Use an intentionally reviewed embed surface/origin later. Preserve the existing main site's frame DENY control; do not loosen it globally to make embeds work. Review exact `frame-ancestors`, parent-origin allowlists, sandbox/Permissions-Policy and strict postMessage origin/schema checks. Geolocation is off in embeds by default, and any delegation requires an approved purpose and explicit user permission. No private itinerary/precise position is exposed to a parent page. No B2B SDK, hostname, resource, embed or DNS change is implemented now.

## 6. Privacy-friendly measurement and unit economics

Measurement is future and opt-in/consent-qualified where required by the existing project policy; the implementation in this phase adds **no event sender**. No third-party fingerprinting, exact routes, coordinates, search text, private trip IDs, location histories or advertising IDs in analytics. Operational security counters are separately minimized and justified; calling something operational must not bypass consent for marketing attribution.

Define “completed trip” before measuring it: **user-confirmed completion**, distinct from creating a draft, calculating a route or physically verifying a journey. Do not infer completion from continuous GPS. Separate trip-created/planning-completed/trip-confirmed-completed cohorts. Show unknown counts and consent coverage rather than estimating unobserved users as if measured.

Candidate coarse events: consent-qualified planning completion, explicit trip completion, disclosed partner outbound click and independently confirmed conversion. Use short-lived unlinkable event/transaction references where needed, minimal coarse region/category, fixed event schemas, retention/deletion limits, aggregate thresholds and duplicate protection. Avoid small-cohort reports that reveal individual travel. Define refunds, cancellations and attribution windows so conversions are not double-counted.

Conversions/revenue are recorded only from approved merchant reports or verified server callbacks, reconciled independently from clicks. A click is not a booking or revenue. Webhooks need signatures/authentication, idempotency, no replay, schema validation and bounded work; never accept amounts/roles/ownership from the browser. Partner dashboards get only their authorized aggregate data, with no cross-tenant or individual route exposure.

Report separate financial and product denominators: net confirmed revenue (after known refunds/fees), variable provider/hosting/support cost and observed completed trips for the same period/cohort. `Cost per completed trip = attributable operational cost / observed qualifying completions`; a zero/unknown denominator yields **unavailable**, not zero cost. Cohort-limited analytics and account-wide bills do not justify precise margins without an allocation method. Track upstream attempts, cache effectiveness and failure rates without storing request bodies/GPS. No projected revenue or conversion percentage is presented as evidence.

## 7. Disclosure and independent recommendations

Label commercial relationships at the relevant link/card/pin before a click, with plain language and accessible text. Distinguish affiliate commission, sponsored placement, direct partner and independent editorial recommendation. A general footer disclosure alone is insufficient product transparency. Do not invent “best”, verified status, reviews, discounts or availability. Paid links use `rel="sponsored"`; relevant user-submitted links use `ugc` after review. See [Google's outbound-link guidance](https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links), checked 2026-12-30.

Editorial route choice, accessibility facts, ferry/traffic warnings and organic ranking remain independent of commercial status. Commercial coverage must not imply all businesses or the lowest price are represented. Sponsored inventory belongs in a clearly identified optional area, and withdrawing sponsorship must not delete legitimate independent information. Never hide a road warning behind an offer or promote an unsafe/inaccessible detour for commission.

## Future activation gates

Before any model launches: owner approves product/value/pricing and an explicit cost ceiling; validate data/merchant rights, hosting commercial eligibility, contracts and support ownership; perform privacy/security/accessibility/legal review appropriate to the feature; implement/test authentication/object isolation and provider budgets; verify disclosure and independent ranking; document outage/refund/revocation/deletion behavior; separately approve exact revision and production target. No new paid service, billing, migration, push or deployment follows from this document.

**Phase 2 consequence:** maintain source/identity/status boundaries and truthful local UX, without commercial UI, paywalls, checkout, partner-dashboard scaffolding or tracking. The entire local pilot remains free.
