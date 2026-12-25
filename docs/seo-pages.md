# SEO Pages

## Purpose

This document defines the editorial SEO page set and prevents future work from
confusing target URLs with routes already implemented in the application.

Treat canonical live URLs as the source of truth. Redirect stubs may exist for
legacy or SEO-friendly slugs, but they should not be documented as separate
content pages.

Before creating pages, confirm:

- The preferred canonical slug.
- Whether an existing route should remain canonical, redirect or become an
  alias.
- Metadata, internal linking and content depth requirements.

## Standing SEO/AEO quality and release policy (December 2026)

The project serves real Norway travel-planning needs. Search visibility
supports the product, not the other way around. The owner-approved direction
is sustainable growth, not exploiting temporary ranking patterns.

- Focus on a coherent audience and travel intent. Do not chase unrelated
  high-volume queries or allow topic drift. Prefer improving an existing
  canonical page, useful tools, local insight and original data to adding
  near-duplicate pages.
- No automatic publishing of high-volume AI content, programmatic keyword,
  comparison, location or route pages, bulk automated translations, doorway
  pages, scraped/repackaged content or other scaled low-value material. AI
  can assist research/drafting/code, but factual verification, original
  contribution and human editorial approval are required before publishing.
  There is no assumed safe/unsafe fixed monthly article count.
- For each new indexable page, document the audience, concrete travel
  decision, distinct search intent, unique value, evidence/source ownership,
  intended canonical URL, natural internal links and maintenance responsibility.
  If it cannot satisfy these requirements, improve an existing page instead.
- Verify claims against reliable sources and real local knowledge. Do not
  fabricate reviews, expertise, dates, operating hours, prices, route advice,
  partner claims or citations. Distinguish editorial last-modified dates
  (only actual material edits) from live data timestamps (last successful
  fetch, with timezone, source and stale indication). Never roll the date
  forward simply to imply freshness. Schema must match visible information.
- Build natural references and legitimate, relevant partnerships. Reject
  purchased spam links, automated link networks, manipulative exchanges,
  hidden keyword text, cloaking and misleading affiliate presentation.
  Disclose relevant commercial relationships and qualify links appropriately.
- Maintain the existing Next.js metadata, canonical, redirect, sitemap,
  crawlability, robots and structured-data foundation. Do not change
  discovery directives or add AI-specific files on speculative ranking
  claims. Existing llms.txt files support discoverability/reading as a
  hypothesis, not guaranteed citations or ranking improvement.
- Diversify visibility with helpful video, newsletters, legitimate referrals,
  direct/return visits and shareable tools; do not depend exclusively on
  Google or impressions as the success metric.

### Pre-release audit and response to organic traffic loss

Before the major planner update, perform an evidence-based audit: export
private Search Console data (pages, queries, indexing, manual actions and
comparable periods), crawl the site with Screaming Frog or equivalent, and
review response codes, redirect chains, canonical/noindex/robots, sitemap
coverage, rendered titles/H1s, metadata, structured data, internal links,
duplicate content, mobile UX and Core Web Vitals. Retain the baseline and
report changes in query intent and page-level performance after rollout.
Do not upload private exports to other services without authorization.

If traffic drops, verify tracking/seasonality/comparable periods, Search
Console manual actions and indexing, crawlability, deployment regressions
and search query/page changes before attributing it to an algorithm update.
Only consolidate or improve objectively overlapping/weak pages with a
documented canonical/redirect/rollback plan and owner-approved scope.
Do not mass-delete, noindex or change URLs because a video reports a loss.
Recovery may vary or take time; do not promise rankings or restoration.
Reported SEO case studies are cautionary examples, not proof of specific
causes or an undisclosed single domain reputation score.

### Map / trip planner search intent

Keep `https://tripsnorway.com/map` as the existing canonical public map
entry point. Early Search Console observations showed road-map and road-trip
interest; confirm with a fuller export before changing titles or copy.
Provide an honest, server-rendered, crawlable overview of the actual tool,
including supported coverage/features, how to use it and useful links to
destination, driving, ferry, route and budget guides. Do not promise
unimplemented or unverified functionality in metadata, structured data or
visible text. Keep the page functional and indexable even if the client map
or an external provider fails.

Once routing works and the scope truly supports the claims, evaluate a
descriptive title such as "Norway Road Trip Map & Interactive Route Planner |
Trips Norway" and a matching clear H1. These are candidates, not instructions
to change production metadata now.

Map viewport, filters, user journeys, private/shared plans and arbitrary
origin-destination combinations are not standalone SEO landing pages.
Prevent crawl traps and sitemap expansion; only stable, individually
reviewed, genuinely useful editorial pages should become indexable.
Preserve existing URL signals and navigation as covered in
[site-structure.md](./site-structure.md).

## Canonical Live Pages

| Canonical URL | Topic | Current implementation status |
| --- | --- | --- |
| `/best-time-to-visit-norway` | Seasonal planning | Primary live page |
| `/northern-lights-norway` | Aurora planning | Primary live page |
| `/responsible-travel` | Responsible tourism pillar | Primary live page |
| `/about` | Project trust and editorial positioning | Primary live page |
| `/contact` | Contact and collaboration information | Primary live page |
| `/privacy` | Privacy policy | Primary live page |
| `/privacy-settings` | Privacy preference placeholder | Primary live placeholder; not a real consent system yet |
| `/terms` | Terms of use | Primary live page |
| `/destinations` | Destination index | Primary live page |
| `/destinations/lofoten-islands` | Lofoten destination page | Primary live page |
| `/fjords-of-norway` | Fjord travel planning | Primary live page with introductory guide content |
| `/map` | Interactive Norway travel map; planned trip planner | Primary live page |
| `/routes` | Road trip route hub | Primary live page |
| `/routes/lofoten-road-trip` | Lofoten road trip detail | Primary live route detail |
| `/routes/helgeland-coast-road-trip` | Helgeland Coast road trip detail | Primary live route detail |
| `/guides` | Practical guide archive | Primary live page |
| `/guides/best-time-to-visit-northern-norway` | Seasonal guide | Primary live guide page |
| `/guides/driving-in-norway-what-visitors-should-know` | Driving guide | Primary live guide page |
| `/guides/how-to-see-the-northern-lights-in-norway` | Aurora guide | Primary live guide page |
| `/guides/norway-ferry-guide-for-tourists` | Ferry guide | Primary live guide page |
| `/guides/how-to-travel-northern-norway-without-a-car` | Transport guide | Primary live guide page |
| `/guides/how-expensive-is-norway-for-tourists` | Budget guide | Primary live guide page |
| `/guides/50-local-money-saving-tips-for-norway` | Budget guide | Primary live guide page |
| `/guides/best-hikes-in-senja` | Senja hiking guide | Primary live guide page |
| `/guides/camping-rules-in-norway` | Outdoor travel guide | Primary live guide page |
| `/guides/what-to-pack-for-norway` | Packing guide | Primary live guide page |

## Redirect Stubs And Alias Routes

| Alias URL | Primary URL | Current implementation status | Notes |
| --- | --- | --- | --- |
| `/norway-road-trip-routes` | `/routes` | Redirect stub | Legacy SEO alias; do not treat as a separate content page |
| `/lofoten-travel-guide` | `/destinations/lofoten-islands` | Redirect stub | Legacy SEO alias; do not treat as a separate content page |
| `/lofoten` | `/destinations/lofoten-islands` | Redirect stub | Legacy redirect for the canonical Lofoten destination page |
| `/guides/driving-in-norway` | `/guides/driving-in-norway-what-visitors-should-know` | Redirect stub | Legacy guide alias; do not treat as a separate content page |
| `/guides/norway-ferry-guide` | `/guides/norway-ferry-guide-for-tourists` | Redirect stub | Legacy guide alias; do not treat as a separate content page |
| `/guides/7-days-in-northern-norway` | `/routes/lofoten-road-trip` | Redirect stub | Legacy itinerary alias; not a content page |
| `/guides/10-days-in-northern-norway` | `/routes/helgeland-coast-road-trip` | Redirect stub | Legacy itinerary alias; not a content page |
| `/norway-itinerary-7-days` | `/routes/lofoten-road-trip` | Redirect stub | Legacy itinerary alias; not a content page |
| `/norway-itinerary-10-days` | `/routes/helgeland-coast-road-trip` | Redirect stub | Legacy itinerary alias; not a content page |
| `/routes/helgeland-coastal-route` | `/destinations/helgeland-coast#scenic-route` | Redirect stub | Anchor alias; not a standalone page |

## Sitemap Status And TODOs

The sitemap should follow the canonical live URLs above. Redirect stubs are
intentionally not treated as standalone content pages.

Remaining SEO TODOs:

- TODO: Expand `/fjords-of-norway` beyond introductory content before treating
  it as complete.

## Page Briefs

These briefs cover the top-level editorial pages below. Live guide articles are
listed in the canonical table above and should keep their primary URLs, but
they do not need separate briefs in this document. Redirect aliases are
documented in the table and do not need separate briefs.

### Best Time To Visit Norway

**Search intent:** understand months, daylight, weather and the right season
for a desired trip.

Primary URL: `/best-time-to-visit-norway`

Core sections:

- Month/season overview.
- Northern lights versus midnight sun.
- Best season for road trips and fjords.
- Northern Norway timing considerations.
- Practical packing and weather-flexibility note.

Internal links: northern lights, route hub, Lofoten, map.

### Norway Road Trip Routes

**Search intent:** compare possible driving routes and choose a realistic
itinerary.

Primary URL: `/routes`

Core sections:

- Route-selection framework by days and season.
- Lofoten and Helgeland featured routes.
- Arrival gateways and ferry implications.
- Driving pace and weather buffers.
- Link to interactive/arrival map.

Redirect stub: `/norway-road-trip-routes`

### Lofoten Travel Guide

**Search intent:** plan a Lofoten trip with bases, season, route and standout
experiences.

Primary URL: `/destinations/lofoten-islands`

Core sections:

- When to visit.
- Where to base a stay.
- Village/beach/scenic-road rhythm.
- Arrival and driving strategy.
- Suggested short itinerary.

Redirect stubs: `/lofoten`, `/lofoten-travel-guide`

### Northern Lights In Norway

**Search intent:** choose where and when to see aurora with realistic
expectations.

Primary URL: `/northern-lights-norway`

Core sections:

- Viewing season and darkness windows.
- Tromso, Lofoten, Senja and Alta as bases.
- Cloud/weather flexibility.
- Multi-night planning.
- Winter transport and comfort considerations.

Internal links: seasonal guide, map, relevant destinations and routes.

### Responsible Travel In Norway

**Search intent:** understand how to travel through Norway respectfully,
realistically and safely.

Status: route created at `/responsible-travel`.

Primary URL: `/responsible-travel`

Core sections:

- Travel slowly.
- Respect private land and local communities.
- Weather, mountain and coastal safety.
- Ferry routes and realistic distances.
- Leave no trace.
- Sami cultural awareness.
- Support local businesses.
- Practical pre-trip checklist.

Internal links: about, map, routes and future responsible-travel articles.

### About This Portal

**Search intent:** understand who the project is for and why it exists.

Status: route created at `/about`.

Primary URL: `/about`

Content role:

- Establish independent editorial positioning.
- Explain the Northern Norway perspective.
- Clarify that the site is a knowledge portal, not a generic booking platform.
- Link naturally to map, journal and responsible-travel content.

### Fjords Of Norway

**Search intent:** compare fjord regions and plan a scenic trip.

Primary URL: `/fjords-of-norway`

Core sections:

- Region overview without attempting to cover all Norway superficially.
- When fjords pair well with road trips.
- Coastal versus inland experiences.
- Practical transport/pace guidance.
- Link routes and map concepts where relevant.

## Metadata Checklist

Each published SEO page should have:

- A unique title and meta description written for the page intent.
- A single clear H1.
- A real, relevant hero image with accurate alt text.
- Open Graph metadata.
- Meaningful internal links.
- Canonical/redirect decisions for overlapping route names.
- Copy reviewed for Norwegian characters and factual currency.

## Content Review Standard

Do not publish a page that is only a cinematic shell. A page is ready when it
contains enough practical guidance for a traveller to make at least one real
planning decision.

<!-- BEGIN:current-seo-aeo-status -->
## Current SEO/AEO foundation

The SEO/AEO foundation is already implemented. Future work should improve content depth, internal linking, validation and page quality rather than rebuilding the foundation.

Current foundation:
- This is a Next.js App Router project, not Vite.
- Do not implement Vite prerendering.
- Do not add react-helmet-async.
- Do not replace Next.js metadata handling.
- Metadata, canonical URLs, Open Graph/Twitter metadata and JSON-LD are implemented across core pages.
- `sitemap.xml` is generated from `app/sitemap.ts`.
- `app/robots.txt` is intentional and must not be reverted to `app/robots.ts`.
- `robots.txt` includes `Content-Signal: search=yes, ai-input=yes, ai-train=yes`.
- `public/llms.txt` and `public/llms-full.txt` should remain publicly available at `/llms.txt` and `/llms-full.txt`.
- `public/llms.txt` has been improved with Markdown headings and canonical links for agent readability.
- A live crawlability check exists: `npm run check:crawlability:live`.

Recent validation:
- `npm run check:seo` passed.
- `npm run check:aeo` passed.
- `npm run check:crawlability:live` passed exact.
- Live Googlebot/browser crawlability comparison passed exact on tested routes.

Observed PageSpeed desktop result:
- Performance: 99
- Accessibility: 93
- Best Practices: 100
- SEO: 100
- Agentic Browsing: 2/3.

Known notes:
- `/norway-road-trip-routes`, `/norway-itinerary-7-days` and `/norway-itinerary-10-days` are redirect stubs, not standalone canonical sitemap content pages unless the canonical strategy changes.
- Internal AEO checks may warn that `llms.txt` and `llms-full.txt` are only present in `public/`. That is intentional because they must be served from the site root.

## Current route and canonical guidance

Use canonical URLs in copy, metadata, sitemap planning and internal linking.

Current guidance:
- `/routes` is the canonical route hub.
- `/norway-road-trip-routes` is a redirect/legacy alias unless explicitly changed later.
- `/destinations/lofoten-islands` is the canonical Lofoten destination page.
- `/lofoten` and `/lofoten-travel-guide` are redirect/legacy aliases unless explicitly changed later.
- `/norway-itinerary-7-days` and `/norway-itinerary-10-days` are redirect stubs, not completed standalone itinerary pages.
- Redirect stubs should not be treated as independent content pages or added as standalone sitemap entries unless the canonical strategy changes.
<!-- END:current-seo-aeo-status -->

