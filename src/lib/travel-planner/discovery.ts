import { distanceKm, distanceToPathKm, distanceToGeometryKm, validCoordinates } from "./geometry";
import { deduplicatePlaces } from "./geographic";
import { readSnapshot, regionBounds } from "./snapshot";
import { categories as allowedCategories, type Category, type Coordinates, type PlannerFeature, type ProviderQuery, type ProviderResult } from "./types";

function visibleGeometry(p: PlannerFeature, b: ProviderQuery["bounds"]) {
  if (!p.geometry) return p.coordinates[0] >= b.west && p.coordinates[0] <= b.east && p.coordinates[1] >= b.south && p.coordinates[1] <= b.north;
  return p.geometry.slice(1).some((end, i) => {
    const start = p.geometry![i], dx = end[0] - start[0], dy = end[1] - start[1]; let from = 0, to = 1;
    for (const [p, q] of [[-dx, start[0] - b.west], [dx, b.east - start[0]], [-dy, start[1] - b.south], [dy, b.north - start[1]]]) {
      if (p === 0) { if (q < 0) return false; continue; }
      const t = q / p; if (p < 0) from = Math.max(from, t); else to = Math.min(to, t);
      if (from > to) return false;
    }
    return true;
  });
}

export function discoverPlaces(data: PlannerFeature[], query: ProviderQuery): ProviderResult {
  const { west, east, south, north } = query.bounds;
  if (![west, east, south, north, query.zoom].every(Number.isFinite) || west >= east || south >= north || query.zoom < 0 || query.zoom > 20 || data.length > 4000) throw new Error("Invalid discovery area.");
  const available = data.filter((p) => visibleGeometry(p, query.bounds) && query.categories.includes(p.category) &&
    query.zoom >= (p.minZoom ?? 12) && p.access !== "private" && p.access !== "no" && !["no", "private"].includes(p.attributes?.footAccess ?? "") &&
    (!query.area || query.zoom < 9 || distanceKm(p.coordinates, query.area.center) <= query.area.radiusKm) &&
    (!query.corridor || distanceToPathKm(p.coordinates, query.corridor.coordinates) <= query.corridor.radiusKm));
  // Stable priority within the cap: overview geography first, never provider/brand sponsorship.
  const features = available.sort((a, b) => (a.minZoom ?? 12) - (b.minZoom ?? 12)).slice(0, 150);
  const level = query.zoom < 7 ? "Selected towns and cities" : query.zoom < 12 ? "Regional places" : query.zoom < 14 ? "Local places and services" : "Local services and facilities";
  return { status: "ready", features, source: "Kartverket SSR / OpenStreetMap snapshot", message: `${level}. ${available.length > features.length ? "Showing the first 150 matches; zoom in or narrow the filters. " : ""}Detailed coverage: parts of Helgeland and western Lofoten only. National references are selected, not complete. Zoom in for more categories. Current opening and access are not verified.` };
}
export function needsLofoten(view: import("./types").Viewport) {
  const b = regionBounds.lofoten;
  return view.zoom >= 8 && view.west <= b.east && view.east >= b.west && view.south <= b.north && view.north >= b.south;
}

function nearbyBounds(center: Coordinates, radiusKm: number) {
  const lat = radiusKm / 110, lon = lat / Math.cos(Math.min(85, Math.abs(center[1]) + lat) * Math.PI / 180);
  return { west: center[0] - lon, east: center[0] + lon, south: center[1] - lat, north: center[1] + lat };
}
function intersects(a: ProviderQuery["bounds"], b: ProviderQuery["bounds"]) {
  return a.west <= b.east && a.east >= b.west && a.south <= b.north && a.north >= b.south;
}
export function nearbyNeedsLofoten(center: Coordinates, radiusKm: number) {
  return intersects(nearbyBounds(center, radiusKm), regionBounds.lofoten);
}
export type NearbyResult = ProviderResult & { distances: Map<string, { km: number; geometry: boolean }>; total: number };

/** Downloaded records only. Filter access/category/radius and rank before the 150 cap. */
export function discoverNearby(data: PlannerFeature[], center: Coordinates, radiusKm: number, categories: Category[], failed: string[] = []): NearbyResult {
  if (!validCoordinates(center) || ![1, 5, 15, 25].includes(radiusKm) || data.length > 4000 || categories.some((c) => !allowedCategories.includes(c))) throw new Error("Invalid nearby request.");
  const bounds = nearbyBounds(center, radiusKm);
  const helgeland = intersects(bounds, regionBounds.helgeland), lofoten = intersects(bounds, regionBounds.lofoten);
  const regionalFailure = helgeland && failed.some((f) => ["helgeland-osm", "helgeland-expansion"].includes(f)) || lofoten && failed.includes("lofoten-osm");
  const matches = data.filter((p) => categories.includes(p.category) && p.access !== "private" && p.access !== "no" && !["no", "private"].includes(p.attributes?.footAccess ?? "") && visibleGeometry(p, bounds))
    .map((place) => ({ place, km: place.geometry ? distanceToGeometryKm(center, place.geometry) : distanceKm(center, place.coordinates) }))
    .filter((p) => p.km <= radiusKm).sort((a, b) => a.km - b.km || a.place.id.localeCompare(b.place.id));
  const nearest = matches.slice(0, 150);
  const unavailable = !data.length && !!failed.length;
  const coverage = unavailable ? "Dataset unavailable. Retry the download; absence of records says nothing about facilities." : regionalFailure ? "Regional dataset unavailable in part. Results include available downloaded records only." : !helgeland && !lofoten ? "Limited regional coverage. Detailed records cover parts of Helgeland and western Lofoten only; nationwide references are sparse." : "Pilot coverage only: parts of Helgeland and western Lofoten. Records are not a complete local inventory.";
  return { status: unavailable ? "error" : "ready", source: "Downloaded Kartverket SSR / OpenStreetMap records", features: nearest.map((p) => p.place), distances: new Map(nearest.map((p) => [p.place.id, { km: p.km, geometry: !!p.place.geometry }])), total: matches.length,
    message: `${coverage} ${matches.length ? `${nearest.length} nearest matching records within ${radiusKm} km.${matches.length > 150 ? " Showing the nearest 150; narrow the radius or categories." : ""}` : unavailable ? "" : "No matching records in the available data for these categories and radius. This does not establish that no facilities exist."} Distances are straight-line to a reference point or the nearest mapped segment, not road distance or an accessible entrance. Check access and conditions.` };
}
/** Fixed static assets only; no viewport URL relay, upstream request, persistent GPS or growing cache. */
export function createDiscoveryLoader(fetcher: typeof fetch = fetch, now = Date.now) {
  const cache = new Map<string, Promise<PlannerFeature[]>>(), failedAt = new Map<string, number>();
  async function load(file: string): Promise<PlannerFeature[]> {
    if (failedAt.has(file) && now() - failedAt.get(file)! < 5000) throw new Error("Snapshot retry cooling down.");
    if (!cache.has(file)) cache.set(file, (async () => {
      const response = await fetcher(`/data/travel-planner/${file}.json`, { signal: AbortSignal.timeout(8000), redirect: "error" });
      if (!response.ok || !response.body) throw new Error("Data file unavailable.");
      const reader = response.body.getReader(), chunks: Uint8Array[] = []; let bytes = 0;
      for (;;) { const { done, value } = await reader.read(); if (done) break; bytes += value.byteLength; if (bytes > 1_500_000) { await reader.cancel(); throw new Error("Data file too large."); } chunks.push(value); }
      const content = new Uint8Array(bytes); let offset = 0; for (const chunk of chunks) { content.set(chunk, offset); offset += chunk.length; }
      const payload = JSON.parse(new TextDecoder().decode(content)), features = readSnapshot(payload);
      if (!features.length || features.length !== payload.features.length) throw new Error("Snapshot quality validation failed.");
      failedAt.delete(file); return features;
    })().catch((error) => { cache.delete(file); failedAt.set(file, now()); throw error; }));
    return cache.get(file)!;
  }
  return async (includeLofoten = false) => {
    const files = ["norway-places", "helgeland-osm", "helgeland-expansion", "norway-overview", ...(includeLofoten ? ["lofoten-osm"] : [])];
    const results = await Promise.allSettled(files.map(load));
    return { features: deduplicatePlaces(results.flatMap((r) => r.status === "fulfilled" ? r.value : [])), failed: results.flatMap((r, i) => r.status === "rejected" ? [files[i]] : []) };
  };
}
export const loadDiscoveryData = createDiscoveryLoader();
