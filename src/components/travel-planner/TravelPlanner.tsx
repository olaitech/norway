"use client";
import { useEffect, useState, type ReactNode } from "react";
import type { MapEngine } from "@/src/lib/travel-planner/basemaps";
import { previewEngineFromHash } from "@/src/lib/travel-planner/comparison";
import { PlannerWorkspace } from "./PlannerWorkspace";
import styles from "./TravelPlanner.module.css";

export function TravelPlanner({ legacy }: { legacy: ReactNode }) {
  const [showLegacy, setShowLegacy] = useState(false);
  const [engine, setEngine] = useState<MapEngine | null>(null);
  useEffect(() => {
    const readEngine = () => setEngine((current) => previewEngineFromHash(window.location.hash) ?? current ?? "leaflet");
    readEngine();
    window.addEventListener("hashchange", readEngine);
    return () => window.removeEventListener("hashchange", readEngine);
  }, []);
  function changeEngine(next: MapEngine) {
    setEngine(next);
    window.history.replaceState(null, "", `#planner-engine=${next}`);
  }
  return <>
    <div className={styles.previewBar}><span>Local development · free planner · never enabled in production</span><a id="planner-page-return" href="#planner-workspace">Open working map</a><button type="button" onClick={() => setShowLegacy(!showLegacy)}>{showLegacy ? "Return to planner preview" : "Show existing map"}</button></div>
    {showLegacy ? legacy : engine ? <PlannerWorkspace engine={engine} onEngineChange={changeEngine} /> : <p role="status">Preparing local planner…</p>}
  </>;
}
