import { basemaps, type RasterBasemap } from "./basemaps";
import { comparisonView, viewportCenter } from "./comparison";
import { categoryColors, iconMarkup } from "./category-icons";
import { displayPlaceName, markerSize, markerTargetSize, pathAppearance } from "./presentation";
import type { MapCallbacks, MapHandle, PlannerFeature } from "./types";

export async function createLeafletMap(container: HTMLElement, basemap: RasterBasemap, callbacks: MapCallbacks): Promise<MapHandle> {
  const L = await import("leaflet");
  const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const map = L.map(container, { scrollWheelZoom: true, zoomControl: false, zoomAnimation: animate, fadeAnimation: animate, markerZoomAnimation: animate }).setView([comparisonView.center[1], comparisonView.center[0]], comparisonView.zoom);
  L.control.zoom({ position: "topright" }).addTo(map);
  L.control.scale({ imperial: false }).addTo(map);
  const definition = basemaps[basemap];
  const tiles = L.tileLayer(definition.url, {
    attribution: definition.attribution, maxZoom: definition.maxZoom,
    keepBuffer: 1, updateWhenIdle: true,
  }).addTo(map);
  tiles.on("tileload", callbacks.ready);
  tiles.on("tileerror", callbacks.error);
  const paths = L.layerGroup().addTo(map);
  const roadRoutes = L.layerGroup().addTo(map);
  const markers = L.layerGroup().addTo(map);
  const location = L.layerGroup().addTo(map);
  const itinerary = L.layerGroup().addTo(map);
  let features: PlannerFeature[] = [];
  let selected: string | null = null;
  let destroyed = false;
  const reportViewport = () => {
    if (destroyed) return;
    const bounds = map.getBounds();
    callbacks.viewport({ west: bounds.getWest(), south: bounds.getSouth(), east: bounds.getEast(), north: bounds.getNorth(), zoom: map.getZoom() });
  };
  function render() {
    if (destroyed) return;
    markers.clearLayers();
    paths.clearLayers();
    for (const feature of [...features].sort((a, b) => Number(a.id === selected) - Number(b.id === selected))) if (feature.geometry) {
      const chosen = feature.id === selected, line = feature.geometry.map((point) => [point[1], point[0]] as [number, number]);
      const weight = chosen ? pathAppearance.selectedWidth : pathAppearance.width;
      L.polyline(line, { color: chosen ? pathAppearance.selectedCasing : pathAppearance.casing, weight: weight + 3, opacity: .95, interactive: false }).addTo(paths);
      L.polyline(line, { color: chosen ? pathAppearance.selectedColor : pathAppearance.color, weight, dashArray: chosen ? undefined : "7 4", opacity: 1, interactive: false }).addTo(paths);
      L.polyline(line, { color: "transparent", weight: 20 }).on("click", () => callbacks.select(feature.id)).addTo(paths);
    }
    // A small screen-space grid keeps the comparison readable without another plugin.
    const groups = new Map<string, PlannerFeature[]>();
    for (const feature of features) {
      const point = map.project([feature.coordinates[1], feature.coordinates[0]], map.getZoom());
      const key = map.getZoom() >= 14 || feature.id === selected ? feature.id : `${Math.floor(point.x / 54)}:${Math.floor(point.y / 54)}`;
      groups.set(key, [...(groups.get(key) ?? []), feature]);
    }
    for (const group of groups.values()) {
      const feature = group[0];
      const button = document.createElement("span");
      button.style.setProperty("--pin-size", `${markerSize(map.getZoom(), container.clientWidth < 600, selected === feature.id, group.length > 1)}px`);
      button.className = `planner-pin ${group.length > 1 ? "planner-cluster" : ""} ${selected === feature.id ? "planner-pin-selected" : ""}`;
      if (group.length > 1) button.textContent = String(group.length);
      else { button.innerHTML = iconMarkup(feature.category); button.style.backgroundColor = categoryColors[feature.category]; }
      const marker = L.marker([feature.coordinates[1], feature.coordinates[0]], {
        keyboard: true, autoPanOnFocus: false, alt: group.length > 1 ? `${group.length} mapped places. Zoom in.` : displayPlaceName(feature),
        title: group.length > 1 ? `${group.length} mapped places` : displayPlaceName(feature),
        zIndexOffset: selected === feature.id ? 500 : 0,
        icon: L.divIcon({ className: "planner-marker planner-discovery-marker", html: button, iconSize: [markerTargetSize, markerTargetSize], iconAnchor: [markerTargetSize / 2, markerTargetSize / 2] }),
      }).addTo(markers);
      marker.getElement()?.setAttribute("aria-label", group.length > 1 ? `${group.length} mapped places. Zoom in.` : displayPlaceName(feature));
      const activate = () => {
        if (group.length > 1) map.setView(marker.getLatLng(), Math.min(map.getZoom() + 2, 15), { animate: false });
        else callbacks.select(feature.id);
      };
      marker.on("click", activate);
      marker.getElement()?.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault(); event.stopPropagation(); activate();
        // Discovery rerenders markers; retain keyboard focus on the stable map.
        container.focus({ preventScroll: true });
      });
    }
  }
  map.on("moveend", reportViewport);
  map.on("dragstart zoomstart", () => callbacks.interact?.());
  map.on("zoomend", render);
  const resize = new ResizeObserver(() => { if (!destroyed) { map.invalidateSize(); render(); } });
  resize.observe(container);
  reportViewport();
  return {
    routes(routes, selectedId) {
      roadRoutes.clearLayers();
      // Draw alternatives first so the selected blue route remains visible.
      for (const route of [...routes].sort((a, b) => Number(a.id === selectedId) - Number(b.id === selectedId))) for (const part of route.parts) {
        L.polyline(part.coordinates.map((point) => [point[1], point[0]]), { color: route.id === selectedId ? "#1261b8" : "#68757d", weight: route.id === selectedId ? 5 : 4, opacity: .95, dashArray: part.mode === "ferry" ? "7 6" : undefined, interactive: false }).addTo(roadRoutes);
      }
    },
    view(view) { const center = viewportCenter(view); map.setView([center[1], center[0]], view.zoom, { animate: false }); },
    features(next, selectedId) { features = next; selected = selectedId; render(); },
    position(fix) {
      location.clearLayers();
      if (!fix) return;
      const latLng: [number, number] = [fix.coordinates[1], fix.coordinates[0]];
      L.circle(latLng, { radius: Math.min(fix.accuracy, 10_000), color: "#255c6c", weight: 1, fillOpacity: 0.1, interactive: false }).addTo(location);
      L.circleMarker(latLng, { radius: 7, color: "#ffffff", weight: 3, fillColor: "#255c6c", fillOpacity: 1, interactive: false }).addTo(location);
    },
    focus(coordinates) { map.setView([coordinates[1], coordinates[0]], 12, { animate: false }); },
    center(coordinates) { map.panTo([coordinates[1], coordinates[0]], { animate: false }); },
    fit(points) { if (points.length === 1) map.setView([points[0][1], points[0][0]], 12, { animate: false }); else if (points.length) map.fitBounds(points.map((point) => [point[1], point[0]] as [number, number]), { padding: [40, 40], maxZoom: 12, animate: false }); },
    itinerary(stops, sketch) {
      itinerary.clearLayers();
      if (sketch) L.polyline(sketch.coordinates.map((point) => [point[1], point[0]]), { color: "#ac592d", weight: 4, dashArray: "8 7", interactive: false }).addTo(itinerary);
      stops.forEach((stop, index) => {
        const element = document.createElement("span"); element.className = `planner-stop ${selected === stop.place.id ? "planner-stop-selected" : ""}`; element.textContent = String(index + 1);
        const marker = L.marker([stop.place.coordinates[1], stop.place.coordinates[0]], { keyboard: true, title: `${index + 1}. ${stop.label}`, icon: L.divIcon({ className: "planner-marker", html: element, iconSize: [32, 32], iconAnchor: [16, 16] }) }).addTo(itinerary);
        marker.getElement()?.setAttribute("aria-label", `Route stop ${index + 1}: ${stop.label}`);
        marker.on("click", () => callbacks.select(stop.place.id));
      });
    },
    destroy() {
      destroyed = true; resize.disconnect(); map.off("moveend", reportViewport); map.off("zoomend", render);
      // Leaflet's zoom-completion timer still needs its panes after detachment.
      if (map.getPane("mapPane")?.classList.contains("leaflet-zoom-anim")) map.once("zoomend", () => queueMicrotask(() => map.remove()));
      else map.remove();
    },
  };
}
