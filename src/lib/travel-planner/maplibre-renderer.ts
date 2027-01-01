import type { GeoJSONSource, StyleSpecification } from "maplibre-gl";
import { vectorStyleUrl } from "./basemaps";
import { comparisonView, comparisonZoom, vectorZoom, viewportCenter } from "./comparison";
import { categories, type DraftStop, type MapCallbacks, type MapHandle, type PlannerFeature, type PlannerSketch, type PositionFix } from "./types";
import { categoryImage } from "./category-icons";
import { markerSize, markerTargetSize, pathAppearance } from "./presentation";
import type { RoadRoute } from "./road-route";
import { accuracyRing } from "./location";

// Original palette applied to the provider's Liberty style. Preserve source credits.
function fjordStyle(style: StyleSpecification): StyleSpecification {
  return {
    ...style,
    layers: style.layers.map((layer) => {
      if (layer.type === "background") return { ...layer, paint: { ...layer.paint, "background-color": "#ede8d9" } };
      if (layer.type === "line" && layer["source-layer"] === "transportation" && !/rail|path/.test(layer.id)) {
        const color = layer.id.includes("casing") ? "#9b8e74" : /motorway|trunk_primary/.test(layer.id) ? "#d39b61" : /secondary|tertiary/.test(layer.id) ? "#e9ce8e" : "#fffdf4";
        return { ...layer, paint: { ...layer.paint, "line-color": color } };
      }
      if (layer.type === "symbol" && ["transportation_name", "place"].includes(layer["source-layer"] ?? "")) return { ...layer, paint: { ...layer.paint, "text-color": "#31453f", "text-halo-color": "#fffdf4" } };
      if (layer.type !== "fill") return layer;
      const sourceLayer = layer["source-layer"];
      const color = sourceLayer === "water" ? "#9fc3cd" : layer.id === "landcover_wood" ? "#bccbb1" : layer.id === "landcover_grass" ? "#d4ddbc" : layer.id === "landcover_ice" ? "#f0f2ed" : sourceLayer === "park" ? "#b6c9a6" : null;
      return color ? { ...layer, paint: { ...layer.paint, "fill-color": color } } : layer;
    }),
  };
}

export async function createVectorMap(container: HTMLElement, callbacks: MapCallbacks): Promise<MapHandle> {
  const M = await import("maplibre-gl");
  // Next.js emits a hashed same-origin ESM worker; no CDN script or CSP relaxation.
  M.setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());
  const map = new M.Map({
    container, style: vectorStyleUrl, center: comparisonView.center, zoom: vectorZoom(comparisonView.zoom),
    minZoom: -1, maxZoom: vectorZoom(18), attributionControl: { compact: false },
    transformStyle: (_previous, next) => fjordStyle(next),
    dragRotate: false, pitchWithRotate: false, cooperativeGestures: false,
  });
  map.addControl(new M.NavigationControl({ showCompass: false }), "top-right");
  map.addControl(new M.ScaleControl({ unit: "metric" }));
  let features: PlannerFeature[] = [];
  let selectedId: string | null = null;
  let position: PositionFix | null = null;
  let stops: DraftStop[] = [];
  let sketch: PlannerSketch | null = null;
  let routes: RoadRoute[] = [], selectedRouteId: string | null = null;
  let loaded = false;
  let destroyed = false;
  const resize = new ResizeObserver(() => { if (!destroyed) map.resize(); });
  resize.observe(container);
  const reportViewport = () => {
    const bounds = map.getBounds();
    callbacks.viewport({ west: bounds.getWest(), south: bounds.getSouth(), east: bounds.getEast(), north: bounds.getNorth(), zoom: comparisonZoom(map.getZoom()) });
  };
  function render() {
    if (!loaded || destroyed) return;
    void map.getSource<GeoJSONSource>("planner-paths")?.setData({ type: "FeatureCollection", features: features.flatMap((feature) => feature.geometry ? [{ type: "Feature", properties: { id: feature.id, selected: feature.id === selectedId }, geometry: { type: "LineString", coordinates: feature.geometry } }] : []) }).catch(() => { if (!destroyed) callbacks.error(); });
    const source = map.getSource<GeoJSONSource>("planner-samples");
    const points = features.map((feature) => ({
      type: "Feature" as const, geometry: { type: "Point" as const, coordinates: feature.coordinates },
      properties: { id: feature.id, name: feature.name, category: feature.category, selected: feature.id === selectedId },
    }));
    void source?.setData({
      type: "FeatureCollection",
      features: points.filter((point) => !point.properties.selected),
    }).catch(() => { if (!destroyed) callbacks.error(); });
    void map.getSource<GeoJSONSource>("planner-selection")?.setData({ type: "FeatureCollection", features: points.filter((point) => point.properties.selected) }).catch(() => { if (!destroyed) callbacks.error(); });
    renderMarkerSizes();
  }
  function renderMarkerSizes() {
    if (!loaded || destroyed) return;
    const zoom = comparisonZoom(map.getZoom()), compact = container.clientWidth < 600;
    const size = markerSize(zoom, compact), chosen = markerSize(zoom, compact, true);
    map.setPaintProperty("planner-points", "circle-radius", ["case", ["get", "selected"], chosen / 2 + 2, size / 2]);
    map.setLayoutProperty("planner-icons", "icon-size", ["case", ["get", "selected"], chosen / 32, size / 32]);
    map.setPaintProperty("planner-selection-point", "circle-radius", chosen / 2 + 2);
    map.setLayoutProperty("planner-selection-icon", "icon-size", chosen / 32);
    map.setPaintProperty("planner-clusters", "circle-radius", markerSize(zoom, compact, false, true) / 2);
  }
  function renderPosition() {
    if (!loaded || destroyed) return;
    void map.getSource<GeoJSONSource>("planner-accuracy")?.setData({
      type: "FeatureCollection", features: position ? [{ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [accuracyRing(position)] } }] : [],
    }).catch(() => { if (!destroyed) callbacks.error(); });
    void map.getSource<GeoJSONSource>("planner-position")?.setData({
      type: "FeatureCollection", features: position ? [{
        type: "Feature", properties: {}, geometry: { type: "Point", coordinates: position.coordinates },
      }] : [],
    }).catch(() => { if (!destroyed) callbacks.error(); });
  }
  function renderRoutes() {
    if (!loaded || destroyed) return;
    void map.getSource<GeoJSONSource>("planner-roads")?.setData({ type: "FeatureCollection", features: [...routes].sort((a, b) => Number(a.id === selectedRouteId) - Number(b.id === selectedRouteId)).flatMap((route) => route.parts.map((part) => ({ type: "Feature" as const, geometry: { type: "LineString" as const, coordinates: part.coordinates }, properties: { selected: route.id === selectedRouteId, ferry: part.mode === "ferry" } }))) }).catch(() => { if (!destroyed) callbacks.error(); });
  }
  function renderItinerary() {
    if (!loaded || destroyed) return;
    void map.getSource<GeoJSONSource>("planner-itinerary")?.setData({ type: "FeatureCollection", features: stops.map((stop, index) => ({ type: "Feature", properties: { id: stop.place.id, number: String(index + 1), selected: stop.place.id === selectedId }, geometry: { type: "Point", coordinates: stop.place.coordinates } })) }).catch(() => { if (!destroyed) callbacks.error(); });
    void map.getSource<GeoJSONSource>("planner-sketch")?.setData({ type: "FeatureCollection", features: sketch ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: sketch.coordinates } }] : [] }).catch(() => { if (!destroyed) callbacks.error(); });
  }
  map.on("error", callbacks.error);
  map.on("webglcontextlost", callbacks.error);
  map.on("moveend", reportViewport);
  map.on("movestart", (event) => { if (event.originalEvent) callbacks.interact?.(); });
  map.on("load", () => {
    if (destroyed) return;
    for (const category of categories) map.addImage(`category-${category}`, categoryImage(category), { pixelRatio: 2 });
    map.addSource("planner-paths", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({ id: "planner-path-casing", type: "line", source: "planner-paths", layout: { "line-cap": "round", "line-join": "round", "line-sort-key": ["case", ["get", "selected"], 1, 0] }, paint: { "line-color": ["case", ["get", "selected"], pathAppearance.selectedCasing, pathAppearance.casing], "line-width": ["case", ["get", "selected"], pathAppearance.selectedWidth + 3, pathAppearance.width + 3] } });
    map.addLayer({ id: "planner-path-lines", type: "line", source: "planner-paths", filter: ["!=", ["get", "selected"], true], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": pathAppearance.color, "line-width": pathAppearance.width, "line-dasharray": [2.3, 1.3] } });
    map.addLayer({ id: "planner-selected-path", type: "line", source: "planner-paths", filter: ["==", ["get", "selected"], true], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": pathAppearance.selectedColor, "line-width": pathAppearance.selectedWidth } });
    map.addLayer({ id: "planner-path-hit", type: "line", source: "planner-paths", paint: { "line-width": 20, "line-opacity": 0 } });
    map.addSource("planner-roads", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({ id: "planner-road-lines", type: "line", source: "planner-roads", filter: ["!=", ["get", "ferry"], true], paint: { "line-color": ["case", ["get", "selected"], "#1261b8", "#68757d"], "line-width": ["case", ["get", "selected"], 5, 4] } });
    map.addLayer({ id: "planner-ferry-lines", type: "line", source: "planner-roads", filter: ["==", ["get", "ferry"], true], paint: { "line-color": ["case", ["get", "selected"], "#1261b8", "#68757d"], "line-width": 5, "line-dasharray": [2, 2] } });
    map.addSource("planner-samples", { type: "geojson", data: { type: "FeatureCollection", features: [] }, cluster: true, clusterMaxZoom: vectorZoom(13), clusterRadius: 42 });
    map.addLayer({ id: "planner-clusters", type: "circle", source: "planner-samples", filter: ["has", "point_count"], paint: { "circle-color": "#204f55", "circle-radius": 13, "circle-stroke-color": "#f4efe2", "circle-stroke-width": 1.5 } });
    map.addLayer({ id: "planner-counts", type: "symbol", source: "planner-samples", filter: ["has", "point_count"], layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["Noto Sans Regular"], "text-size": 13 }, paint: { "text-color": "#ffffff" } });
    map.addLayer({ id: "planner-points", type: "circle", source: "planner-samples", filter: ["!", ["has", "point_count"]], paint: { "circle-color": ["case", ["get", "selected"], "#946c30", "#204f55"], "circle-radius": ["case", ["get", "selected"], 21, 16], "circle-stroke-color": "#ffffff", "circle-stroke-width": 2 } });
    map.addLayer({ id: "planner-icons", type: "symbol", source: "planner-samples", filter: ["!", ["has", "point_count"]], layout: { "icon-image": ["concat", "category-", ["get", "category"]], "icon-size": 1, "icon-allow-overlap": true } });
    map.addSource("planner-selection", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({ id: "planner-selection-point", type: "circle", source: "planner-selection", paint: { "circle-color": "#946c30", "circle-radius": 16, "circle-stroke-color": "#fffdf5", "circle-stroke-width": 2 } });
    map.addLayer({ id: "planner-selection-icon", type: "symbol", source: "planner-selection", layout: { "icon-image": ["concat", "category-", ["get", "category"]], "icon-size": 1, "icon-allow-overlap": true } });
    map.addSource("planner-sketch", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({ id: "planner-sketch-line", type: "line", source: "planner-sketch", paint: { "line-color": "#ac592d", "line-width": 4, "line-dasharray": [2, 2] } });
    map.addSource("planner-itinerary", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({ id: "planner-stop-circles", type: "circle", source: "planner-itinerary", paint: { "circle-color": ["case", ["get", "selected"], "#946c30", "#1e3f43"], "circle-radius": 17, "circle-stroke-color": "#fffaf0", "circle-stroke-width": 3 } });
    map.addLayer({ id: "planner-stop-numbers", type: "symbol", source: "planner-itinerary", layout: { "text-field": ["get", "number"], "text-font": ["Noto Sans Regular"], "text-size": 14, "text-allow-overlap": true }, paint: { "text-color": "#ffffff" } });
    map.addSource("planner-accuracy", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({ id: "planner-accuracy-area", type: "fill", source: "planner-accuracy", paint: { "fill-color": "#255c6c", "fill-opacity": .1 } });
    map.addLayer({ id: "planner-accuracy-edge", type: "line", source: "planner-accuracy", paint: { "line-color": "#255c6c", "line-width": 1 } });
    map.addSource("planner-position", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({ id: "planner-position-dot", type: "circle", source: "planner-position", paint: { "circle-radius": 8, "circle-color": "#255c6c", "circle-stroke-color": "#ffffff", "circle-stroke-width": 3 } });
    loaded = true;
    render(); renderRoutes(); renderPosition(); renderItinerary(); reportViewport(); callbacks.ready();
  });
  map.on("click", async (event) => {
    if (!loaded || destroyed) return;
    // Keep a 44 px square target around the true point, independently of its visual size.
    const half = markerTargetSize / 2;
    const nearby = map.queryRenderedFeatures([[event.point.x - half, event.point.y - half], [event.point.x + half, event.point.y + half]], { layers: ["planner-points", "planner-selection-point", "planner-clusters", "planner-stop-circles"] }).filter((f) => {
      if (f.geometry.type !== "Point") return false;
      const p = map.project([f.geometry.coordinates[0], f.geometry.coordinates[1]]);
      return Math.abs(p.x - event.point.x) <= half && Math.abs(p.y - event.point.y) <= half;
    }).sort((a, b) => {
      const distance = (f: typeof a) => f.geometry.type === "Point" ? map.project([f.geometry.coordinates[0], f.geometry.coordinates[1]]).dist(event.point) : Infinity;
      return distance(a) - distance(b);
    });
    const feature = nearby[0];
    if (feature?.geometry.type === "Point" && feature.properties?.cluster_id !== undefined) {
      try {
        const zoom = await map.getSource<GeoJSONSource>("planner-samples")!.getClusterExpansionZoom(Number(feature.properties.cluster_id));
        if (!destroyed) map.easeTo({ center: [feature.geometry.coordinates[0], feature.geometry.coordinates[1]], zoom, duration: 0 });
      } catch { if (!destroyed) callbacks.error(); }
      return;
    }
    const id = feature?.properties?.id ?? map.queryRenderedFeatures(event.point, { layers: ["planner-path-hit"] })[0]?.properties?.id;
    if (typeof id === "string") callbacks.select(id);
  });
  map.on("zoomend", renderMarkerSizes);
  map.on("resize", renderMarkerSizes);
  for (const layer of ["planner-points", "planner-selection-point", "planner-clusters", "planner-path-hit"]) {
    map.on("mouseenter", layer, () => { map.getCanvas().style.cursor = "pointer"; });
    map.on("mouseleave", layer, () => { map.getCanvas().style.cursor = ""; });
  }
  reportViewport();
  return {
    routes(next, selected) { routes = next; selectedRouteId = selected; renderRoutes(); },
    view(view) { if (!destroyed) map.jumpTo({ center: viewportCenter(view), zoom: vectorZoom(view.zoom) }); },
    features(next, selected) { features = next; selectedId = selected; render(); renderItinerary(); },
    position(fix) { position = fix; renderPosition(); },
    focus(coordinates) { if (!destroyed) map.jumpTo({ center: coordinates, zoom: vectorZoom(12) }); },
    center(coordinates) { if (!destroyed) map.jumpTo({ center: coordinates }); },
    fit(points) { if (destroyed || !points.length) return; if (points.length === 1) map.jumpTo({ center: points[0], zoom: vectorZoom(12) }); else { const bounds = new M.LngLatBounds(points[0], points[0]); points.forEach((point) => bounds.extend(point)); map.fitBounds(bounds, { padding: 40, maxZoom: vectorZoom(12), duration: 0 }); } },
    itinerary(next, line) { stops = next; sketch = line; renderItinerary(); },
    destroy() { destroyed = true; resize.disconnect(); map.remove(); },
  };
}
