"use client";

import { useEffect, useRef, useState } from "react";
import type { MapEngine, RasterBasemap } from "@/src/lib/travel-planner/basemaps";
import type { Coordinates, DraftStop, MapHandle, PlannerFeature, PlannerSketch, PositionFix, Viewport } from "@/src/lib/travel-planner/types";
import styles from "./TravelPlanner.module.css";
import type { RoadRoute } from "@/src/lib/travel-planner/road-route";

type Props = {
  routes: RoadRoute[];
  selectedRouteId: string | null;
  engine: MapEngine;
  basemap: RasterBasemap;
  features: PlannerFeature[];
  selectedId: string | null;
  focus: Coordinates | null;
  position: PositionFix | null;
  stops: DraftStop[];
  sketch: PlannerSketch | null;
  fitPoints: Coordinates[] | null;
  view: Viewport | null;
  onSkip: () => void;
  onViewport: (viewport: Viewport) => void;
  onSelect: (id: string) => void;
};

export function PlannerMap(props: Props) {
  const container = useRef<HTMLDivElement>(null);
  const handle = useRef<MapHandle | null>(null);
  const latest = useRef(props);
  const [status, setStatus] = useState("Preparing map…");
  useEffect(() => { latest.current = props; });
  useEffect(() => {
    let cancelled = false;
    let instance: MapHandle | null = null;
    const timeout = window.setTimeout(() => setStatus("Map is taking longer to load. The place list remains available."), 15_000);
    async function initialize() {
      const view = latest.current.view;
      try {
        const callbacks = {
          viewport: (viewport: Viewport) => { if (!cancelled) latest.current.onViewport(viewport); },
          select: (id: string) => { if (!cancelled) latest.current.onSelect(id); },
          ready: () => { if (!cancelled) { clearTimeout(timeout); setStatus("Map ready. Check each place’s source and data status."); } },
          error: () => { if (!cancelled) { clearTimeout(timeout); setStatus("Some map data could not load. Try another basemap or use the place list."); } },
        };
        // Import only the renderer selected for this development comparison.
        const renderer = props.engine === "leaflet"
          ? await import("@/src/lib/travel-planner/leaflet-renderer")
          : await import("@/src/lib/travel-planner/maplibre-renderer");
        if (cancelled || !container.current) return;
        instance = "createLeafletMap" in renderer
          ? await renderer.createLeafletMap(container.current, props.basemap, callbacks)
          : await renderer.createVectorMap(container.current, callbacks);
        if (cancelled) { instance.destroy(); return; }
        handle.current = instance;
        instance.features(latest.current.features, latest.current.selectedId);
        instance.position(latest.current.position);
        instance.itinerary(latest.current.stops, latest.current.sketch);
        instance.routes(latest.current.routes, latest.current.selectedRouteId);
        if (view) instance.view(view);
        else if (latest.current.fitPoints?.length) instance.fit(latest.current.fitPoints);
        else if (latest.current.focus) instance.focus(latest.current.focus);
      } catch {
        if (!cancelled) {
          clearTimeout(timeout);
          setStatus("The map could not start. Try Leaflet or use the place list below.");
        }
      }
    }
    void initialize();
    return () => { cancelled = true; clearTimeout(timeout); handle.current = null; instance?.destroy(); };
  }, [props.engine, props.basemap]);

  useEffect(() => { handle.current?.features(props.features, props.selectedId); }, [props.features, props.selectedId]);
  useEffect(() => { handle.current?.routes(props.routes, props.selectedRouteId); }, [props.routes, props.selectedRouteId]);
  useEffect(() => { handle.current?.position(props.position); }, [props.position]);
  useEffect(() => { if (props.focus) handle.current?.focus(props.focus); }, [props.focus]);
  useEffect(() => { handle.current?.itinerary(props.stops, props.sketch); }, [props.stops, props.sketch, props.selectedId]);
  useEffect(() => { if (props.fitPoints?.length) handle.current?.fit(props.fitPoints); }, [props.fitPoints]);

  return (
    <div className={styles.mapFrame}>
      <a href="#planner-panel-content" onClick={props.onSkip} className={styles.skipMap}>Skip map to planner panel</a>
      <div ref={container} className={styles.map} role="region" aria-label="Norway discovery map. Source-labelled places and approximate route stops." />
      <p className={styles.mapStatus} role="status">{status}</p>
    </div>
  );
}
