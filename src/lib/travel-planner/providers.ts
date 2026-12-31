import { sampleFeatures } from "./fixtures";
import { PreviewBudget, PreviewCache, queryKey } from "./policy";
import { distanceKm, distanceToPathKm } from "./geometry";
import type { PlannerProvider, ProviderQuery, ProviderResult } from "./types";

export const providerRegistry = [
  { id: "vegvesen-routing", name: "Vegvesen routing", status: "Application submitted · access unverified" },
  { id: "nobil-static", name: "NOBIL static charging", status: "Application submitted · access unverified" },
  { id: "datex", name: "DATEX traffic", status: "Application submitted · access unverified" },
  { id: "nobil-realtime", name: "Enova NOBIL Real-time", status: "Pending · no availability feed" },
  { id: "entur", name: "Entur departures", status: "Existing ferry guide retained · planner connection pending" },
  { id: "met", name: "MET Norway", status: "Candidate · human terms acceptance and cache validation needed" },
  { id: "nve", name: "NVE / Varsom", status: "Candidate · product terms and coverage unverified" },
  { id: "naturbase", name: "Naturbase", status: "Candidate · per-dataset rights and coverage needed" },
  { id: "kystinfo", name: "Kystinfo", status: "Candidate · per-layer rights and access needed" },
] as const;

function unavailableProvider(definition: (typeof providerRegistry)[number]): PlannerProvider {
  return {
    ...definition,
    // Deliberately fail closed. No credentials or network implementation in this preview.
    async query(_query, signal) {
      signal.throwIfAborted();
      return { status: "unavailable", features: [], source: definition.name, message: definition.status };
    },
  };
}

export const pendingProviders = providerRegistry.map(unavailableProvider);
export type Scenario = "sample" | "outage" | "quota";

export function fixtureProvider(scenario: Scenario): PlannerProvider {
  return {
    id: `fixture-${scenario}`,
    name: "Trips Norway synthetic fixtures",
    status: "Test data only",
    async query(query, signal) {
      signal.throwIfAborted();
      if (scenario !== "sample") return {
        status: scenario === "quota" ? "rate-limited" : "error",
        features: [], source: "Synthetic failure scenario",
        message: scenario === "quota" ? "Simulated provider quota reached. No upstream request was sent." : "Simulated provider outage. No upstream request was sent.",
      };
      const { west, south, east, north } = query.bounds;
      return {
        status: "ready", source: "Original synthetic fixtures · 30 December 2026",
        message: "Sample locations only. Not real facilities, routes or live data.",
        features: sampleFeatures.filter((feature) => query.categories.includes(feature.category) &&
          feature.coordinates[0] >= west && feature.coordinates[0] <= east &&
          feature.coordinates[1] >= south && feature.coordinates[1] <= north &&
          (!query.area || distanceKm(feature.coordinates, query.area.center) <= query.area.radiusKm) &&
          (!query.corridor || distanceToPathKm(feature.coordinates, query.corridor.coordinates) <= query.corridor.radiusKm)).slice(0, 100),
      };
    },
  };
}

/** Bounded local preview client; production providers remain disabled. */
export class PreviewProviderClient {
  private cache = new PreviewCache<ProviderResult>();
  private budget = new PreviewBudget();
  async query(provider: PlannerProvider, query: ProviderQuery, signal: AbortSignal): Promise<ProviderResult> {
    signal.throwIfAborted();
    const key = `${provider.id}:${queryKey(query)}`;
    const now = performance.now();
    const cached = this.cache.get(key, now);
    if (cached) return cached;
    if (!this.budget.take(now)) return {
      status: "rate-limited", features: [], source: "Local preview budget",
      message: "Preview limit reached (12 uncached queries per minute). Wait before trying again.",
    };
    try {
      const result = await provider.query(query, signal);
      signal.throwIfAborted();
      if (result.status === "ready") this.cache.set(key, result, performance.now());
      return result;
    } catch (error) {
      if (signal.aborted) throw error;
      return { status: "error", features: [], source: provider.name, message: "Provider unavailable. Try again later." };
    }
  }
}
