import { categoryLabels } from "./category-icons";
import { mappedSegmentLengthMeters } from "./geometry";
import type { PlannerFeature } from "./types";

export const markerTargetSize = 44;
export const pathAppearance = { color: "#285650", selectedColor: "#b48d51", casing: "#fffdf5", selectedCasing: "#3c3427", width: 3, selectedWidth: 5 };

/** Visual size only: both engines retain a separate 44 px interaction target. */
export function markerSize(zoom: number, compact: boolean, selected = false, cluster = false) {
  const base = zoom < 11 ? 20 : zoom < 14 ? 24 : 28;
  return Math.min(34, base - (compact ? 2 : 0) + (selected ? 4 : cluster ? 2 : 0));
}

export function displayPlaceName(place: PlannerFeature) {
  const name = place.name.trim();
  const generic = name.toLowerCase() === place.kind?.toLowerCase() || ["marked path", "mapped path", "trailhead"].includes(name.toLowerCase());
  return generic ? name.charAt(0).toUpperCase() + name.slice(1) : name;
}

/** Source facts relevant to this category; missing attributes stay absent. */
export function geographicFacts(place: PlannerFeature): [string, string][] {
  const facts: [string, string][] = [], a = place.attributes;
  const outdoor = ["hiking", "nature", "viewpoints"].includes(place.category);
  const length = mappedSegmentLengthMeters(place.geometry);
  if (length !== null) facts.push(["Mapped segment length", `${(length / 1000).toFixed(2)} km`]);
  if (outdoor && a?.elevationMeters !== undefined) facts.push(["Mapped elevation", `${a.elevationMeters} m`]);
  const tag = (key: "difficulty" | "surface" | "seasonal" | "footAccess" | "wheelchair" | "drinkingWater", label: string, relevant: boolean) => {
    if (relevant && a?.[key]) facts.push([label, a[key]!.replaceAll("_", " ")]);
  };
  tag("difficulty", "Mapped difficulty", place.category === "hiking");
  tag("surface", "Mapped surface", place.category === "hiking");
  tag("seasonal", "Seasonal source tag", outdoor || place.category === "camping");
  tag("footAccess", "Mapped access on foot", outdoor);
  tag("wheelchair", "Wheelchair source tag", !["hiking", "nature", "fuel", "charging", "places"].includes(place.category));
  tag("drinkingWater", "Drinking water source tag", place.kind === "Drinking water point");
  return facts;
}

export function placeTypeLabel(place: PlannerFeature) { return place.kind ?? categoryLabels[place.category]; }
