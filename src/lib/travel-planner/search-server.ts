import { parseSsr, searchText } from "./geographic";
import { PreviewBudget, PreviewCache } from "./policy";
import type { PlannerFeature } from "./types";

type SearchReply = { features: PlannerFeature[]; message: string };
const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };
function json(body: unknown, status = 200, extra: Record<string, string> = {}) { return Response.json(body, { status, headers: { ...headers, ...extra } }); }
const loopback = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/;

/** Local-only admission control, not a distributed production quota claim. */
export function createPlaceSearch(fetcher: typeof fetch = fetch, now: () => number = Date.now) {
  const cache = new PreviewCache<SearchReply>(128, 600_000);
  const minute = new PreviewBudget(20, 60_000), day = new PreviewBudget(500, 86_400_000);
  const pending = new Map<string, Promise<SearchReply>>();
  let blockedUntil = 0;
  return async function handle(request: Request, enabled: boolean): Promise<Response> {
    if (!enabled) return json({ message: "Not found." }, 404);
    const url = new URL(request.url), host = request.headers.get("host") ?? url.host;
    const origin = request.headers.get("origin");
    if (!loopback.test(host) || !loopback.test(url.host) || request.headers.get("sec-fetch-site") === "cross-site") return json({ message: "Not allowed." }, 403);
    if (origin) {
      try { if (new URL(origin).host !== host || new URL(origin).protocol !== url.protocol) return json({ message: "Not allowed." }, 403); }
      catch { return json({ message: "Not allowed." }, 403); }
    }
    if (request.method !== "POST") return json({ message: "Use POST." }, 405);
    if (url.search || !request.headers.get("content-type")?.startsWith("application/json")) return json({ message: "Invalid search request." }, 400);
    let q: string;
    try {
      const reader = request.body?.getReader();
      if (!reader) return json({ message: "Invalid search request." }, 400);
      const chunks: Uint8Array[] = []; let length = 0;
      while (true) { const part = await reader.read(); if (part.done) break; length += part.value.byteLength; if (length > 1024) { await reader.cancel(); return json({ message: "Search request too large." }, 413); } chunks.push(part.value); }
      const all = new Uint8Array(length); let offset = 0; for (const part of chunks) { all.set(part, offset); offset += part.length; }
      const body = JSON.parse(new TextDecoder().decode(all));
      if (!body || Array.isArray(body) || Object.keys(body).some((key) => key !== "q")) return json({ message: "Invalid search request." }, 400);
      q = searchText(body.q);
    } catch { return json({ message: "Enter a place name (up to 80 characters)." }, 400); }
    const key = q.toLocaleLowerCase("nb-NO"), time = now();
    const hit = cache.get(key, time);
    if (hit) return json(hit);
    if (time < blockedUntil) return json({ message: "Official search is temporarily limited. Please wait." }, 429, { "Retry-After": String(Math.ceil((blockedUntil - time) / 1000)) });
    let work = pending.get(key);
    if (!work) {
      if (pending.size || !minute.take(time) || !day.take(time)) return json({ message: "Local search limit reached. Please wait before trying again." }, 429, { "Retry-After": "60" });
      work = (async () => {
        const upstream = new URL("https://ws.geonorge.no/stedsnavn/v1/sted");
        upstream.search = new URLSearchParams({ sok: q.length < 3 ? q : `${q}*`, treffPerSide: "8", side: "1", utkoordsys: "4326", fuzzy: "false" }).toString();
        // No private credentials, user coordinates, arbitrary URLs, redirects or retries.
        const response = await fetcher(upstream, { redirect: "error", cache: "no-store", signal: AbortSignal.timeout(5000), headers: { Accept: "application/json", "User-Agent": "TripsNorway-LocalDiscovery/1.0 (+https://tripsnorway.com)" } });
        if (!response.ok) {
          const seconds = Number(response.headers.get("retry-after"));
          blockedUntil = now() + (response.status === 429 ? Math.max(60, Math.min(Number.isFinite(seconds) ? seconds : 60, 3600)) : 15) * 1000;
          throw new Error("Upstream unavailable.");
        }
        const reader = response.body?.getReader(); if (!reader) throw new Error("Empty upstream response.");
        const parts: Uint8Array[] = []; let length = 0;
        while (true) { const part = await reader.read(); if (part.done) break; length += part.value.byteLength; if (length > 200_000) { await reader.cancel(); throw new Error("Upstream response too large."); } parts.push(part.value); }
        const bytes = new Uint8Array(length); let offset = 0; for (const part of parts) { bytes.set(part, offset); offset += part.length; }
        const features = parseSsr(JSON.parse(new TextDecoder().decode(bytes)), new Date(now()).toISOString()).slice(0, 8);
        const reply = { features, message: "Official place names from SSR © Kartverket. Reference points are not road entrances." };
        cache.set(key, reply, now()); return reply;
      })();
      pending.set(key, work);
      void work.finally(() => pending.delete(key)).catch(() => {});
    }
    try { return json(await work); }
    catch { return json({ message: "Official place search is unavailable. Try again later or select a downloaded place." }, 503); }
  };
}
