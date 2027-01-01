"use client";
import { useEffect, useRef, useState, type Dispatch } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowDownUp, Ellipsis, MapPin, Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";
import type { DraftAction, DraftState } from "@/src/lib/travel-planner/draft";
import { placeStatus } from "@/src/lib/travel-planner/places";
import type { PlannerFeature } from "@/src/lib/travel-planner/types";
import { displayPlaceName, geographicFacts, placeTypeLabel } from "@/src/lib/travel-planner/presentation";
import styles from "./TravelPlanner.module.css";
import { PlannerWeather } from "./PlannerWeather";

export function ItineraryPanel({ draft, dispatch, onSearch, onSelect, onLocate, selectedId, onMessage, corridor, onCorridor, radius, hasRoadRoute }: {
  draft: DraftState; dispatch: Dispatch<DraftAction>; onSearch: (target: string) => void;
  onSelect: (place: PlannerFeature) => void; onLocate: (place: PlannerFeature) => void;
  selectedId: string | null; onMessage: (message: string) => void;
  corridor: boolean; onCorridor: (value: boolean) => void; radius: number; hasRoadRoute: boolean;
}) {
  const [editing, setEditing] = useState<{ id: string; label: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const editingId = editing?.id;
  useEffect(() => { if (editingId) input.current?.focus(); }, [editingId]);
  function headingFocus() { requestAnimationFrame(() => document.getElementById("itinerary-heading")?.focus({ preventScroll: true })); }
  function remove(id: string) { dispatch({ type: "remove", id }); onMessage("Stop removed. Undo can restore it."); headingFocus(); }
  return <section className={styles.draft} aria-labelledby="itinerary-heading">
    <div className={styles.panelHeading}><h3 id="itinerary-heading" tabIndex={-1}>Your route</h3><span>{draft.stops.length}/8 stops</span></div>
    <p>The first stop is your start; the last is your destination. This draft is not saved and is cleared when you reload.</p>
    <div className={styles.draftActions}>
      <button type="button" onClick={() => onSearch("origin")}>Start</button>
      <button type="button" disabled={!draft.stops.length} onClick={() => onSearch("destination")}>Destination</button>
      <button type="button" disabled={draft.stops.length >= 8} onClick={() => onSearch("via")}><Plus size={15} aria-hidden="true" />Add stop</button>
      <button type="button" title="Undo last route change" aria-label="Undo" disabled={!draft.history.length} onClick={() => dispatch({ type: "undo" })}><RotateCcw size={16} aria-hidden="true" /></button>
      <button type="button" title="Reverse route" aria-label="Reverse route" disabled={draft.stops.length < 2} onClick={() => dispatch({ type: "reverse" })}><ArrowDownUp size={16} aria-hidden="true" /></button>
      <button type="button" title="Clear route (undo available)" aria-label="Clear route" disabled={!draft.stops.length} onClick={() => dispatch({ type: "clear" })}><Trash2 size={16} aria-hidden="true" /></button>
    </div>
    <ol className={styles.stopList}>{draft.stops.map((stop, index) => <li key={stop.id} data-stop-id={stop.id} data-selected={selectedId === stop.place.id}>
      <span className={styles.stopNumber}>{index + 1}</span>
      <div className={styles.stopBody}><small>{index === 0 ? "Start" : index === draft.stops.length - 1 ? "Destination" : "Stop"} · {placeStatus(stop.place)}</small>
        <button type="button" className={styles.stopLabel} aria-pressed={selectedId === stop.place.id} onClick={() => onSelect(stop.place)}>{stop.label}</button>
      </div>
      <div className={styles.stopTools}>
        <button type="button" title={`Show stop ${index + 1} on map`} aria-label={`Show stop ${index + 1} on map`} onClick={() => onLocate(stop.place)}><MapPin size={15} aria-hidden="true" /></button>
        <button type="button" title={`Move stop ${index + 1} up`} disabled={index === 0} onClick={() => dispatch({ type: "move", id: stop.id, direction: -1 })} aria-label={`Move stop ${index + 1} up`}><ArrowUp size={15} aria-hidden="true" /></button>
        <button type="button" title={`Move stop ${index + 1} down`} disabled={index === draft.stops.length - 1} onClick={() => dispatch({ type: "move", id: stop.id, direction: 1 })} aria-label={`Move stop ${index + 1} down`}><ArrowDown size={15} aria-hidden="true" /></button>
        <details className={styles.stopMore}><summary title={`Edit stop ${index + 1}`} aria-label={`Edit stop ${index + 1}`}><Ellipsis size={17} aria-hidden="true" /></summary><div>
          <button type="button" onClick={(event) => { event.currentTarget.closest("details")?.removeAttribute("open"); setEditing({ id: stop.id, label: stop.label }); }} aria-label={`Rename stop ${index + 1}`}><Pencil size={14} aria-hidden="true" />Rename</button>
          <button type="button" onClick={(event) => { event.currentTarget.closest("details")?.removeAttribute("open"); onSearch(`replace:${stop.id}`); }} aria-label={`Change place for stop ${index + 1}`}>Change place</button>
        </div></details>
        <button type="button" title={`Remove stop ${index + 1}`} onClick={() => remove(stop.id)} aria-label={`Remove stop ${index + 1}`}><X size={15} aria-hidden="true" /></button>
      </div>
      {editing?.id === stop.id ? <form className={styles.stopEdit} onSubmit={(event) => { event.preventDefault(); dispatch({ type: "label", id: stop.id, label: editing.label }); setEditing(null); headingFocus(); }}>
        <label>Stop name<input ref={input} maxLength={80} value={editing.label} onChange={(event) => setEditing({ id: stop.id, label: event.target.value })} /></label>
        <button type="submit" disabled={!editing.label.trim()}>Save name</button><button type="button" onClick={() => { setEditing(null); headingFocus(); }}>Cancel edit</button>
      </form> : null}
    </li>)}</ol>
    {!hasRoadRoute ? <details className={styles.corridorBox}><summary>Route details and nearby places</summary>
      <label><input type="checkbox" checked={corridor} disabled={draft.stops.length < 2} onChange={(event) => onCorridor(event.target.checked)} /> Show a straight-line preview</label>
      <p>Find places within {radius} km of straight lines joining your stops. This is not a road route. Extra driving distance and travel time are unavailable.</p>
      <p id="road-route-status">Road routing is not available yet. No driving route, distance or travel time has been calculated.</p>
    </details> : null}
  </section>;
}

export function PlaceDetails({ place, outside, repeated, allowRepeat, onRepeat, onAdd, onClose, full }: { place: PlannerFeature; outside: boolean; repeated: boolean; allowRepeat: boolean; onRepeat: (value: boolean) => void; onAdd: () => void; onClose: () => void; full: boolean }) {
  const hiking = place.category === "hiking", geography = hiking || place.category === "nature" || !!place.geometry;
  const imported = !!place.source;
  return <section className={styles.detail} aria-labelledby="selected-feature">
    <div className={styles.detailHeading}><span className={styles.badge}>{imported ? placeTypeLabel(place) : placeStatus(place)}</span><button type="button" aria-label="Close place details" onClick={onClose}><X size={16} aria-hidden="true" /></button></div>
    <h3 id="selected-feature">{displayPlaceName(place)}</h3>
    {!imported ? <p>{place.description}</p> : null}
    <GeographicDetails place={place} />
    {geography ? <p>Mapped geography does not establish safety, accessibility, legal access or seasonal conditions. Check current conditions and permission locally.</p> : null}
    {place.kind === "Drinking water point" ? <p>Current water quality has not been tested.</p> : null}
    {outside ? <p className={styles.outside}>Not shown by the current filters. Your selection is kept.</p> : null}
    {!hiking && !geography && place.category !== "places" ? <p>Opening hours, prices and live availability are unavailable.</p> : null}
    {repeated ? <label><input type="checkbox" checked={allowRepeat} onChange={(event) => onRepeat(event.target.checked)} /> Allow another visit to this place</label> : null}
    <button type="button" disabled={full} onClick={onAdd}>Add to route</button>
    {place.source ? <>
      <p className={styles.sourceCredit}><a href={place.source.url} target="_blank" rel="noreferrer">{place.source.provider === "kartverket-ssr" ? "© Kartverket / SSR" : "© OpenStreetMap contributors"}</a> · <a href={place.source.licenceUrl} target="_blank" rel="noreferrer">{place.source.licence}</a></p>
      <details key={place.id} className={styles.sourceQuality}><summary>Source &amp; data quality</summary>
        <p>{placeStatus(place)} · {place.source.id}</p>
        <p>{place.verification === "sample-corroborated" ? "Sample corroborated: " + place.verificationNote : "Imported source record; not individually verified."}</p>
        <p>{place.description}</p>
        <p>Source updated: {place.source.updatedAt?.slice(0, 10) ?? "not supplied"}. Retrieved: {place.source.retrievedAt.slice(0, 10)}.</p>
        <p>Position: {place.coordinates[1].toFixed(5)}, {place.coordinates[0].toFixed(5)}. Reference points may not mark entrances.</p>
        {place.attributes?.elevationMeters !== undefined && ["hiking", "nature", "viewpoints"].includes(place.category) ? <p>Elevation is a source value, not an elevation profile.</p> : null}
        {place.geometry ? <p>Length is estimated from the supplied line geometry{place.description.includes("Simplified") ? ", simplified by the original import" : ""}. It is not a complete hike or a road distance.</p> : null}
        {!geography ? <p>{place.access ? `Mapped access: ${place.access}. ` : ""}Current permission and operating status are not verified. A source edit date is not a site inspection.</p> : place.access ? <p>Mapped access: {place.access}.</p> : null}
        {place.otherSources?.map((s) => <p key={`${s.provider}:${s.id}`}><a href={s.url} target="_blank" rel="noreferrer">Additional source: {s.provider} · {s.id}</a> · <a href={s.licenceUrl} target="_blank" rel="noreferrer">{s.licence}</a></p>)}
      </details>
    </> : null}
    <PlannerWeather key={`${place.id}:${place.coordinates.join(",")}`} place={place} />
  </section>;
}

function GeographicDetails({ place }: { place: PlannerFeature }) {
  const facts = geographicFacts(place);
  return facts.length ? <><dl className={styles.detailFacts}>{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>{place.geometry ? <p>Geometry estimate · not a complete hike.</p> : null}</> : null;
}

export function ScenicPanel({ hasStops, onImport }: { hasStops: boolean; onImport: (append: boolean) => void }) {
  const [pending, setPending] = useState(false);
  return <section className={styles.scenic}><p className={styles.eyebrow}>ORIGINAL TRIPS NORWAY JOURNEY</p><h3>Follow the Helgeland coast</h3><p>Brønnøysund · Sandnessjøen · Nesna · Bodø. Suggested stops from our published guide, with approximate locations. Check ferry times when planning. This suggestion does not include a calculated road route or travel time.</p><Link href="/routes/helgeland-coast-road-trip">Read the published journey →</Link>{pending ? <div role="group" aria-label="Add journey to route"><p>Your route already has stops. Choose how to add this journey:</p><button type="button" onClick={() => onImport(false)}>Replace route</button><button type="button" onClick={() => onImport(true)}>Add missing stops</button><button type="button" onClick={() => setPending(false)}>Cancel import</button></div> : <button type="button" onClick={() => hasStops ? setPending(true) : onImport(false)}>Customize this journey</button>}</section>;
}

export function AssistPanel() {
  return <section className={styles.assist}><details><summary>Travel assistance · use when safely stopped</summary><p>Travel assistance, not turn-by-turn navigation. Use controls only when safely stopped. Nearby discovery uses downloaded records around your latest GPS fix, independently of the map area or route corridor. Following is optional.</p><details><summary>Other travel information</summary><dl><dt>Ferry departures</dt><dd>Unavailable in planner · <Link href="/guides/norway-ferry-guide-for-tourists#live-ferry-departures">use the existing ferry guide</Link></dd><dt>Traffic / road closures</dt><dd>Unavailable · <a href="https://www.vegvesen.no/trafikk" target="_blank" rel="noreferrer">official traffic service</a></dd><dt>Weather / hazards</dt><dd>Optional MET forecast and warning panels are available on selected places and route stops. No automatic GPS weather or inference of safe roads.</dd></dl></details></details></section>;
}
