export const basemaps = {
  kartverket: {
    label: "Kartverket · topographic",
    url: "https://cache.kartverket.no/v1/wmts/1.0.0/topo/default/webmercator/{z}/{y}/{x}.png",
    attribution: '&copy; <a href="https://www.kartverket.no/api-og-data/vilkar-for-bruk">Kartverket</a>',
    maxZoom: 18,
  },
  osm: {
    label: "OpenStreetMap · roads",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 18,
  },
} as const;

export type RasterBasemap = keyof typeof basemaps;
export type MapEngine = "leaflet" | "maplibre";
export const vectorStyleUrl = "https://tiles.openfreemap.org/styles/liberty";

// Scheduled replacement is NOT an endpoint contract. Keep disabled until capabilities,
// exact layer IDs, Web Mercator matrix, attribution and service terms are revalidated.
export const kartverketTransition = {
  scheduledLaunch: "2027-01-07",
  currentMaintenanceUntil: "2027-04-13",
  replacementUrl: null,
  source: "https://cache.kartverket.no/",
} as const;
