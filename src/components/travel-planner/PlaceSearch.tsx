"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { placeStatus, searchPlaces } from "@/src/lib/travel-planner/places";
import { deduplicatePlaces, matchPlaces, normalizedName } from "@/src/lib/travel-planner/geographic";
import { searchOfficialPlaces } from "@/src/lib/travel-planner/search-client";
import type { PlannerFeature } from "@/src/lib/travel-planner/types";
import { displayPlaceName } from "@/src/lib/travel-planner/presentation";
import styles from "./TravelPlanner.module.css";

export function PlaceSearch({ onChoose, target, resultContainer, onSearchStart, fixtures, places }: { onChoose: (place: PlannerFeature) => void; target: string; resultContainer: HTMLElement | null; onSearchStart: () => void; fixtures: boolean; places: PlannerFeature[] }) {
  const [text, setText] = useState("");
  const [requestedShort, setRequestedShort] = useState("");
  const [remote, setRemote] = useState<{ query: string; features: PlannerFeature[]; error?: string } | null>(null);
  const input = useRef<HTMLInputElement>(null), query = text.trim();
  useEffect(() => {
    if (fixtures || !query || query.length < 3 && requestedShort !== query) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void searchOfficialPlaces(query, controller.signal).then((features) => { if (!controller.signal.aborted) setRemote({ query, features }); }).catch((error) => { if (!controller.signal.aborted) setRemote({ query, features: [], error: error instanceof Error ? error.message : "Search is unavailable." }); });
    }, 500);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [fixtures, query, requestedShort]);
  function choose(place: PlannerFeature) { onChoose(place); setText(""); setRequestedShort(""); input.current?.focus(); }
  const results = fixtures ? searchPlaces(query) : deduplicatePlaces([...matchPlaces(places, query), ...(remote?.query === query ? remote.features : [])]).sort((a, b) => { const score = (place: PlannerFeature) => (normalizedName(place.name) === normalizedName(query) ? 2 : 0) + (place.provenance === "kartverket-ssr" ? 1 : 0); return score(b) - score(a); }).slice(0, 12);
  const pending = !fixtures && query.length >= 3 && remote?.query !== query;
  const error = remote?.query === query ? remote.error : undefined;
  return <form className={styles.search} onSubmit={(event) => { event.preventDefault(); if (results[0]) choose(results[0]); else if (!fixtures && query.length < 3) setRequestedShort(query); }}>
    <label htmlFor="planner-place-search">Find a destination or stop <span>· {target}</span></label>
    <div className={styles.searchField}><input ref={input} id="planner-place-search" type="search" maxLength={80} autoComplete="off" value={text} onChange={(event) => { setText(event.target.value); setRequestedShort(""); if (event.target.value.trim()) onSearchStart(); }} onKeyDown={(event) => { if (event.key === "Escape") setText(""); }} placeholder={fixtures ? "Search test places…" : "Try Brønnøysund, Torghatten or Tromsø…"} aria-describedby="planner-search-coverage" aria-controls={query && resultContainer ? "planner-local-matches" : undefined} /><button type="submit" disabled={!query || !results.length && (fixtures || query.length >= 3)}>{results.length ? "Choose first" : "Search"}</button></div>
    <p id="planner-search-coverage">{fixtures ? "Test mode: four approximate references and 11 invented samples." : "Official place names across Norway, plus downloaded pilot places in Helgeland and western Lofoten. Type three letters for suggestions. For short names such as Å, press Enter to search. Locations are reference points, not road entrances."}</p>
    {query && resultContainer ? createPortal(<section id="planner-local-matches" className={styles.searchResults} aria-label="Place search matches">
      <p role="status">{error ?? (pending ? "Searching official place names…" : results.length ? `${results.length} matches. Choose a place or press Enter for the first.` : query.length < 3 && !fixtures && requestedShort !== query ? "Type three letters for suggestions, or press Enter to search this short name." : "No matching places found. Try another spelling.")}</p>
      {!fixtures ? <p>Place names: <a href="https://www.kartverket.no/api-og-data/vilkar-for-bruk" target="_blank" rel="noreferrer">SSR © Kartverket · CC BY 4.0</a>. POIs: OpenStreetMap snapshot. No live opening or availability check.</p> : null}
      <ul aria-label="Place search results">{results.map((place) => <li key={place.id}><button type="button" onClick={() => choose(place)}><strong>{displayPlaceName(place)}</strong><small>{placeStatus(place)}{place.kind ? ` · ${place.kind}` : ""}</small>{place.provenance === "kartverket-ssr" ? <small>{place.description.split(". Official")[0]}</small> : null}</button></li>)}</ul>
    </section>, resultContainer) : null}
  </form>;
}
