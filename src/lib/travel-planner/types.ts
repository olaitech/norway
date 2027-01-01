export const categories = [
  "charging", "fuel", "food", "groceries", "camping", "stays",
  "hiking", "viewpoints", "culture", "facilities", "ferries", "places", "nature", "transport",
] as const;

export type Category = (typeof categories)[number];
export type Coordinates = [longitude: number, latitude: number];
export type Bounds = { west: number; south: number; east: number; north: number };
export type Viewport = Bounds & { zoom: number };
export type PlannerFeature = {
  id: string;
  name: string;
  category: Category;
  coordinates: Coordinates;
  description: string;
  provenance: "synthetic-fixture" | "editorial-reference" | "kartverket-ssr" | "osm-extract";
  aliases?: string[];
  kind?: string;
  minZoom?: number;
  access?: string;
  wikidata?: string;
  geometry?: Coordinates[];
  source?: PlaceSource;
  otherSources?: PlaceSource[];
  region?: "helgeland" | "lofoten";
  verification?: "source-record" | "sample-corroborated";
  verificationNote?: string;
  attributes?: GeographicAttributes;
};
export type GeographicAttributes = {
  elevationMeters?: number;
  mappedLengthMeters?: number;
  difficulty?: string;
  surface?: string;
  seasonal?: string;
  footAccess?: string;
  wheelchair?: string;
  drinkingWater?: string;
};
export type PlaceSource = {
  provider: "kartverket-ssr" | "openstreetmap";
  id: string;
  url: string;
  licence: string;
  licenceUrl: string;
  updatedAt: string | null;
  retrievedAt: string;
  datasetVersion: string;
};
export type PositionFix = { coordinates: Coordinates; accuracy: number; updatedAt?: number; heading?: number };
export type DiscoveryArea = { center: Coordinates; radiusKm: number };
export type DiscoveryCorridor = { coordinates: Coordinates[]; radiusKm: number; status: "schematic" };
export type ProviderQuery = { bounds: Bounds; zoom: number; categories: Category[]; area?: DiscoveryArea; corridor?: DiscoveryCorridor };
export type DraftStop = { id: string; place: PlannerFeature; label: string };
export type PlannerSketch = { coordinates: Coordinates[]; status: "schematic" };
export type ProviderResult = {
  status: "ready" | "unavailable" | "rate-limited" | "error";
  features: PlannerFeature[];
  message: string;
  source: string;
};
export type PlannerProvider = {
  id: string;
  name: string;
  status: string;
  query: (query: ProviderQuery, signal: AbortSignal) => Promise<ProviderResult>;
};
export type MapHandle = {
  routes: (routes: import("./road-route").RoadRoute[], selectedId: string | null) => void;
  features: (features: PlannerFeature[], selectedId: string | null) => void;
  position: (position: PositionFix | null) => void;
  focus: (coordinates: Coordinates) => void;
  center: (coordinates: Coordinates) => void;
  itinerary: (stops: DraftStop[], sketch: PlannerSketch | null) => void;
  fit: (coordinates: Coordinates[]) => void;
  view: (viewport: Viewport) => void;
  destroy: () => void;
};
export type MapCallbacks = {
  interact?: () => void;
  viewport: (viewport: Viewport) => void;
  select: (id: string) => void;
  ready: () => void;
  error: () => void;
};
