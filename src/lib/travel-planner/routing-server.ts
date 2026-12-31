import { PreviewBudget, PreviewCache } from "./policy";
import { parseVegvesen, parseHeigit, validateRoadRoutes, validateRouteStops, type RoutingProviderId, type RouteReply, type RoutingCapability } from "./road-route";
import type { Coordinates } from "./types";

export type RoutingConfig = { provider: RoutingProviderId; approved: boolean; username?: string; password?: string; apiKey?: string; heigitPrivacyApproved?: boolean };
const noStore = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };
const json = (body: unknown, status = 200, extra: Record<string, string> = {}) => Response.json(body, { status, headers: { ...noStore, ...extra } });
const loopback = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/;
export const routingEndpoints = {
  vegvesen: "https://www.vegvesen.no/ws/no/vegvesen/ruteplan/routingservice_v3_0/routingService/api/Route/best",
  heigit: "https://api.heigit.org/openrouteservice/v2/directions/driving-car/geojson",
};
export function routingCapability(config: RoutingConfig): RoutingCapability {
  const credentials = config.provider === "vegvesen" ? !!config.username && !!config.password : !!config.apiKey && config.heigitPrivacyApproved === true;
  const enabled = config.approved && credentials;
  return { enabled, provider: config.provider, message: enabled ? "Ready for local driving-route requests. Coordinates will be sent to the selected provider." : "Road routing is not available yet. Provider access and terms approval are required. No driving route, distance or travel time has been calculated." };
}
async function readJson(response: Response | Request, maximum: number, signal: AbortSignal) {
  const reader = response.body?.getReader(); if (!reader) throw new Error("Empty request.");
  const chunks: Uint8Array[] = []; let size = 0;
  const aborted = () => { void reader.cancel().catch(() => {}); };
  signal.addEventListener("abort", aborted, { once: true });
  try {
    while (true) { signal.throwIfAborted(); const part = await reader.read(); signal.throwIfAborted(); if (part.done) break; size += part.value.byteLength; if (size > maximum) throw new Error("Size limit."); chunks.push(part.value); }
    const bytes = new Uint8Array(size); let offset = 0; for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    return JSON.parse(new TextDecoder().decode(bytes));
  } finally { signal.removeEventListener("abort", aborted); void reader.cancel().catch(() => {}); }
}
/** Only authenticated provider calls use credentials; all public exposure stays closed. */
export function createRoutingService(config: RoutingConfig, fetcher: typeof fetch = fetch, now = Date.now) {
  const cache = new PreviewCache<RouteReply>(24, 300_000);
  const minute = new PreviewBudget(6, 60_000), day = new PreviewBudget(100, 86_400_000);
  const admissions = new PreviewBudget(60, 60_000);
  const pending = new Map<string, Promise<RouteReply>>(); let cooldown = 0;
  const capability = routingCapability(config);
  return async (request: Request, previewEnabled: boolean): Promise<Response> => {
    if (!previewEnabled) return json({ status: "unavailable", message: "Not found." }, 404);
    const url = new URL(request.url), host = request.headers.get("host") ?? url.host, origin = request.headers.get("origin");
    // Next's local request URL may normalize 127.0.0.1 to localhost. Both must
    // remain loopback; the browser's Origin must match its actual Host header.
    if (!loopback.test(host) || !loopback.test(url.host) || request.headers.get("sec-fetch-site") === "cross-site") return json({ status: "error", message: "Not allowed." }, 403);
    if (origin) { try { if (new URL(origin).host !== host || new URL(origin).protocol !== url.protocol) return json({ status: "error", message: "Not allowed." }, 403); } catch { return json({ status: "error", message: "Not allowed." }, 403); } }
    if (url.search) return json({ status: "error", message: "Query strings are not accepted." }, 400);
    if (!admissions.take(now())) return json({ status: "rate-limited", message: "Local request limit reached. Wait a minute." }, 429, { "Retry-After": "60" });
    if (request.method === "GET") return json(capability);
    if (request.method !== "POST") return json({ status: "error", message: "Use POST." }, 405);
    if (!capability.enabled) return json({ status: "unavailable", message: capability.message }, 503);
    let coordinates: Coordinates[], session: string;
    try {
      if (!request.headers.get("content-type")?.startsWith("application/json")) throw new Error("JSON required.");
      const body = await readJson(request, 4096, AbortSignal.any([request.signal, AbortSignal.timeout(2000)]));
      if (!body || Array.isArray(body) || Object.keys(body).some((k) => !["coordinates", "session"].includes(k)) || typeof body.session !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.session)) throw new Error("Invalid workspace.");
      coordinates = validateRouteStops(body.coordinates); session = body.session;
    } catch { return json({ status: "error", message: "Choose two to eight different adjacent stops in the supported Norway area." }, 400); }
    // This random namespace isolates private caches. It is not authentication.
    const key = JSON.stringify([session, config.provider, coordinates]), hit = cache.get(key, now());
    if (hit) return json(hit);
    if (now() < cooldown) return json({ status: "rate-limited", message: "Routing is temporarily limited. Please wait before trying again." }, 429, { "Retry-After": String(Math.ceil((cooldown - now()) / 1000)) });
    let work = pending.get(key);
    if (!work) {
      if (pending.size || !minute.take(now()) || !day.take(now())) return json({ status: "rate-limited", message: "Local routing budget reached. Please wait; daily requests may be exhausted." }, 429, { "Retry-After": "60" });
      work = (async (): Promise<RouteReply> => {
        try {
          const endpoint = new URL(routingEndpoints[config.provider]), headers: Record<string, string> = { Accept: "application/json", "User-Agent": "TripsNorway-LocalRouting/1.0 (+https://tripsnorway.com)" };
          let body: string | undefined;
          if (config.provider === "vegvesen") {
            endpoint.search = new URLSearchParams({ Stops: coordinates.map((p) => p.join(",")).join(";"), InputSRS: "EPSG_4326", OutputSRS: "EPSG_4326", Lang: "English", ReturnFields: "Geometry", IncludeObstructedRoutes: "false" }).toString();
            headers.Authorization = `Basic ${Buffer.from(`${config.username}:${config.password}`).toString("base64")}`;
          } else {
            headers.Authorization = config.apiKey!; headers["Content-Type"] = "application/json";
            // No waypoint optimization, alternatives over the hosted 100 km limit, or retries.
            body = JSON.stringify({ coordinates, instructions: false, elevation: false, extra_info: ["waytype"], units: "m" });
          }
          const deadline = AbortSignal.timeout(10_000);
          const response = await fetcher(endpoint, { method: body ? "POST" : "GET", body, headers, cache: "no-store", redirect: "error", signal: deadline });
          if (!response.ok) {
            if (response.status === 429) { const wait = Number(response.headers.get("retry-after")); cooldown = now() + Math.max(60, Math.min(Number.isFinite(wait) ? wait : 60, 3600)) * 1000; return { status: "rate-limited", message: "The routing provider is limiting requests. Wait before trying again." }; }
            if (response.status === 404 || response.status === 400) { cooldown = now() + 5000; return { status: "no-route", message: "No usable driving route was returned. Check the stops and their road access." }; }
            throw new Error("Provider request failed.");
          }
          const payload = await readJson(response, 2_000_000, deadline), retrievedAt = new Date(now()).toISOString();
          const parsed = config.provider === "vegvesen" ? parseVegvesen(payload, retrievedAt) : parseHeigit(payload, retrievedAt);
          if (!parsed.length) return { status: "no-route", message: "No unobstructed driving route was returned. Check the stops and current conditions." };
          const reply: RouteReply = { status: "ready", routes: validateRoadRoutes(parsed) };
          cache.set(key, reply, now()); return reply;
        } catch { cooldown = now() + 15_000; return { status: "error", message: "The routing provider could not return a usable route. Your stops are kept. Try again later." }; }
      })();
      pending.set(key, work); void work.finally(() => pending.delete(key)).catch(() => {});
    }
    const reply = await work;
    return json(reply, reply.status === "ready" ? 200 : reply.status === "rate-limited" ? 429 : reply.status === "no-route" ? 422 : 503, reply.status === "rate-limited" ? { "Retry-After": "60" } : {});
  };
}
