import { validCoordinates, distanceKm } from "./geometry";
import type { Coordinates } from "./types";

export type RoutingProviderId = "vegvesen" | "heigit";
export type RoutePart = { coordinates: Coordinates[]; mode: "road" | "ferry" | "unknown"; label: string };
export type RoadRoute = {
  id: string; provider: RoutingProviderId; provenance: "provider" | "synthetic-test";
  parts: RoutePart[]; distanceMeters: number | null; durationSeconds: number | null;
  drivingSeconds: number | null; ferryCount: number | null; retrievedAt: string;
};
export type RouteReply = { status: "ready"; routes: RoadRoute[] } | { status: "unavailable" | "error" | "rate-limited" | "no-route"; message: string };
export type RoutingCapability = { enabled: boolean; provider: RoutingProviderId; message: string };
export const routeCredits = {
  vegvesen: { name: "Statens vegvesen Ruteplan v3", attribution: "Source: Statens vegvesen", licence: "NLOD 2.0", url: "https://data.norge.no/nlod/en/2.0" },
  heigit: { name: "openrouteservice / HeiGIT", attribution: "© openrouteservice by HeiGIT | Data from OpenStreetMap", licence: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" },
};
const object = (v: unknown): Record<string, unknown> => v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {};
function metric(value: unknown, max: number): number | null { return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= max ? value : null; }
function count(value: unknown) { const n = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value; return typeof n === "number" && Number.isSafeInteger(n) && n >= 0 && n <= 100 ? n : null; }
export function validateRouteStops(value: unknown): Coordinates[] {
  if (!Array.isArray(value) || value.length < 2 || value.length > 8 || !value.every((p) => Array.isArray(p) && p.length === 2 && p.every((n) => typeof n === "number") && validCoordinates(p as Coordinates) && p[0] >= -10 && p[0] <= 33 && p[1] >= 57 && p[1] <= 82)) throw new Error("Choose two to eight locations in the supported Norway area.");
  if (value.some((point, i) => i > 0 && distanceKm(point, value[i - 1]) < .01)) throw new Error("Adjacent stops must be different locations.");
  return value.map((p) => [p[0], p[1]]);
}
function line(value: unknown): Coordinates[] {
  if (!Array.isArray(value) || value.length < 2 || value.length > 20_000 || !value.every((p) => Array.isArray(p) && p.length === 2 && p.every((n) => typeof n === "number") && validCoordinates(p as Coordinates) && p[0] >= -15 && p[0] <= 40 && p[1] >= 54 && p[1] <= 83)) throw new Error("Invalid route geometry.");
  return value as Coordinates[];
}
/** Provider geometry stays in separate parts. Never bridge a missing section. */
export function parseVegvesen(payload: unknown, retrievedAt: string): RoadRoute[] {
  const rows = object(payload).routes;
  if (!Array.isArray(rows) || rows.length > 3) throw new Error("Invalid route response.");
  return rows.filter((r) => object(r).isObstructed === false).map((row, index) => {
    const r = object(row), statistic = object(r.statistic);
    if (r.type !== "FeatureCollection" || !Array.isArray(r.features) || r.features.length > 2000) throw new Error("Invalid route parts.");
    const parts = r.features.flatMap((item, part) => {
      const f = object(item), g = object(f.geometry);
      if (g.type === "Point") return []; // Arrival/departure markers are not route lines.
      if (g.type !== "LineString") throw new Error("Unsupported route geometry.");
      return [{ coordinates: line(g.coordinates), mode: "unknown" as const, label: `Part ${part + 1}` }];
    });
    const driving = metric(statistic.totalDriveTime, 100_000), duration = metric(statistic.totalTime, 100_000);
    return { id: `vegvesen-${index}`, provider: "vegvesen" as const, provenance: "provider" as const, parts,
      distanceMeters: metric(statistic.totalLength, 6_000_000), drivingSeconds: driving === null ? null : driving * 60,
      durationSeconds: duration === null ? null : duration * 60, ferryCount: count(statistic.ferryCount), retrievedAt };
  }).filter((r) => r.parts.length);
}
export function parseHeigit(payload: unknown, retrievedAt: string): RoadRoute[] {
  const rows = object(payload).features;
  if (object(payload).type !== "FeatureCollection" || !Array.isArray(rows) || rows.length > 3) throw new Error("Invalid route response.");
  return rows.map((item, index) => {
    const f = object(item), g = object(f.geometry), p = object(f.properties), summary = object(p.summary);
    if (g.type !== "LineString") throw new Error("Invalid route geometry.");
    const geometry = line(g.coordinates), extras = object(p.extras), values = object(extras.waytype).values;
    const ranges = Array.isArray(values) ? values : [];
    if (ranges.length > 2000) throw new Error("Too many route parts.");
    const parts: RoutePart[] = [];
    let next = 0;
    for (const value of ranges) {
      if (!Array.isArray(value) || value.length < 3) throw new Error("Invalid route ranges.");
      const [start, end, type] = value;
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start !== next || end <= start || end >= geometry.length) throw new Error("Invalid route ranges.");
      // ORS waytype 9 also covers shuttle trains; do not claim a verified ferry.
      parts.push({ coordinates: geometry.slice(start, end + 1), mode: type === 9 ? "ferry" : type >= 1 && type <= 3 ? "road" : "unknown", label: `Part ${parts.length + 1}` }); next = end;
    }
    if (next < geometry.length - 1) parts.push({ coordinates: geometry.slice(next), mode: "unknown", label: `Part ${parts.length + 1}` });
    return { id: `heigit-${index}`, provider: "heigit", provenance: "provider", parts, distanceMeters: metric(summary.distance, 6_000_000),
      durationSeconds: metric(summary.duration, 6_000_000), drivingSeconds: null, ferryCount: null, retrievedAt };
  });
}
export function validateRoadRoutes(value: unknown): RoadRoute[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > 3) throw new Error("Invalid route result.");
  let vertices = 0;
  for (const item of value) {
    const r = object(item);
    if (!["vegvesen", "heigit"].includes(String(r.provider)) || !["provider", "synthetic-test"].includes(String(r.provenance)) || typeof r.id !== "string" || r.id.length > 80 || typeof r.retrievedAt !== "string" || !Number.isFinite(Date.parse(r.retrievedAt)) || !Array.isArray(r.parts) || !r.parts.length || r.parts.length > 2000) throw new Error("Invalid route result.");
    for (const part of r.parts) {
      const p = object(part);
      if (!["road", "ferry", "unknown"].includes(String(p.mode)) || typeof p.label !== "string" || p.label.length > 80) throw new Error("Invalid route part.");
      vertices += line(p.coordinates).length;
    }
    for (const key of ["distanceMeters", "durationSeconds", "drivingSeconds"]) if (r[key] !== null && metric(r[key], 6_000_000) === null) throw new Error("Invalid route metric.");
    if (r.ferryCount !== null && count(r.ferryCount) === null) throw new Error("Invalid ferry count.");
  }
  if (vertices > 20_000) throw new Error("Route geometry exceeds the local limit.");
  return value as RoadRoute[];
}
export function routePoints(route: RoadRoute): Coordinates[] { return route.parts.flatMap((part) => part.coordinates); }

/** Bounded candidate grid, followed by spherical segment distance. No road-detour inference. */
type Vector = [number, number, number];
function unit(point: Coordinates): Vector { const lat = point[1] * Math.PI / 180, lon = point[0] * Math.PI / 180; return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)]; }
const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vector, b: Vector): Vector => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function routeIndex(route: RoadRoute) {
  const bins = new Map<string, number[]>(), wide: number[] = [], segments: { a: Vector; b: Vector; normal: Vector | null; start: Vector | null; end: Vector | null; left: number; right: number; bottom: number; top: number }[] = [];
  for (const part of route.parts) for (let i = 1; i < part.coordinates.length; i++) {
    const a = part.coordinates[i - 1], b = part.coordinates[i], id = segments.length;
    // Conservative latitude padding for northward great-circle curvature.
    const curve = Math.abs(b[0] - a[0]) ** 2 * .003 + .00001;
    const extent = { left: Math.min(a[0], b[0]), right: Math.max(a[0], b[0]), bottom: Math.min(a[1], b[1]) - curve, top: Math.max(a[1], b[1]) + curve };
    const left = Math.floor(extent.left * 10) - 1, right = Math.floor(extent.right * 10) + 1, bottom = Math.floor(extent.bottom * 10) - 1, top = Math.floor(extent.top * 10) + 1;
    const av = unit(a), bv = unit(b), n = cross(av, bv), size = Math.hypot(...n);
    const normal: Vector | null = size > 1e-14 ? [n[0] / size, n[1] / size, n[2] / size] : null;
    segments.push({ a: av, b: bv, normal, start: normal ? cross(normal, av) : null, end: normal ? cross(normal, bv) : null, ...extent });
    if ((right - left + 1) * (top - bottom + 1) > 200) { wide.push(id); continue; }
    for (let x = left; x <= right; x++) for (let y = bottom; y <= top; y++) { const key = `${x}:${y}`; const bin = bins.get(key); if (bin) bin.push(id); else bins.set(key, [id]); }
  }
  const visited = new Uint32Array(segments.length), cache = new Map<string, number | null>(); let generation = 0;
  return (point: Coordinates, radiusKm: number): number | null => {
    if (!validCoordinates(point) || !Number.isFinite(radiusKm) || radiusKm < 1 || radiusKm > 25) throw new Error("Invalid route corridor.");
    const key = `${point[0]}:${point[1]}:${radiusKm}`;
    if (cache.has(key)) return cache.get(key)!;
    generation = (generation + 1) >>> 0; if (generation === 0) { visited.fill(0); generation = 1; }
    const lat = radiusKm / 110, lon = lat / Math.cos(Math.min(85, Math.abs(point[1]) + lat) * Math.PI / 180);
    const p = unit(point); let bestCos = Math.cos(radiusKm / 6371.0088), found = false;
    const consider = (id: number) => {
      if (visited[id] === generation) return; visited[id] = generation;
      const segment = segments[id];
      if (segment.right < point[0] - lon || segment.left > point[0] + lon || segment.top < point[1] - lat || segment.bottom > point[1] + lat) return;
      let closest = Math.max(dot(p, segment.a), dot(p, segment.b));
      if (segment.normal && segment.start && segment.end && dot(p, segment.start) >= 0 && dot(p, segment.end) <= 0) {
        const normalDistance = dot(p, segment.normal);
        closest = Math.max(closest, Math.sqrt(Math.max(0, 1 - normalDistance ** 2)));
      }
      if (closest >= bestCos) { bestCos = Math.min(1, closest); found = true; }
    };
    for (const id of wide) consider(id);
    for (let x = Math.floor((point[0] - lon) * 10); x <= Math.floor((point[0] + lon) * 10); x++) for (let y = Math.floor((point[1] - lat) * 10); y <= Math.floor((point[1] + lat) * 10); y++) for (const id of bins.get(`${x}:${y}`) ?? []) consider(id);
    const result = found ? Math.acos(bestCos) * 6371.0088 : null;
    if (cache.size >= 4000) cache.delete(cache.keys().next().value!);
    cache.set(key, result); return result;
  };
}
