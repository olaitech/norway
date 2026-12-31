"use client";
import { routeCredits, routePoints } from "@/src/lib/travel-planner/road-route";
import type { Coordinates } from "@/src/lib/travel-planner/types";
import type { useRoadRouting } from "./useRoadRouting";
import styles from "./TravelPlanner.module.css";

export function RoadRoutePanel({ routing, corridor, onCorridor, onFit }: { routing: ReturnType<typeof useRoadRouting>; corridor: boolean; onCorridor: (value: boolean) => void; onFit: (points: Coordinates[]) => void }) {
  const route = routing.selected, credits = routeCredits[routing.capability.provider];
  return <section className={styles.draft} aria-labelledby="road-route-heading">
    <h3 id="road-route-heading">Driving route</h3>
    <p>{credits.name}</p><p role="status" id="road-routing-message">{routing.message}</p>
    <button type="button" disabled={!routing.canCalculate} onClick={routing.calculate} aria-describedby="road-routing-message">Update road route</button>
    {routing.capability.enabled ? <label><input type="checkbox" checked={routing.automatic} onChange={(event) => routing.setAutomatic(event.target.checked)} /> Update when stops change</label> : null}
    {route ? <>
      {route.provenance === "synthetic-test" ? <p className={styles.outside}><strong>TEST RESPONSE — synthetic geometry and estimates. Not a real driving route.</strong></p> : null}
      <div role="group" aria-label="Available driving routes">{routing.routes.map((item, index) => <button key={item.id} type="button" aria-pressed={item.id === route.id} onClick={() => routing.select(item.id)}>{index === 0 ? "Primary route" : `Alternative ${index}`}</button>)}</div>
      <p><strong>{route.distanceMeters === null ? "Distance unavailable" : `${(route.distanceMeters / 1000).toFixed(1)} km`}</strong> · {route.durationSeconds === null ? "Travel time unavailable" : `Estimated travel time: ${Math.round(route.durationSeconds / 60)} min`}</p>
      {route.drivingSeconds !== null ? <p>Provider driving estimate: {Math.round(route.drivingSeconds / 60)} min. This is not a guaranteed arrival time.</p> : null}
      <p>{route.ferryCount === null ? "Ferry count is not supplied." : `Provider-reported ferries: ${route.ferryCount}.`} Ferry sailing/waiting times, stops and live traffic are not independently verified. Dashed sections indicate provider-marked ferry/shuttle segments where available; unclassified sections stay solid.</p>
      <p><a href={routeCredits[route.provider].url} target="_blank" rel="noreferrer">{routeCredits[route.provider].attribution} · {routeCredits[route.provider].licence}</a>. Retrieved: {new Date(route.retrievedAt).toISOString().replace("T", " ").slice(0, 19)} UTC.</p>
      <button type="button" onClick={() => onFit(routePoints(route))}>Show full driving route</button>
      <label><input type="checkbox" checked={corridor} onChange={(event) => onCorridor(event.target.checked)} /> Find places along this road route</label>
      <p>Discovery measures geographic distance to this route’s geometry, including crossings. Extra driving distance, access roads and detour time have not been calculated.</p>
      <details><summary>Route segments</summary><p>Provider geometry parts, not day-by-day planning. Showing up to 50 parts.</p><ul>{route.parts.slice(0, 50).map((part, index) => <li key={index}><button type="button" onClick={() => onFit(part.coordinates)}>Show {part.label.toLowerCase()} · {part.mode === "ferry" ? "ferry / shuttle" : part.mode === "road" ? "road" : "type not supplied"}</button></li>)}</ul></details>
    </> : null}
    <p>Reference points may not be road entrances. No turn-by-turn navigation, current safety guarantee or toll-price estimate is supplied. Route results may be reused for up to five minutes; check their retrieval time. Route data and requests stay out of persistent browser storage.</p>
  </section>;
}
