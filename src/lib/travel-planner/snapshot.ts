import { deduplicatePlaces } from "./geographic";
import { validCoordinates } from "./geometry";
import type { Category, Coordinates, PlannerFeature } from "./types";

export type Snapshot = { schemaVersion: 1; provider: "openstreetmap" | "kartverket-ssr"; retrievedAt: string; version: string; licence: string; licenceUrl: string; features: PlannerFeature[] };
const kinds: Record<string, [Category, string, number]> = {
  restaurant: ["food", "Restaurant", 12], cafe: ["food", "Cafe", 12], fast_food: ["food", "Food stop", 13],
  supermarket: ["groceries", "Grocery store", 12], convenience: ["groceries", "Convenience store", 13],
  fuel: ["fuel", "Fuel station", 12], toilets: ["facilities", "Toilets", 14], parking: ["facilities", "Parking", 14],
  rest_area: ["facilities", "Rest area", 10], ferry_terminal: ["ferries", "Ferry terminal", 9],
  camp_site: ["camping", "Campsite", 10], caravan_site: ["camping", "Campervan site", 10],
  viewpoint: ["viewpoints", "Viewpoint", 9], attraction: ["culture", "Attraction", 9], museum: ["culture", "Museum", 9],
  trailhead: ["hiking", "Trailhead", 11], path: ["hiking", "Mapped path", 12],
};
const record = (v: unknown): Record<string, unknown> => v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {};
const string = (v: unknown, max = 160) => typeof v === "string" && v.trim() && v.length <= max && !/[\u0000-\u001f]/.test(v) ? v.trim() : null;
const date = (v: unknown) => typeof v === "string" && v.length < 40 && Number.isFinite(Date.parse(v)) ? v : null;

/** Offline importer: only permitted factual tags, never contributor identities or live claims. */
export function normalizeOsm(payload: unknown): Snapshot {
  const root = record(payload), retrievedAt = date(root.retrievedAt), rows = root.elements;
  if (!retrievedAt || !Array.isArray(rows) || rows.length > 2000) throw new Error("Invalid regional extract.");
  const features: PlannerFeature[] = [];
  for (const value of rows) {
    const item = record(value), tags = record(item.tags), center = record(item.center);
    if (!["node", "way", "relation"].includes(String(item.type)) || !Number.isSafeInteger(item.id) || Number(item.id) < 1) continue;
    const coordinates: Coordinates = [Number(item.lon ?? center.lon), Number(item.lat ?? center.lat)];
    if (!validCoordinates(coordinates) || coordinates[0] < 11.8 || coordinates[0] > 13.4 || coordinates[1] < 65.3 || coordinates[1] > 66.45) continue;
    const selected = [tags.amenity, tags.shop, tags.tourism, tags.highway].map((key) => kinds[String(key)]).find(Boolean);
    if (!selected) continue;
    const [category, kind, minZoom] = selected, name = string(tags.name);
    const id = `${item.type}/${item.id}`;
    const line = tags.highway === "path" && Array.isArray(item.geometry) ? item.geometry.slice(0, 2001).map(record).map((point): Coordinates => [Number(point.lon), Number(point.lat)]) : null;
    const geometry = line && line.length >= 2 && line.length <= 2000 && line.every(validCoordinates) ? line.filter((_point, index) => index === line.length - 1 || index % Math.max(1, Math.ceil(line.length / 300)) === 0) : undefined;
    features.push({ id: `osm:${id}`, name: name ?? kind, category, kind, coordinates, minZoom, geometry,
      aliases: [string(tags["name:en"]), ...(string(tags.alt_name, 300)?.split(";") ?? [])].filter((v): v is string => !!v),
      access: string(tags.access, 40) ?? undefined, wikidata: typeof tags.wikidata === "string" && /^Q\d+$/.test(tags.wikidata) ? tags.wikidata : undefined,
      provenance: "osm-extract", description: `${kind} mapped in OpenStreetMap.${name ? "" : " No name is supplied by the source."} ${geometry ? "Simplified mapped path, not a verified hiking recommendation." : "Position may represent an area rather than its entrance."} Check current access and conditions.`,
      source: { provider: "openstreetmap", id, url: `https://www.openstreetmap.org/${id}`, licence: "ODbL 1.0", licenceUrl: "https://opendatacommons.org/licenses/odbl/1-0/", updatedAt: date(item.timestamp), retrievedAt, datasetVersion: date(root.osmBase) ?? retrievedAt } });
  }
  return { schemaVersion: 1, provider: "openstreetmap", retrievedAt, version: date(root.osmBase) ?? retrievedAt, licence: "ODbL 1.0", licenceUrl: "https://opendatacommons.org/licenses/odbl/1-0/", features: deduplicatePlaces(features) };
}

/** Validate our static distribution too; malformed files never become live facilities. */
export function readSnapshot(payload: unknown): PlannerFeature[] {
  const root = record(payload);
  if (root.schemaVersion !== 1 || !["openstreetmap", "kartverket-ssr"].includes(String(root.provider)) || !date(root.retrievedAt) || !Array.isArray(root.features) || root.features.length > 2000) throw new Error("Invalid data snapshot.");
  return root.features.filter((item): item is PlannerFeature => {
    const p = record(item), source = record(p.source);
    return !!string(p.id, 100) && !!string(p.name) && !!string(p.description, 600) && Array.isArray(p.coordinates) && p.coordinates.length === 2 && p.coordinates.every((v) => typeof v === "number") && validCoordinates(p.coordinates as Coordinates) &&
      (p.provenance === "osm-extract" || p.provenance === "kartverket-ssr") && source.provider === root.provider && !!date(source.retrievedAt) && !!string(source.id, 100) &&
      (p.provenance === "osm-extract" ? /^https:\/\/www\.openstreetmap\.org\/(node|way|relation)\/\d+$/.test(String(source.url)) : /^https:\/\/ws\.geonorge\.no\/stedsnavn\/v1\/sted\?stedsnummer=\d+&utkoordsys=4326$/.test(String(source.url))) &&
      ["charging", "fuel", "food", "groceries", "camping", "stays", "hiking", "viewpoints", "culture", "facilities", "ferries", "places"].includes(String(p.category)) &&
      (p.aliases === undefined || Array.isArray(p.aliases) && p.aliases.length <= 50 && p.aliases.every((v) => !!string(v, 300))) &&
      (p.kind === undefined || !!string(p.kind, 80)) && (p.access === undefined || !!string(p.access, 40)) &&
      (p.minZoom === undefined || typeof p.minZoom === "number" && Number.isFinite(p.minZoom) && p.minZoom >= 0 && p.minZoom <= 20) &&
      (source.updatedAt === null || !!date(source.updatedAt)) && !!string(source.licence, 40) && !!string(source.datasetVersion, 100) &&
      (p.geometry === undefined || Array.isArray(p.geometry) && p.geometry.length >= 2 && p.geometry.length <= 300 && p.geometry.every((point) => Array.isArray(point) && point.length === 2 && validCoordinates(point as Coordinates)));
  });
}
