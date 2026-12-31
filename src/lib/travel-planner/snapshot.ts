import { deduplicatePlaces } from "./geographic";
import { distanceKm, validCoordinates } from "./geometry";
import { categories, type Bounds, type Category, type Coordinates, type GeographicAttributes, type PlannerFeature, type PlaceSource } from "./types";

export type Snapshot = { schemaVersion: 1; provider: "openstreetmap" | "kartverket-ssr"; retrievedAt: string; version: string; licence: string; licenceUrl: string; features: PlannerFeature[] };
export const regionBounds: Record<"helgeland" | "lofoten", Bounds> = {
  helgeland: { west: 11.8, east: 13.4, south: 65.3, north: 66.45 },
  lofoten: { west: 12.95, east: 13.65, south: 67.85, north: 68.25 },
};
const kinds: Record<string, [Category, string, number]> = {
  restaurant: ["food", "Restaurant", 12], cafe: ["food", "Cafe", 12], fast_food: ["food", "Food stop", 13],
  supermarket: ["groceries", "Grocery store", 12], convenience: ["groceries", "Convenience store", 13],
  fuel: ["fuel", "Fuel station", 12], charging_station: ["charging", "EV charging station", 12],
  toilets: ["facilities", "Toilets", 14], parking: ["facilities", "Parking", 14], rest_area: ["facilities", "Rest area", 10],
  drinking_water: ["facilities", "Drinking water point", 14], pharmacy: ["facilities", "Pharmacy", 14],
  sanitary_dump_station: ["facilities", "Campervan waste disposal", 14], shelter: ["facilities", "Shelter", 13],
  ferry_terminal: ["ferries", "Ferry terminal", 9], station: ["transport", "Public transport station", 11],
  camp_site: ["camping", "Campsite", 10], caravan_site: ["camping", "Campervan site", 10],
  hotel: ["stays", "Hotel", 10], motel: ["stays", "Motel", 11], hostel: ["stays", "Hostel", 11], chalet: ["stays", "Cabin", 12],
  alpine_hut: ["stays", "Mountain hut", 11], wilderness_hut: ["stays", "Wilderness hut", 11],
  viewpoint: ["viewpoints", "Viewpoint", 9], attraction: ["culture", "Attraction", 9], museum: ["culture", "Museum", 9],
  trailhead: ["hiking", "Trailhead", 11], path: ["hiking", "Mapped path", 12],
  picnic_site: ["facilities", "Picnic area", 12], information: ["facilities", "Tourist information office", 13],
  peak: ["nature", "Mountain peak", 10], beach: ["nature", "Beach", 11], waterfall: ["nature", "Waterfall", 10],
  national_park: ["nature", "National park reference", 4], nature_reserve: ["nature", "Nature reserve reference", 9],
};
const record = (v: unknown): Record<string, unknown> => v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {};
const string = (v: unknown, max = 160) => typeof v === "string" && v.trim() && v.length <= max && !/[\u0000-\u001f\u007f]/.test(v) ? v.trim() : null;
const date = (v: unknown) => typeof v === "string" && v.length < 40 && Number.isFinite(Date.parse(v)) ? v : null;
const point = (v: unknown): v is Coordinates => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number") && validCoordinates(v as Coordinates);
const inside = (p: Coordinates, b: Bounds) => p[0] >= b.west && p[0] <= b.east && p[1] >= b.south && p[1] <= b.north;
const licences = { openstreetmap: ["ODbL 1.0", "https://opendatacommons.org/licenses/odbl/1-0/"], "kartverket-ssr": ["CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"] } as const;
function attributes(value: unknown): GeographicAttributes | undefined {
  const raw = record(value), result: GeographicAttributes = {};
  for (const key of ["difficulty", "surface", "seasonal", "footAccess", "wheelchair", "drinkingWater"] as const) {
    if (raw[key] !== undefined) { const v = string(raw[key], 80); if (!v) throw new Error("Invalid geographic attribute."); result[key] = v; }
  }
  for (const key of ["elevationMeters", "mappedLengthMeters"] as const) if (raw[key] !== undefined) {
    const n = raw[key]; if (typeof n !== "number" || !Number.isFinite(n) || n < (key === "elevationMeters" ? -500 : 0) || n > (key === "elevationMeters" ? 9000 : 200000)) throw new Error("Invalid geographic measure."); result[key] = n;
  }
  return Object.keys(result).length ? result : undefined;
}
function source(value: unknown): PlaceSource | null {
  const s = record(value), provider = s.provider;
  if (provider !== "openstreetmap" && provider !== "kartverket-ssr") return null;
  const id = string(s.id, 100), retrievedAt = date(s.retrievedAt), datasetVersion = string(s.datasetVersion, 100);
  if (!id || !retrievedAt || !datasetVersion || s.licence !== licences[provider][0] || s.licenceUrl !== licences[provider][1] || !(s.updatedAt === null || date(s.updatedAt))) return null;
  const url = provider === "openstreetmap" && /^(node|way|relation)\/[1-9]\d*$/.test(id) ? `https://www.openstreetmap.org/${id}` : provider === "kartverket-ssr" && /^[1-9]\d*$/.test(id) ? `https://ws.geonorge.no/stedsnavn/v1/sted?stedsnummer=${id}&utkoordsys=4326` : null;
  return url && s.url === url ? { provider, id, url, licence: licences[provider][0], licenceUrl: licences[provider][1], updatedAt: s.updatedAt as string | null, retrievedAt, datasetVersion } : null;
}
/** Offline only: fixed regional scope and factual allowlist; no contributor/contact fields. */
export function normalizeOsm(payload: unknown, region: keyof typeof regionBounds = "helgeland"): Snapshot {
  const root = record(payload), retrievedAt = date(root.retrievedAt), rows = root.elements, bounds = regionBounds[region];
  if (!bounds || !retrievedAt || !Array.isArray(rows) || rows.length > 2000) throw new Error("Invalid regional extract.");
  const features: PlannerFeature[] = [];
  for (const value of rows) {
    const item = record(value), tags = record(item.tags), center = record(item.center);
    if (!["node", "way", "relation"].includes(String(item.type)) || !Number.isSafeInteger(item.id) || Number(item.id) < 1) continue;
    const coordinates = [item.lon ?? center.lon, item.lat ?? center.lat];
    if (!point(coordinates) || !inside(coordinates, bounds)) continue;
    // A footway, information board or shared brand ID does not establish a hiking trail/office.
    const key = [tags.amenity, tags.shop, tags.tourism === "information" && tags.information !== "office" ? undefined : tags.tourism, tags.highway, tags.natural, tags.waterway, tags.boundary, tags.leisure, tags.public_transport].find((k) => typeof k === "string" && Object.hasOwn(kinds, k));
    if (typeof key !== "string") continue;
    const [category, kind, minZoom] = kinds[key], name = string(tags.name), id = `${item.type}/${item.id}`;
    const line = tags.highway === "path" && Array.isArray(item.geometry) && item.geometry.length >= 2 && item.geometry.length <= 1000 ? item.geometry.map(record).map((p) => [p.lon, p.lat]) : null;
    // Preserve all mapped vertices; reject over-budget lines rather than truncating into invented joins.
    const geometry = line && line.every(point) && line.every((p) => p[0] >= 4 && p[0] <= 32 && p[1] >= 57 && p[1] <= 72) ? line as Coordinates[] : undefined;
    const elevation = typeof tags.ele === "string" && /^-?\d+(\.\d+)?$/.test(tags.ele) ? Number(tags.ele) : undefined;
    let length = 0; if (geometry) for (let i = 1; i < geometry.length; i++) length += distanceKm(geometry[i - 1], geometry[i]) * 1000;
    const a = attributes({ ...(elevation !== undefined && elevation >= -500 && elevation <= 9000 ? { elevationMeters: elevation } : {}), ...(geometry && length <= 200000 ? { mappedLengthMeters: Math.round(length) } : {}), ...Object.fromEntries([["difficulty", tags.sac_scale], ["surface", tags.surface], ["seasonal", tags.seasonal], ["footAccess", tags.foot], ["wheelchair", tags.wheelchair], ["drinkingWater", tags.drinking_water]].filter(([, v]) => !!string(v, 80))) });
    features.push({ id: `osm:${id}`, name: name ?? kind, category, kind, coordinates, minZoom, geometry, region, verification: "source-record", attributes: a,
      aliases: [...new Set([string(tags["name:en"]), ...(string(tags.alt_name, 300)?.split(";") ?? [])].filter((v): v is string => !!string(v)))].slice(0, 50),
      access: string(tags.access, 40) ?? undefined, wikidata: typeof tags.wikidata === "string" && /^Q\d+$/.test(tags.wikidata) ? tags.wikidata : undefined,
      provenance: "osm-extract", description: `${kind} mapped in OpenStreetMap.${name ? "" : " No name is supplied by the source."} ${geometry ? "Mapped path segment, not a complete hike or a verified hiking recommendation." : "Position may represent an area rather than its entrance."} Check current access and conditions.`,
      source: { provider: "openstreetmap", id, url: `https://www.openstreetmap.org/${id}`, licence: licences.openstreetmap[0], licenceUrl: licences.openstreetmap[1], updatedAt: date(item.timestamp), retrievedAt: item.type !== "node" ? date(root.centreRetrievedAt) ?? retrievedAt : retrievedAt, datasetVersion: date(root.osmBase) ?? retrievedAt } });
  }
  return { schemaVersion: 1, provider: "openstreetmap", retrievedAt, version: date(root.osmBase) ?? retrievedAt, licence: licences.openstreetmap[0], licenceUrl: licences.openstreetmap[1], features: deduplicatePlaces(features) };
}
/** Validate the static distribution and reconstruct allowed fields, never preserve unknown properties. */
export function readSnapshot(payload: unknown): PlannerFeature[] {
  const root = record(payload);
  if (root.schemaVersion !== 1 || !["openstreetmap", "kartverket-ssr"].includes(String(root.provider)) || !date(root.retrievedAt) || !Array.isArray(root.features) || root.features.length > 2000) throw new Error("Invalid data snapshot.");
  const terms = licences[root.provider as keyof typeof licences];
  if (root.licence !== terms[0] || root.licenceUrl !== terms[1]) throw new Error("Snapshot licence mismatch.");
  const features: PlannerFeature[] = []; let vertices = 0;
  for (const value of root.features) {
    const p = record(value), s = source(p.source), name = string(p.name), description = string(p.description, 600);
    if (!s || s.provider !== root.provider || !name || !description || !point(p.coordinates) || !categories.includes(p.category as Category) || p.provenance !== (s.provider === "openstreetmap" ? "osm-extract" : "kartverket-ssr") || p.id !== `${s.provider === "openstreetmap" ? "osm" : "ssr"}:${s.id}`) continue;
    if (p.aliases !== undefined && (!Array.isArray(p.aliases) || p.aliases.length > 50 || p.aliases.some((v) => !string(v, 300)))) continue;
    if (p.minZoom !== undefined && (typeof p.minZoom !== "number" || !Number.isFinite(p.minZoom) || p.minZoom < 0 || p.minZoom > 20)) continue;
    if (p.geometry !== undefined && (!Array.isArray(p.geometry) || p.geometry.length < 2 || p.geometry.length > 1000 || !p.geometry.every(point))) continue;
    if (p.region !== undefined && (p.region !== "helgeland" && p.region !== "lofoten" || !inside(p.coordinates, regionBounds[p.region]))) continue;
    if (p.kind !== undefined && !string(p.kind, 80) || p.access !== undefined && !string(p.access, 40) || p.wikidata !== undefined && (typeof p.wikidata !== "string" || !/^Q\d+$/.test(p.wikidata))) continue;
    if (p.verification !== undefined && p.verification !== "source-record" && p.verification !== "sample-corroborated" || p.verificationNote !== undefined && !string(p.verificationNote, 300)) continue;
    let a: GeographicAttributes | undefined; try { a = attributes(p.attributes); } catch { continue; }
    const otherSources = p.otherSources === undefined ? [] : Array.isArray(p.otherSources) && p.otherSources.length <= 8 ? p.otherSources.map(source) : [null];
    if (otherSources.some((v) => !v)) continue;
    const geometry = p.geometry as Coordinates[] | undefined; vertices += geometry?.length ?? 0;
    if (vertices > 30000) throw new Error("Snapshot geometry budget exceeded.");
    features.push({ id: p.id as string, name, description, category: p.category as Category, coordinates: p.coordinates, provenance: p.provenance as PlannerFeature["provenance"], source: s,
      aliases: p.aliases as string[] | undefined, minZoom: p.minZoom as number | undefined, kind: p.kind as string | undefined, access: p.access as string | undefined,
      wikidata: p.wikidata as string | undefined, region: p.region as PlannerFeature["region"], geometry, attributes: a, otherSources: otherSources as PlaceSource[],
      verification: p.verification as PlannerFeature["verification"] ?? "source-record", verificationNote: p.verificationNote as string | undefined });
  }
  return deduplicatePlaces(features);
}
