import type { Coordinates } from "./types";

const earthKm = 6371.0088;
const radians = (degrees: number) => degrees * Math.PI / 180;
export function validCoordinates(point: Coordinates) {
  return point.length === 2 && point.every(Number.isFinite) && Math.abs(point[0]) <= 180 && Math.abs(point[1]) <= 90;
}
export function distanceKm(a: Coordinates, b: Coordinates) {
  if (!validCoordinates(a) || !validCoordinates(b)) throw new Error("Invalid coordinates.");
  const dLat = radians(b[1] - a[1]), dLon = radians(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(radians(a[1])) * Math.cos(radians(b[1])) * Math.sin(dLon / 2) ** 2;
  return 2 * earthKm * Math.asin(Math.sqrt(Math.min(1, Math.max(0, h))));
}
/** Length of the supplied mapped line only; never a complete hike or road distance. */
export function mappedSegmentLengthMeters(line: Coordinates[] | undefined): number | null {
  if (!Array.isArray(line) || line.length < 2 || line.length > 1000 || !line.every((p) => Array.isArray(p) && validCoordinates(p))) return null;
  let meters = 0;
  for (let i = 1; i < line.length; i++) meters += distanceKm(line[i - 1], line[i]) * 1000;
  return Number.isFinite(meters) && meters > 0 ? meters : null;
}
function bearing(a: Coordinates, b: Coordinates) {
  const dLon = radians(b[0] - a[0]), aLat = radians(a[1]), bLat = radians(b[1]);
  return Math.atan2(Math.sin(dLon) * Math.cos(bLat), Math.cos(aLat) * Math.sin(bLat) - Math.sin(aLat) * Math.cos(bLat) * Math.cos(dLon));
}
/** Spherical distance to bounded great-circle segments; never road reachability. */
export function distanceToPathKm(point: Coordinates, path: Coordinates[]) {
  if (path.length < 2 || path.length > 8) throw new Error("Unsupported path.");
  return Math.min(...path.slice(1).map((b, index) => {
    const a = path[index], length = distanceKm(a, b) / earthKm;
    const fromStart = distanceKm(a, point) / earthKm;
    if (length < 1e-12) return distanceKm(a, point);
    const angle = bearing(a, point) - bearing(a, b);
    const along = Math.atan2(Math.sin(fromStart) * Math.cos(angle), Math.cos(fromStart));
    return along < 0 || along > length ? Math.min(distanceKm(a, point), distanceKm(b, point)) : Math.abs(Math.asin(Math.max(-1, Math.min(1, Math.sin(fromStart) * Math.sin(angle))))) * earthKm;
  }));
}

/** Nearest point on a supplied mapped segment, never an entrance or driving distance. */
export function distanceToGeometryKm(point: Coordinates, line: Coordinates[]) {
  if (line.length < 2 || line.length > 1000) throw new Error("Unsupported mapped geometry.");
  let nearest = Infinity;
  for (let i = 1; i < line.length; i++) nearest = Math.min(nearest, distanceToPathKm(point, [line[i - 1], line[i]]));
  return nearest;
}
