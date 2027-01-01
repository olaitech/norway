"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Info, LocateFixed, MapPin, Navigation, Pause, Square } from "lucide-react";
import type { usePlannerLocation } from "./usePlannerLocation";
import { lowAccuracyMeters } from "@/src/lib/travel-planner/location";
import styles from "./TravelPlanner.module.css";

export function PlannerLocationControls({ location, prompt, following, nearby, radius, detailsContainer, onReveal, onEnable, onContinue, onRequest, onShow, onFollow, onStopFollowing, onStop, onNearby, onRadius }: {
  location: ReturnType<typeof usePlannerLocation>; prompt: boolean; following: boolean; nearby: boolean; radius: number;
  detailsContainer: HTMLDivElement | null; onReveal: () => void;
  onEnable: () => void; onContinue: () => void; onRequest: () => void; onShow: () => void; onFollow: () => void; onStopFollowing: () => void; onStop: () => void; onNearby: () => void; onRadius: (radius: number) => void;
}) {
  const enable = useRef<HTMLButtonElement>(null);
  const detail = useRef<HTMLElement>(null);
  const privacy = useRef<HTMLDetailsElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px), (max-height: 600px)");
    const update = () => setCompact(query.matches);
    update(); query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!prompt) return;
    if (compact) detailsContainer?.closest<HTMLElement>("[data-workspace-scroll]")?.scrollTo({ top: 0 });
    enable.current?.focus({ preventScroll: compact });
  }, [prompt, compact, detailsContainer]);
  const healthy = location.active && location.position && location.fresh && location.position.accuracy <= lowAccuracyMeters;
  const summary = healthy ? "Location on." : location.active ? !location.position ? "Waiting for location." : !location.fresh ? "Position stale." : "Low accuracy." : location.permission === "denied" ? "Location permission denied." : location.status.includes("permission") ? "Location permission changed." : location.status.includes("hidden") ? "Location paused." : location.status.includes("unavailable") || location.status.includes("timed out") ? "Location unavailable." : location.status.includes("stopped") ? "Location stopped." : "Location off.";
  function reveal() {
    onReveal();
    requestAnimationFrame(() => {
      if (!prompt && privacy.current) privacy.current.open = true;
      const heading = privacy.current?.querySelector("summary");
      const target = prompt ? enable.current : heading;
      const anchor = prompt ? detail.current : heading;
      const scroller = detailsContainer?.closest<HTMLElement>("[data-workspace-scroll]");
      if (scroller && anchor) scroller.scrollTop += anchor.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
      target?.focus({ preventScroll: true });
    });
  }
  const permission = prompt ? <>
      <p id="location-explanation">Enable location access to see your position and discover interesting places and useful services nearby.</p>
      <div className={styles.locationActions}><button ref={enable} type="button" onClick={onEnable} aria-describedby="location-explanation">Enable location</button><button type="button" onClick={onContinue}>Continue without location</button></div>
    </> : null;
  const accuracy = location.position ? <p>Accuracy about {Math.round(location.position.accuracy)} m · Last update <time dateTime={new Date(location.position.updatedAt!).toISOString()}>{new Date(location.position.updatedAt!).toLocaleTimeString()}</time>{location.position.heading !== undefined ? ` · Heading ${Math.round(location.position.heading)}°` : ""}</p> : null;
  const secondary = <section ref={detail} tabIndex={-1} className={compact ? styles.locationInformation : undefined} aria-label="Location information">
    {compact ? permission : null}
    {compact && !healthy ? <p>{location.status}</p> : null}
    {location.permission === "denied" ? <p>To re-enable location, open this site’s location permission in your browser settings, allow access, then choose Enable location. If dismissed, choose Enable location again. You can keep planning without it.</p> : null}
    {!compact ? accuracy : null}
    <details ref={privacy}><summary>Location privacy and safe use</summary>
      {compact ? accuracy : null}
      <p>Follow me preserves your zoom. Moving the map, choosing a place or fitting a route pauses following; choose Follow me to resume. Latest fix in memory only; no location history. No POI, routing or weather API is called by GPS movement. Intentionally centring or following the map may load map tiles for the viewed area. Location stops when this page is hidden; enable it again on return. No background tracking or turn-by-turn navigation. Use these controls only when safely stopped.</p>
    </details>
  </section>;
  return <section className={styles.locationControls} data-compact={compact} aria-label="Location and nearby discovery">
    {prompt && !compact ? permission : null}
    {!prompt ? <>
      <div className={styles.locationActions}>
        {!location.active ? <button type="button" aria-label="Enable location" data-short-label="Enable" title="Enable location" onClick={onRequest}><LocateFixed aria-hidden="true" size={19} /><span>Enable location</span></button> : <button type="button" aria-label="Stop location" data-short-label="Stop" title="Stop location" onClick={onStop}><Square aria-hidden="true" size={18} /><span>Stop location</span></button>}
        <button type="button" aria-label="Show my location" data-short-label="Locate" title="Show my location" onClick={onShow}><LocateFixed aria-hidden="true" size={19} /><span>Show my location</span></button>
        {following ? <button type="button" aria-label="Stop following" data-short-label="Pause" title="Stop following" onClick={onStopFollowing}><Pause aria-hidden="true" size={19} /><span>Stop following</span></button> : <button type="button" aria-label="Follow me" data-short-label="Follow" title="Follow me" onClick={onFollow} disabled={location.active && (!location.fresh || (location.position?.accuracy ?? Infinity) > lowAccuracyMeters)}><Navigation aria-hidden="true" size={19} /><span>Follow me</span></button>}
        {!nearby ? <button type="button" aria-label="Nearby places" data-short-label="Nearby" title="Nearby places" onClick={onNearby}><MapPin aria-hidden="true" size={19} /><span>Nearby places</span></button> : null}
        <label><span>Nearby radius</span><select aria-label="Nearby radius" value={radius} onChange={(event) => onRadius(Number(event.target.value))}>{[1, 5, 15, 25].map((value) => <option key={value} value={value}>{value} km</option>)}</select></label>
        {compact ? <button type="button" aria-label="Location details" data-short-label="Info" title="Location details, accuracy and privacy" onClick={reveal}><Info aria-hidden="true" size={19} /></button> : null}
      </div>
    </> : compact ? <button type="button" aria-label="Location details" onClick={reveal}><Info size={19} aria-hidden="true" />Location permission</button> : null}
    <p role="status">{compact ? summary : healthy ? "Location on." : location.status} {following ? "Following. Pan to pause." : compact ? location.active ? "Following paused." : "" : "Following off or paused."}</p>
    {compact && detailsContainer ? createPortal(secondary, detailsContainer) : !compact ? secondary : null}
  </section>;
}
