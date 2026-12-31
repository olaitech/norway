Trips Norway Phase 3A local discovery datasets

OpenStreetMap pilot: helgeland-osm.json
© OpenStreetMap contributors. ODbL 1.0: https://opendatacommons.org/licenses/odbl/1-0/
Original database: https://www.openstreetmap.org/copyright
Retrieved: 2026-12-30T22:26:20.502Z; upstream base: 2026-12-30T22:24:06Z
793 normalized records, including 12 simplified named path segments.
Scope: longitude 11.8–13.4, latitude 65.3–66.45 (part of Helgeland, not the whole region or Fv17).
Derivative database is supplied here under ODbL 1.0. Changes: category mapping, representative centres, selected tags, simplified path geometry, English generic labels when no name exists.
One bounded manual category query and one centre-completion query were made on the main Overpass instance. The app never uses Overpass or Nominatim. No automatic refresh is scheduled.
Contributor identity, contact details, reviews, opening hours and prices are not included. IDs, source update timestamps, original source links and retrieval dates are retained. Paths are mapped segments, not a complete route network or verified hiking recommendations.

Official town reference collection: norway-places.json
SSR © Kartverket. CC BY 4.0: https://creativecommons.org/licenses/by/4.0/
Terms: https://www.kartverket.no/api-og-data/vilkar-for-bruk
Retrieved: 2026-12-30T22:26:19.948Z; each feature retains its actual retrieval timestamp.
100 approved active references (99 city records + Nesna settlement). Selected cities have earlier zoom thresholds. This is not a complete settlement database.
Changes: normalized fields, approved aliases, English explanatory descriptions and zoom thresholds. Source coordinates are retained in WGS84 longitude/latitude order. These are reference points, not road entrances. Source timestamps without timezones are retained without inventing UTC.
SSR and OSM collections are separate files under their respective licences.

Data quality and refresh
Source provenance is verified; facilities, access and current conditions have not been independently inspected. A missing point never proves a facility is absent. Private/no-access OSM records are suppressed in discovery. Other access remains unknown. No opening hours, live availability, prices or driving routes are claimed.
Names may be shared by different places. Deduplication uses source identity and explicit Wikidata identity plus category/kind; proximity alone is never sufficient.
For maintenance use a rights-checked regional extract (e.g. Geofabrik) or an owner-arranged source. Reuse the normalization modules and validate the resulting snapshot offline. Do not turn the manual Overpass query into a scheduled refresh/backend. See docs/travel-planner-data-sources.md and docs/travel-planner-phase3a.md in the repository for review gates.

Phase 3B additions — 31 December 2026

helgeland-expansion.json: 390 source records; retrieved 2026-12-31T01:34:36.756Z; source version 2026-12-31T01:32:39Z.
lofoten-osm.json: 824 source records; retrieved 2026-12-31T01:34:48.529Z; source version 2026-12-31T01:32:39Z.
norway-overview.json: 2 source records; retrieved 2026-12-31T01:34:48.529Z; source version 2026-12-31T01:32:39Z.

All three additions: © OpenStreetMap contributors, ODbL 1.0, https://opendatacommons.org/licenses/odbl/1-0/ . Original source https://www.openstreetmap.org/copyright . These filtered derivative databases remain available under ODbL with source IDs, selected factual tags, representative centres and explicit unknown-access status. No tourism copy/images, contributor identities, contacts, hours, prices or availability. Newly retained path geometry is source geometry, not a calculated driving route or certified hike. Geometry-length values are labelled estimates; elevation/difficulty/other source tags do not establish safety or legal access.

Helgeland additions: longitude 11.8–13.4 E, latitude 65.3–66.45 N. Western Lofoten: longitude 12.95–13.65 E, latitude 67.85–68.25 N. Park overview: two representative points copied from those regional files, not national completeness or legal polygons. Three bounded manual requests acquired extra categories, the small Lofoten area, and missing centres for the same objects; no repeated/scheduled/app Overpass or Nominatim traffic.

Existing 793 OSM + 100 SSR distributions above are unchanged. Across all five assets there are 2,095 unique provider records, including 1,995 OSM and 100 SSR. Fourteen repeated source IDs, including the two intentional park overview copies, are reconciled before display. Source namespaces/updated versions are used; ambiguous nearby businesses/quays are not merged by distance/name alone.

No blanket verification claim: structural checks cover every distribution, limited independent samples are documented separately. Source edit dates can be old without proving closure. No recent site/access inspection is implied. Independent sample notes, rejected candidates, licence boundaries and maintenance instructions: docs/travel-planner-phase3b.md and docs/travel-planner-data-sources.md.

Offline preparation: node scripts/prepare-planner-region.mjs helgeland|lofoten output/path.json . No network or scheduled refresh. Existing replacement requires separately reviewed --replace-reviewed. Run node scripts/check-planner-data.mjs and all relevant regressions before approving a data refresh. Official national trail/protected-area/heritage/transit and DMO imports remain individually gated; do not reclassify a public map viewer as an open dataset.
