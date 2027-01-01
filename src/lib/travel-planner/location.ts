import { distanceKm, validCoordinates } from "./geometry";
import type { PositionFix } from "./types";

export const locationStaleMs = 45_000;
export const lowAccuracyMeters = 100;

/** Accept only a current, finite browser fix; headings require actual movement. */
export function readPosition(fix: GeolocationPosition, now = Date.now()): PositionFix | null {
  const { longitude, latitude, accuracy, heading, speed } = fix.coords;
  if (!validCoordinates([longitude, latitude]) || !Number.isFinite(accuracy) || accuracy < 0 ||
      !Number.isFinite(fix.timestamp) || fix.timestamp > now + 5000 || now - fix.timestamp > locationStaleMs) return null;
  const reliableHeading = accuracy <= 50 && typeof speed === "number" && Number.isFinite(speed) && speed >= 1 && typeof heading === "number" && Number.isFinite(heading) && heading >= 0 && heading < 360;
  return { coordinates: [longitude, latitude], accuracy, updatedAt: fix.timestamp, ...(reliableHeading ? { heading } : {}) };
}

export function positionFresh(fix: PositionFix | null, now: number) {
  return !!fix && typeof fix.updatedAt === "number" && now - fix.updatedAt <= locationStaleMs && fix.updatedAt <= now + 5000;
}

/** Camera updates are jump-only, at most once per two seconds, after 10 m movement. */
export function shouldFollow(fix: PositionFix, previous: PositionFix | null, lastMove: number, now: number) {
  return positionFresh(fix, now) && fix.accuracy <= lowAccuracyMeters &&
    (!previous || now - lastMove >= 2000 && distanceKm(previous.coordinates, fix.coordinates) >= .01);
}

/** Bounded display ring; accuracy text retains the full value above the 10 km display cap. */
export function accuracyRing(fix: PositionFix) {
  const lat = fix.coordinates[1] * Math.PI / 180, lon = fix.coordinates[0] * Math.PI / 180, angle = Math.min(fix.accuracy, 10_000) / 6_371_008.8;
  const ring: [number, number][] = [];
  for (let i = 0; i < 32; i++) {
    const bearing = i * Math.PI / 16;
    const phi = Math.asin(Math.sin(lat) * Math.cos(angle) + Math.cos(lat) * Math.sin(angle) * Math.cos(bearing));
    const lambda = lon + Math.atan2(Math.sin(bearing) * Math.sin(angle) * Math.cos(lat), Math.cos(angle) - Math.sin(lat) * Math.sin(phi));
    ring.push([((lambda * 180 / Math.PI + 540) % 360) - 180, phi * 180 / Math.PI]);
  }
  return [...ring, ring[0]];
}
