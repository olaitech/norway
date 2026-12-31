import { PreviewBudget, PreviewCache } from "./policy";
import { searchText } from "./geographic";
import { readSnapshot } from "./snapshot";
import type { PlannerFeature } from "./types";

const cache = new PreviewCache<PlannerFeature[]>(48, 600_000), budget = new PreviewBudget(12, 60_000);
export async function searchOfficialPlaces(value: string, signal: AbortSignal): Promise<PlannerFeature[]> {
  const q = searchText(value), key = q.toLocaleLowerCase("nb-NO"), now = performance.now();
  signal.throwIfAborted();
  const hit = cache.get(key, now); if (hit) return hit;
  if (!budget.take(now)) throw new Error("Search limit reached. Wait a minute before trying again.");
  const response = await fetch("/api/travel-planner/places", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q }), signal: AbortSignal.any([signal, AbortSignal.timeout(7000)]), cache: "no-store" });
  if (!response.ok) throw new Error(response.status === 429 ? "Search is temporarily limited. Please wait before trying again." : "Official search is unavailable. Downloaded matches are still available.");
  const raw = await response.json();
  const features = readSnapshot({ schemaVersion: 1, provider: "kartverket-ssr", licence: "CC BY 4.0", licenceUrl: "https://creativecommons.org/licenses/by/4.0/", retrievedAt: new Date().toISOString(), features: raw.features });
  signal.throwIfAborted(); cache.set(key, features, performance.now()); return features;
}
