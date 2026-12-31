import { distanceKm, validCoordinates } from "./geometry";
import type { Coordinates } from "./types";

export type WeatherProduct = "forecast" | "alerts" | "nowcast";
export type WeatherPeriod = { hours: number; precipitation: number | null; symbol: string | null };
export type WeatherPoint = { time: string; temperature: number | null; wind: number | null; direction: number | null; gust: number | null; precipitationRate: number | null; periods: WeatherPeriod[] };
export type Forecast = { updatedAt: string; points: WeatherPoint[]; radarCoverage?: string };
export type WeatherAlert = { id: string; title: string; description: string; instruction: string | null; area: string; severity: string; color: string | null; from: string; until: string; sourceUrl: string; geometry: { type: "Polygon" | "MultiPolygon"; coordinates: Coordinates[][] | Coordinates[][][] } };
export type WeatherData = { forecast?: Forecast; alerts?: WeatherAlert[] };
export type WeatherReply = WeatherData & { provenance: "met-norway" | "synthetic-test"; product: WeatherProduct; coordinates: Coordinates; retrievedAt: string; checkedAt: string; expiresAt: string; nextRequestAt: string; stale: boolean; deprecated: boolean; cache: "hit" | "miss" | "revalidated"; message?: string };

const object = (v: unknown): Record<string, unknown> => v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {};
function text(v: unknown, max = 12000): string { if (typeof v !== "string" || !v.trim() || v.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v)) throw Error("Invalid MET text."); return v; }
function instant(v: unknown): string { const s = text(v, 40); if (!/T.*(?:Z|[+-]\d\d:\d\d)$/.test(s) || !Number.isFinite(Date.parse(s))) throw Error("Invalid MET timestamp."); return s; }
function measure(v: unknown, min: number, max: number): number | null { if (v === undefined || v === null) return null; if (typeof v !== "number" || !Number.isFinite(v) || v < min || v > max) throw Error("Invalid MET measure."); return v; }
export function weatherCoordinates(value: unknown): Coordinates {
  if (!Array.isArray(value) || value.length !== 2 || !value.every((v) => typeof v === "number") || !validCoordinates(value as Coordinates) || value[0] < -10 || value[0] > 33 || value[1] < 57 || value[1] > 82) throw Error("Choose a Norwegian location.");
  // Decimal text avoids floating-point multiplication shifting an already-normalized key.
  // Within these validated bounds, exponential notation only occurs below 0.001 degrees.
  return value.map((v) => { const decimal = String(v); if (decimal.includes("e")) return 0; const [whole, fraction = ""] = decimal.split("."); return Number(`${whole}.${fraction.slice(0, 3)}`); }) as Coordinates;
}
export function parseForecast(payload: unknown, coordinates: Coordinates): Forecast {
  const root = object(payload), properties = object(root.properties), meta = object(properties.meta), units = object(meta.units), geometry = object(root.geometry);
  if (root.type !== "Feature" || geometry.type !== "Point" || !Array.isArray(geometry.coordinates) || geometry.coordinates.length < 2 || !validCoordinates(geometry.coordinates.slice(0, 2) as Coordinates) || Math.abs(Number(geometry.coordinates[0]) - coordinates[0]) > .05 || Math.abs(Number(geometry.coordinates[1]) - coordinates[1]) > .05 || !Array.isArray(properties.timeseries) || properties.timeseries.length > 256) throw Error("Invalid MET forecast.");
  const expectedUnits: Record<string, string> = { air_temperature: "celsius", precipitation_amount: "mm", precipitation_rate: "mm/h", wind_speed: "m/s", wind_from_direction: "degrees", wind_speed_of_gust: "m/s" };
  for (const [key, unit] of Object.entries(expectedUnits)) if (units[key] !== undefined && units[key] !== unit) throw Error("Unsupported MET units.");
  const points = properties.timeseries.map((v) => {
    const row = object(v), data = object(row.data), details = object(object(data.instant).details);
    for (const key of Object.keys(expectedUnits)) if (details[key] !== undefined && units[key] !== expectedUnits[key]) throw Error("Missing MET unit.");
    const periods: WeatherPeriod[] = [];
    for (const hours of [1, 6, 12]) if (data[`next_${hours}_hours`] !== undefined) {
      const period = object(data[`next_${hours}_hours`]), symbol = object(period.summary).symbol_code;
      if (object(period.details).precipitation_amount !== undefined && units.precipitation_amount !== "mm") throw Error("Missing precipitation unit.");
      if (symbol !== undefined && (typeof symbol !== "string" || !/^[a-z]{2,50}(?:_(?:day|night|polartwilight))?$/.test(symbol))) throw Error("Invalid MET symbol.");
      periods.push({ hours, precipitation: measure(object(period.details).precipitation_amount, 0, 2000), symbol: typeof symbol === "string" ? symbol : null });
    }
    return { time: instant(row.time), temperature: measure(details.air_temperature, -100, 100), wind: measure(details.wind_speed, 0, 150), direction: measure(details.wind_from_direction, 0, 360), gust: measure(details.wind_speed_of_gust, 0, 200), precipitationRate: measure(details.precipitation_rate, 0, 2000), periods };
  });
  if (points.some((p, i) => i > 0 && Date.parse(p.time) <= Date.parse(points[i - 1].time))) throw Error("Unordered MET forecast.");
  const radar = meta.radar_coverage;
  if (radar !== undefined && !["ok", "temporarily unavailable", "no coverage"].includes(String(radar))) throw Error("Invalid radar coverage.");
  return { updatedAt: instant(meta.updated_at), points, ...(radar !== undefined ? { radarCoverage: String(radar) } : {}) };
}
export function parseWeatherAlerts(payload: unknown): WeatherAlert[] {
  const root = object(payload);
  if (root.type !== "FeatureCollection" || !Array.isArray(root.features) || root.features.length > 100) throw Error("Invalid MET alerts.");
  let vertices = 0;
  return root.features.flatMap((v) => {
    const row = object(v), p = object(row.properties), g = object(row.geometry), when = object(row.when);
    if (p.status !== "Actual" || !["Alert", "Update", "Cancel"].includes(String(p.type))) throw Error("Unverified warning status.");
    if (p.type === "Cancel") return [];
    const polygons = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" && Array.isArray(g.coordinates) ? g.coordinates : null;
    if (!polygons || !polygons.length) throw Error("Missing warning area.");
    for (const poly of polygons) {
      if (!Array.isArray(poly) || !poly.length) throw Error("Invalid warning area.");
      for (const ring of poly) { if (!Array.isArray(ring) || ring.length < 4 || ring.some((point) => !Array.isArray(point) || !validCoordinates(point as Coordinates)) || JSON.stringify(ring[0]) !== JSON.stringify(ring.at(-1))) throw Error("Invalid warning polygon."); vertices += ring.length; if (vertices > 50000) throw Error("Warning geometry budget exceeded."); }
    }
    if (!Array.isArray(when.interval) || when.interval.length !== 2 || !["Extreme", "Severe", "Moderate", "Minor", "Unknown"].includes(String(p.severity))) throw Error("Missing warning context.");
    const from = instant(when.interval[0]), until = instant(when.interval[1]), id = text(p.id, 160);
    if (Date.parse(from) >= Date.parse(until) || !/^[\w.-]+$/.test(id)) throw Error("Invalid warning validity.");
    let sourceUrl = `https://api.met.no/weatherapi/metalerts/2.0/current?cap=${encodeURIComponent(id)}`;
    if (typeof p.web === "string") { try { const url = new URL(p.web); if (url.protocol === "https:" && ["met.no", "www.met.no", "yr.no", "www.yr.no"].includes(url.hostname) && !url.username && !url.password && url.port === "") sourceUrl = url.href; } catch { /* Keep the fixed official CAP link. */ } }
    return [{ id, title: text(p.title, 600), description: text(p.description), instruction: p.instruction ? text(p.instruction) : null, area: text(p.area, 2000), severity: String(p.severity), color: ["Yellow", "Orange", "Red", "Green"].includes(String(p.riskMatrixColor)) ? String(p.riskMatrixColor) : null, from, until, sourceUrl, geometry: { type: g.type as "Polygon" | "MultiPolygon", coordinates: g.coordinates as Coordinates[][] | Coordinates[][][] } }];
  });
}

/** Boundary-inclusive polygon test; holes retain their exclusion. No safety inference. */
export function warningApplies(alert: WeatherAlert, point: Coordinates) {
  const ringContains = (ring: Coordinates[]) => {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[j], b = ring[i], cross = (point[0] - a[0]) * (b[1] - a[1]) - (point[1] - a[1]) * (b[0] - a[0]);
      if (Math.abs(cross) < 1e-10 && point[0] >= Math.min(a[0], b[0]) && point[0] <= Math.max(a[0], b[0]) && point[1] >= Math.min(a[1], b[1]) && point[1] <= Math.max(a[1], b[1])) return true;
      if ((a[1] > point[1]) !== (b[1] > point[1]) && point[0] < (b[0] - a[0]) * (point[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  };
  const polygons = alert.geometry.type === "Polygon" ? [alert.geometry.coordinates as Coordinates[][]] : alert.geometry.coordinates as Coordinates[][][];
  return polygons.some((rings) => ringContains(rings[0]) && !rings.slice(1).some(ringContains));
}
export const initialWeatherMovementKm = 5;
/** Phase 4D compatibility only: this pure gate never fetches or records GPS positions. */
export function automaticWeatherEligible(options: { enabled: boolean; visible: boolean; previous: Coordinates | null; current: Coordinates; expiresAt: number; now: number; movementKm?: number }) {
  const { enabled, visible, previous, current, expiresAt, now, movementKm = initialWeatherMovementKm } = options;
  return enabled && visible && !!previous && validCoordinates(previous) && validCoordinates(current) && Number.isFinite(now) && Number.isFinite(expiresAt) && now >= expiresAt && Number.isFinite(movementKm) && movementKm >= 1 && movementKm <= 100 && distanceKm(previous, current) >= movementKm;
}

const parts = (time: string | number) => new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Oslo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(new Date(time));
export function osloDate(time: string | number) { const p = Object.fromEntries(parts(time).map((v) => [v.type, v.value])); return `${p.year}-${p.month}-${p.day}`; }
export function validWeatherDate(value: string) { return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value; }
export function osloDayWindow(date: string): [number, number] {
  if (!validWeatherDate(date)) throw Error("Choose a valid date.");
  const midnight = (day: string) => { const base = Date.parse(day + "T00:00:00Z"); let t = base; for (let i = 0; i < 2; i++) { const p = Object.fromEntries(parts(t).map((v) => [v.type, Number(v.value)])); t = base - (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - t); } return t; };
  const next = new Date(Date.parse(date + "T00:00:00Z") + 86400000).toISOString().slice(0, 10);
  return [midnight(date), midnight(next)];
}
export function forecastForDate(forecast: Forecast, date: string, now = Date.now()) {
  const [start, end] = osloDayWindow(date), points = forecast.points.filter((p) => Date.parse(p.time) >= Math.max(start, now - 3600000) && Date.parse(p.time) < end);
  const temperatures = points.flatMap((p) => p.temperature === null ? [] : [p.temperature]);
  return { points, min: temperatures.length ? Math.min(...temperatures) : null, max: temperatures.length ? Math.max(...temperatures) : null, start, end };
}
/** Future ETA consumer supplies a real timestamp; never derive arrival time from schematic lines. */
export function forecastAtTime(forecast: Forecast, arrivalAt: string) { const t = Date.parse(instant(arrivalAt)); return forecast.points.find((p) => Date.parse(p.time) >= t && Date.parse(p.time) - t <= 3600000) ?? null; }
export function weatherTime(time: string) { return new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Oslo", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZoneName: "short" }).format(new Date(time)); }
