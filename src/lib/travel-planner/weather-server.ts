import { PreviewBudget } from "./policy";
import { parseForecast, parseWeatherAlerts, warningApplies, weatherCoordinates, type WeatherData, type WeatherProduct, type WeatherReply } from "./weather";
import type { Coordinates } from "./types";

const paths: Record<WeatherProduct, string> = { forecast: "/weatherapi/locationforecast/2.0/compact", alerts: "/weatherapi/metalerts/2.0/current.json", nowcast: "/weatherapi/nowcast/2.0/complete" };
const minimum: Record<WeatherProduct, number> = { forecast: 1800000, alerts: 600000, nowcast: 300000 };
const userAgent = "TripsNorway-LocalPlanner/3C.1 (+https://tripsnorway.com/contact; https://github.com/olaitech/norway)";
// Required application-wide production ceiling. Local memory is NOT distributed enforcement.
export const metWeatherLimits = { upstreamPerSecond: 5, clientPerMinute: 12, maxPending: 1, entries: 64 } as const;
type Entry = { data: WeatherData | null; retrieved: number; checked: number; expires: number; next: number; modified: string | null; etag: string | null; deprecated: boolean; message?: string };
export class WeatherError extends Error { constructor(message: string, public status = 503, public retryAfter = 60) { super(message); } }

async function boundedJson(body: ReadableStream<Uint8Array> | null, max: number, signal: AbortSignal) {
  if (!body) throw Error("Empty body.");
  const reader = body.getReader(), chunks: Uint8Array[] = []; let length = 0;
  const cancel = () => { void reader.cancel().catch(() => {}); };
  signal.addEventListener("abort", cancel, { once: true });
  try {
    signal.throwIfAborted();
    for (;;) { const { done, value } = await reader.read(); signal.throwIfAborted(); if (done) break; length += value.byteLength; if (length > max) { await reader.cancel(); throw Error("Body limit."); } chunks.push(value); }
    const bytes = new Uint8Array(length); let offset = 0; for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    return JSON.parse(new TextDecoder().decode(bytes));
  } finally { signal.removeEventListener("abort", cancel); }
}

/** One local process: no account-wide production quota claim or persistent location history. */
export function createMetWeatherClient(fetcher: typeof fetch = fetch, now: () => number = Date.now) {
  const cache = new Map<string, Entry>(), pending = new Map<string, Promise<WeatherReply>>();
  const minute = new PreviewBudget(20, 60000), daily = new PreviewBudget(500, 86400000);
  const second = new PreviewBudget(metWeatherLimits.upstreamPerSecond, 1000);
  let lastStart = -Infinity, blockedUntil = 0, consecutiveFailures = 0;
  const stats = { upstreamRequests: 0, cacheHits: 0, cacheMisses: 0, deduplicated: 0, notModified: 0, rateLimited: 0, http429: 0, failures: 0 };
  const reply = (entry: Entry, product: WeatherProduct, coordinates: Coordinates, state: WeatherReply["cache"]): WeatherReply => {
    if (!entry.data) throw new WeatherError("Weather is temporarily unavailable. Please try later.", 503, Math.max(1, Math.ceil((entry.next - now()) / 1000)));
    const oldModel = entry.data.forecast && (Date.parse(entry.data.forecast.updatedAt) < now() - 21600000 || Date.parse(entry.data.forecast.updatedAt) > now() + 300000);
    const data = product === "alerts" ? { alerts: entry.data.alerts?.filter((a) => warningApplies(a, coordinates)) } : entry.data;
    return { ...data, provenance: "met-norway", product, coordinates, retrievedAt: new Date(entry.retrieved).toISOString(), checkedAt: new Date(entry.checked).toISOString(), expiresAt: new Date(entry.expires).toISOString(), nextRequestAt: new Date(entry.next).toISOString(), stale: now() >= entry.expires || !!oldModel, deprecated: entry.deprecated, cache: state, ...(entry.message ? { message: entry.message } : {}) };
  };
  async function query(product: WeatherProduct, value: unknown): Promise<WeatherReply> {
    if (process.env.NODE_ENV === "production") throw new WeatherError("Production weather awaits verified distributed traffic and cache enforcement.");
    if (!Object.hasOwn(paths, product)) throw new WeatherError("Unknown weather product.", 400);
    const coordinates = weatherCoordinates(value), key = product === "alerts" ? "alerts:shared" : `${product}:${coordinates.join(",")}`, time = now(), previous = cache.get(key);
    // Conservative Nordic core; outside it retain the longer global-model interval.
    const interval = product === "forecast" && !(coordinates[0] >= 4 && coordinates[0] <= 25 && coordinates[1] >= 58 && coordinates[1] <= 70) ? 10800000 : minimum[product];
    const inFlight = pending.get(key); if (inFlight) { stats.deduplicated++; return inFlight.then(() => reply(cache.get(key)!, product, coordinates, "hit")); }
    if (previous && time < previous.next) { stats.cacheHits++; return reply(previous, product, coordinates, "hit"); }
    stats.cacheMisses++;
    if (time < blockedUntil || pending.size >= metWeatherLimits.maxPending || time - lastStart < 1000 || !minute.take(time) || !daily.take(time)) { stats.rateLimited++; throw new WeatherError("Weather request limit reached. Please wait.", 429, Math.max(1, Math.ceil((blockedUntil - time) / 1000), 2)); }
    if (!previous && cache.size >= metWeatherLimits.entries) { for (const [id, entry] of cache) if (entry.next <= time) { cache.delete(id); break; } if (cache.size >= metWeatherLimits.entries) { stats.rateLimited++; throw new WeatherError("Weather cache is busy. Please try later.", 429, 60); } }
    lastStart = time;
    const work = (async () => {
      const entry: Entry = previous ? { ...previous } : { data: null, retrieved: time, checked: time, expires: time, next: time, modified: null, etag: null, deprecated: false };
      entry.next = time + interval; cache.set(key, entry);
      try {
        const url = new URL(paths[product], "https://api.met.no");
        url.search = new URLSearchParams(product === "alerts" ? { lang: "en" } : { lat: String(coordinates[1]), lon: String(coordinates[0]) }).toString();
        const headers: Record<string, string> = { "User-Agent": userAgent, Accept: "application/json", "Accept-Encoding": "gzip, deflate" };
        if (entry.modified) headers["If-Modified-Since"] = entry.modified;
        if (entry.etag) headers["If-None-Match"] = entry.etag;
        const signal = AbortSignal.timeout(7000); let destination = url;
        let response: Response | undefined;
        for (let redirects = 0; redirects <= 2; redirects++) {
          if (!second.take(now())) { stats.rateLimited++; throw Error("Upstream safety ceiling reached."); }
          stats.upstreamRequests++;
          response = await fetcher(destination, { headers, cache: "no-store", redirect: "manual", signal });
          if (![301, 302, 303, 307, 308].includes(response.status)) break;
          const next = new URL(response.headers.get("location") ?? "", destination);
          await response.body?.cancel();
          if (redirects === 2 || next.origin !== "https://api.met.no" || !Object.values(paths).includes(next.pathname) || next.pathname !== url.pathname || next.username || next.password) throw Error("Unapproved redirect.");
          destination = next;
        }
        if (!response) throw Error("No response.");
        const completed = now(), expires = Date.parse(response.headers.get("expires") ?? ""), modified = response.headers.get("last-modified"), etag = response.headers.get("etag");
        const control = response.headers.get("cache-control") ?? "", age = Number(response.headers.get("age") ?? 0);
        if (/(?:^|,)\s*no-store(?:\s|,|$)/i.test(control)) { entry.data = null; await response.body?.cancel(); throw Error("Provider disallows storage."); }
        const maxAge = /(?:^|,)\s*max-age\s*=\s*"?(\d+)"?/i.exec(control);
        const headerExpiry = maxAge ? completed + Math.max(0, Number(maxAge[1]) - (Number.isFinite(age) && age >= 0 ? age : 0)) * 1000 : NaN;
        if (Number.isFinite(expires)) { entry.expires = expires; entry.next = Math.max(entry.next, expires); }
        else entry.expires = completed + interval;
        if (Number.isFinite(headerExpiry)) { entry.expires = headerExpiry; entry.next = Math.max(entry.next, headerExpiry); }
        if (/(?:^|,)\s*no-cache(?:\s|,|$)/i.test(control)) entry.expires = completed;
        if (response.status === 304) {
          if (!entry.data) throw Error("Unexpected conditional response.");
          stats.notModified++; entry.checked = completed; entry.message = undefined;
        } else {
          if (![200, 203].includes(response.status)) {
            if (response.status === 429) stats.http429++;
            if ([403, 429, 503].includes(response.status)) { const raw = response.headers.get("retry-after"), seconds = Number(raw), date = Date.parse(raw ?? ""); blockedUntil = Math.max(blockedUntil, completed + 60000, Number.isFinite(seconds) && seconds > 0 ? completed + seconds * 1000 : Number.isFinite(date) ? date : 0); }
            await response.body?.cancel(); throw Error("MET unavailable.");
          }
          if (!response.headers.get("content-type")?.includes("json")) throw Error("Unexpected MET format.");
          const data = await boundedJson(response.body, product === "alerts" ? 2000000 : 512000, signal);
          entry.data = product === "alerts" ? { alerts: parseWeatherAlerts(data) } : { forecast: parseForecast(data, coordinates) };
          if (product === "nowcast" && entry.data.forecast?.radarCoverage !== "ok") entry.data.forecast!.points = entry.data.forecast!.points.map((p) => ({ ...p, precipitationRate: null, periods: p.periods.map((period) => ({ ...period, precipitation: null })) }));
          entry.retrieved = now(); entry.checked = entry.retrieved; entry.deprecated = response.status === 203; entry.message = undefined;
        }
        if (modified && modified.length < 80 && Number.isFinite(Date.parse(modified)) && Date.parse(modified) <= completed) entry.modified = modified;
        if (etag && etag.length < 160 && !/[\r\n]/.test(etag)) entry.etag = etag;
        consecutiveFailures = 0; blockedUntil = 0;
        return reply(entry, product, coordinates, response.status === 304 ? "revalidated" : "miss");
      } catch {
        stats.failures++; consecutiveFailures++; blockedUntil = Math.max(blockedUntil, now() + Math.min(900000, 15000 * 2 ** Math.min(6, consecutiveFailures - 1))); entry.expires = Math.min(entry.expires, now()); entry.message = "MET Norway could not be refreshed. Cached forecast may be outdated; warnings may have changed.";
        return reply(entry, product, coordinates, "hit");
      }
    })();
    pending.set(key, work); void work.finally(() => pending.delete(key)).catch(() => {}); return work;
  }
  return { query, recordRateLimit: () => { stats.rateLimited++; }, stats: () => ({ ...stats, entries: cache.size, pending: pending.size, consecutiveFailures, circuitOpenUntil: blockedUntil }) };
}

export function createWeatherService(client = createMetWeatherClient(), termsAccepted = false) {
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" }, admission = new PreviewBudget(60, 60000);
  const clients = new Map<string, { budget: PreviewBudget; touched: number }>();
  const json = (body: unknown, status = 200, extra: Record<string, string> = {}) => Response.json(body, { status, headers: { ...headers, ...extra } });
  return async (request: Request, enabled: boolean) => {
    if (!enabled) return json({ message: "Not found." }, 404);
    const url = new URL(request.url), host = request.headers.get("host") ?? url.host, origin = request.headers.get("origin"), loopback = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/;
    if (!loopback.test(host) || !loopback.test(url.host) || request.headers.get("sec-fetch-site") === "cross-site") return json({ message: "Not allowed." }, 403);
    if (origin) { try { if (new URL(origin).host !== host || new URL(origin).protocol !== url.protocol) return json({ message: "Not allowed." }, 403); } catch { return json({ message: "Not allowed." }, 403); } }
    if (request.method === "GET" && !url.search) return json({ enabled: termsAccepted, message: termsAccepted ? "MET Norway local preview. Forecasts, not observations." : "Weather awaits owner acceptance of MET Norway terms and the local server flag." });
    if (!termsAccepted) return json({ message: "Weather awaits owner acceptance of MET Norway terms and the local server flag." }, 503);
    if (request.method !== "POST") return json({ message: "Use POST." }, 405);
    if (url.search || !request.headers.get("content-type")?.startsWith("application/json")) return json({ message: "Invalid weather request." }, 400);
    const identity = request.headers.get("x-weather-client") ?? "local-unidentified";
    if (identity !== "local-unidentified" && !/^[0-9a-f-]{36}$/i.test(identity)) return json({ message: "Invalid local weather client." }, 400);
    const time = Date.now(); for (const [id, entry] of clients) if (time - entry.touched > 900000) clients.delete(id);
    if (!clients.has(identity) && clients.size >= 128) { client.recordRateLimit(); return json({ message: "Local weather client limit reached." }, 429, { "Retry-After": "60" }); }
    const entry = clients.get(identity) ?? { budget: new PreviewBudget(metWeatherLimits.clientPerMinute, 60000), touched: time }; entry.touched = time; clients.set(identity, entry);
    if (!admission.take(time) || !entry.budget.take(time)) { client.recordRateLimit(); return json({ message: "Local weather request limit reached." }, 429, { "Retry-After": "60" }); }
    let coordinates: Coordinates, product: WeatherProduct;
    try { const raw = await boundedJson(request.body, 256, AbortSignal.timeout(3000)); if (!raw || typeof raw !== "object" || Array.isArray(raw) || Object.keys(raw).some((k) => k !== "coordinates" && k !== "product")) throw Error(); const body = raw as Record<string, unknown>; coordinates = weatherCoordinates(body.coordinates); if (typeof body.product !== "string" || !Object.hasOwn(paths, body.product)) throw Error(); product = body.product as WeatherProduct; }
    catch { return json({ message: "Choose valid coordinates and a weather product." }, 400); }
    try { return json(await client.query(product, coordinates), 200, { "X-Weather-Upstream-Requests": String(client.stats().upstreamRequests) }); }
    catch (error) { return json({ message: error instanceof WeatherError ? error.message : "Weather is temporarily unavailable." }, error instanceof WeatherError ? error.status : 503, { "Retry-After": String(error instanceof WeatherError ? error.retryAfter : 60), "X-Weather-Upstream-Requests": String(client.stats().upstreamRequests) }); }
  };
}
