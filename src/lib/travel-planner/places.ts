import { sampleFeatures } from "./fixtures";
import type { PlannerFeature } from "./types";

// Names and approximate coordinates already present in src/data/map.ts.
// These are place references, never verified businesses or calculated routes.
export const pilotPlaces: PlannerFeature[] = [
  { id: "editorial-bronnoysund", name: "Brønnøysund", coordinates: [12.2117, 65.4749], category: "viewpoints", provenance: "editorial-reference", description: "Approximate editorial place reference from the existing Helgeland route. Not a verified facility or live road route." },
  { id: "editorial-sandnessjoen", name: "Sandnessjøen", coordinates: [12.6316, 66.0217], category: "viewpoints", provenance: "editorial-reference", description: "Approximate editorial place reference. Ferry schedules and road access require separate verification." },
  { id: "editorial-nesna", name: "Nesna", coordinates: [13.0213, 66.1967], category: "ferries", provenance: "editorial-reference", description: "Approximate editorial place reference, not a quay or a departure record." },
  { id: "editorial-bodo", name: "Bodø", coordinates: [14.4049, 67.2804], category: "viewpoints", provenance: "editorial-reference", description: "Approximate northern endpoint in the existing Helgeland route. No driving or ferry duration is supplied." },
];
export const searchablePlaces = [...pilotPlaces, ...sampleFeatures];
const normalize = (text: string) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ø", "o").replaceAll("æ", "ae");
export function searchPlaces(text: string) {
  const query = normalize(text.trim().slice(0, 80));
  return query ? searchablePlaces.filter((place) => normalize(`${place.name} ${place.category}`).includes(query)).slice(0, 12) : [];
}
export function placeStatus(place: PlannerFeature) {
  if (place.provenance === "kartverket-ssr") return "Official place name";
  if (place.provenance === "osm-extract") return "Mapped in OpenStreetMap";
  return place.provenance === "synthetic-fixture" ? "Synthetic" : "Estimated reference";
}
