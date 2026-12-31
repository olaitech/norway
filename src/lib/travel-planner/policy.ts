import type { Bounds, ProviderQuery } from "./types";
import { validCoordinates } from "./geometry";
import { categories as allowedCategories } from "./types";

export const pilotBounds: Bounds = { west: 11, south: 64.8, east: 15.5, north: 67.5 };

export function intersectPilot(bounds: Bounds): Bounds | null {
  if (!Object.values(bounds).every(Number.isFinite)) return null;
  const clipped = {
    west: Math.max(bounds.west, pilotBounds.west),
    south: Math.max(bounds.south, pilotBounds.south),
    east: Math.min(bounds.east, pilotBounds.east),
    north: Math.min(bounds.north, pilotBounds.north),
  };
  return clipped.west < clipped.east && clipped.south < clipped.north ? clipped : null;
}

export function validateQuery(query: ProviderQuery) {
  const { west, south, east, north } = query.bounds;
  if (![west, south, east, north, query.zoom].every(Number.isFinite) ||
      west < pilotBounds.west || east > pilotBounds.east ||
      south < pilotBounds.south || north > pilotBounds.north ||
      west >= east || south >= north || query.zoom < 0 || query.zoom > 20 ||
      query.categories.length > allowedCategories.length || new Set(query.categories).size !== query.categories.length || query.categories.some((value) => !allowedCategories.includes(value))) {
    throw new Error("Unsupported pilot query.");
  }
  for (const radius of [query.area?.radiusKm, query.corridor?.radiusKm]) if (radius !== undefined && (!Number.isFinite(radius) || radius < 1 || radius > 25)) throw new Error("Unsupported discovery radius.");
  if (query.area && !validCoordinates(query.area.center)) throw new Error("Invalid discovery centre.");
  if (query.corridor && (query.corridor.status !== "schematic" || query.corridor.coordinates.length < 2 || query.corridor.coordinates.length > 8 || query.corridor.coordinates.some((point) => !validCoordinates(point) || point[0] < pilotBounds.west || point[0] > pilotBounds.east || point[1] < pilotBounds.south || point[1] > pilotBounds.north))) throw new Error("Unsupported corridor.");
}

export function queryKey(query: ProviderQuery) {
  validateQuery(query);
  // Keep exact bounded coordinates: rounding could serve an incomplete viewport.
  return JSON.stringify([query.bounds, Math.floor(query.zoom), [...new Set(query.categories)].sort(), query.area ?? null, query.corridor ?? null]);
}

/** Per-tab preview protection only. Never use this as a distributed API quota. */
export class PreviewBudget {
  private attempts: number[] = [];
  constructor(private readonly limit = 12, private readonly windowMs = 60_000) {}
  take(now: number) {
    this.attempts = this.attempts.filter((time) => now - time < this.windowMs);
    if (this.attempts.length >= this.limit) return false;
    this.attempts.push(now);
    return true;
  }
}

export class PreviewCache<T> {
  private entries = new Map<string, { value: T; expires: number }>();
  constructor(private readonly capacity = 24, private readonly ttlMs = 60_000) {}
  get(key: string, now: number): T | undefined {
    const entry = this.entries.get(key);
    if (!entry) return undefined;
    this.entries.delete(key);
    if (entry.expires <= now) return undefined;
    this.entries.set(key, entry);
    return entry.value;
  }
  set(key: string, value: T, now: number) {
    this.entries.delete(key);
    if (this.entries.size >= this.capacity) {
      this.entries.delete(this.entries.keys().next().value!);
    }
    this.entries.set(key, { value, expires: now + this.ttlMs });
  }
}
