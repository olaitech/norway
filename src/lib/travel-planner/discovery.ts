import { distanceKm, distanceToPathKm } from "./geometry";
import { deduplicatePlaces } from "./geographic";
import { readSnapshot } from "./snapshot";
import type { PlannerFeature, ProviderQuery, ProviderResult } from "./types";

export function discoverPlaces(data: PlannerFeature[], query: ProviderQuery): ProviderResult {
  const { west, east, south, north } = query.bounds;
  if (![west, east, south, north, query.zoom].every(Number.isFinite) || west >= east || south >= north || query.zoom < 0 || query.zoom > 20 || data.length > 4000) throw new Error("Invalid discovery area.");
  const available = data.filter((p) => p.coordinates[0] >= west && p.coordinates[0] <= east && p.coordinates[1] >= south && p.coordinates[1] <= north && query.categories.includes(p.category) &&
    query.zoom >= (p.minZoom ?? 12) && p.access !== "private" && p.access !== "no" &&
    (!query.area || query.zoom < 9 || distanceKm(p.coordinates, query.area.center) <= query.area.radiusKm) &&
    (!query.corridor || distanceToPathKm(p.coordinates, query.corridor.coordinates) <= query.corridor.radiusKm));
  const features = available.slice(0, 150);
  const level = query.zoom < 7 ? "Selected towns and cities" : query.zoom < 12 ? "Regional places" : query.zoom < 14 ? "Local places and services" : "Local services and facilities";
  return { status: "ready", features, source: "Kartverket SSR / OpenStreetMap snapshot", message: `${level}. ${available.length > features.length ? "Showing the first 150 matches; zoom in or narrow the filters. " : ""}POI coverage is limited to the Helgeland pilot extract. Zoom in for more categories. Current opening and access are not verified.` };
}
let loaded: Promise<PlannerFeature[]> | null = null;
export function loadDiscoveryData(): Promise<PlannerFeature[]> {
  if (!loaded) loaded = Promise.all(["helgeland-osm", "norway-places"].map(async (file) => {
    const response = await fetch(`/data/travel-planner/${file}.json`, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error("Data file unavailable.");
    const text = await response.text();
    if (text.length > 2_000_000) throw new Error("Data file too large.");
    return readSnapshot(JSON.parse(text));
  })).then((groups) => deduplicatePlaces(groups.flat())).catch((error) => { loaded = null; throw error; });
  return loaded;
}
