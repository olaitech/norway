import type { PlannerFeature } from "./types";

// Original synthetic test records. Coordinates indicate test areas, not real facilities.
// Never promote these records into a public POI dataset or provider response.
export const sampleFeatures: PlannerFeature[] = [
  { id: "sample-charge", name: "Example charging stop", category: "charging", coordinates: [12.62, 66.02], description: "Synthetic charger near the Sandnessjøen test area. Connectors, prices and availability are unknown.", provenance: "synthetic-fixture" },
  { id: "sample-fuel", name: "Example fuel stop", category: "fuel", coordinates: [12.64, 66.03], description: "Synthetic fuel stop. No business or opening hours have been verified.", provenance: "synthetic-fixture" },
  { id: "sample-food", name: "Example lunch stop", category: "food", coordinates: [12.60, 66.01], description: "Synthetic food stop for testing category discovery. No restaurant is represented.", provenance: "synthetic-fixture" },
  { id: "sample-shop", name: "Example grocery stop", category: "groceries", coordinates: [12.63, 66.015], description: "Synthetic grocery stop. Not a recommendation or a verified business.", provenance: "synthetic-fixture" },
  { id: "sample-camp", name: "Example campsite", category: "camping", coordinates: [12.26, 65.52], description: "Synthetic campsite in the southern pilot area. No camping permission is implied.", provenance: "synthetic-fixture" },
  { id: "sample-stay", name: "Example overnight stop", category: "stays", coordinates: [12.22, 65.48], description: "Synthetic accommodation record. No rooms, prices or booking availability.", provenance: "synthetic-fixture" },
  { id: "sample-hike", name: "Example trail starting point", category: "hiking", coordinates: [12.91, 66.15], description: "Synthetic trail marker. No trail, access, difficulty or safety assessment is provided.", provenance: "synthetic-fixture" },
  { id: "sample-view", name: "Example coastal viewpoint", category: "viewpoints", coordinates: [12.87, 66.12], description: "Synthetic viewpoint for map testing. Access and parking are unverified.", provenance: "synthetic-fixture" },
  { id: "sample-culture", name: "Example cultural stop", category: "culture", coordinates: [12.48, 65.93], description: "Synthetic cultural stop. No heritage-site visitation rights are implied.", provenance: "synthetic-fixture" },
  { id: "sample-facilities", name: "Example rest and facilities stop", category: "facilities", coordinates: [13.03, 66.20], description: "Synthetic parking/toilet marker. No actual facility or opening status is represented.", provenance: "synthetic-fixture" },
  { id: "sample-ferry", name: "Example ferry connection", category: "ferries", coordinates: [13.01, 66.19], description: "Synthetic ferry marker. Check the existing ferry guide for actual departure information.", provenance: "synthetic-fixture" },
];
