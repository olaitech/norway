import type { Coordinates, Viewport } from "./types";

export const comparisonView = { center: [12.85, 66.05] as Coordinates, zoom: 8 };

export function previewEngineFromHash(hash: string): "leaflet" | "maplibre" | null {
  if (hash === "#planner-engine=leaflet") return "leaflet";
  if (hash === "#planner-engine=maplibre") return "maplibre";
  return null;
}

// Use 256px Web Mercator zoom as the shared comparison scale. MapLibre's
// 512px world is one zoom level ahead of Leaflet's default 256px world.
export function vectorZoom(comparisonZoom: number) { return comparisonZoom - 1; }
export function comparisonZoom(vectorZoom: number) { return vectorZoom + 1; }

export function viewportCenter(view: Viewport): Coordinates {
  const mercator = (latitude: number) => Math.asinh(Math.tan(latitude * Math.PI / 180));
  return [(view.west + view.east) / 2, Math.atan(Math.sinh((mercator(view.north) + mercator(view.south)) / 2)) * 180 / Math.PI];
}
