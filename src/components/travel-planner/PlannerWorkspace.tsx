"use client";
import { useCallback, useEffect, useMemo, useReducer, useState } from "react";
import { ArrowLeft, Compass, LocateFixed, Maximize, Minimize, PanelLeftClose, PanelLeftOpen, Settings2, SlidersHorizontal, X } from "lucide-react";
import "maplibre-gl/dist/maplibre-gl.css";
import { basemaps, type MapEngine, type RasterBasemap } from "@/src/lib/travel-planner/basemaps";
import { categoryColors, categoryLabels, categoryPaths } from "@/src/lib/travel-planner/category-icons";
import { draftReducer, emptyDraft } from "@/src/lib/travel-planner/draft";
import { distanceKm, distanceToPathKm } from "@/src/lib/travel-planner/geometry";
import { pilotPlaces, placeStatus, searchablePlaces } from "@/src/lib/travel-planner/places";
import { discoverNearby, discoverPlaces, loadDiscoveryData, nearbyNeedsLofoten, needsLofoten } from "@/src/lib/travel-planner/discovery";
import { deduplicatePlaces } from "@/src/lib/travel-planner/geographic";
import { fixtureProvider, pendingProviders, PreviewProviderClient, type Scenario } from "@/src/lib/travel-planner/providers";
import { intersectPilot, pilotBounds } from "@/src/lib/travel-planner/policy";
import { categories, type Category, type Coordinates, type DraftStop, type PlannerFeature, type PlannerSketch, type ProviderQuery, type ProviderResult, type Viewport } from "@/src/lib/travel-planner/types";
import { PlannerMap } from "./PlannerMap";
import { PlaceSearch } from "./PlaceSearch";
import { useRoadRouting } from "./useRoadRouting";
import { RoadRoutePanel } from "./RoadRoutePanel";
import { routeIndex, routePoints, routeCredits } from "@/src/lib/travel-planner/road-route";
import { PlannerNotes } from "./PlannerNotes";
import { TripWeather } from "./PlannerWeather";
import { AssistPanel, ItineraryPanel, PlaceDetails, ScenicPanel } from "./PlannerPanels";
import { usePlannerLocation } from "./usePlannerLocation";
import { PlannerLocationControls } from "./PlannerLocationControls";
import { lowAccuracyMeters } from "@/src/lib/travel-planner/location";
import { useWorkspaceMode } from "./useWorkspaceMode";
import { displayPlaceName } from "@/src/lib/travel-planner/presentation";
import styles from "./TravelPlanner.module.css";

type Mode = "plan" | "explore" | "scenic" | "assist";
const modes: [Mode, string][] = [["plan", "Plan a trip"], ["explore", "Explore"], ["scenic", "Scenic journeys"], ["assist", "On the road"]];
function CategoryIcon({ category }: { category: Category }) { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={categoryPaths[category]} /></svg>; }
function revealNearbyResults() {
  requestAnimationFrame(() => {
    const panel = document.getElementById("planner-panel-content"), results = document.getElementById("planner-results");
    if (panel && results) panel.scrollTop += results.getBoundingClientRect().top - panel.getBoundingClientRect().top;
  });
}

export function PlannerWorkspace({ engine, onEngineChange }: { engine: MapEngine; onEngineChange: (engine: MapEngine) => void }) {
  const { workspaceRef, fullscreen, enter, exit } = useWorkspaceMode();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchContainer, setSearchContainer] = useState<HTMLDivElement | null>(null);
  const [locationFront, setLocationFront] = useState<HTMLDivElement | null>(null);
  const [locationBack, setLocationBack] = useState<HTMLDivElement | null>(null);
  const [hasViewport, setHasViewport] = useState(false);
  const [mode, setMode] = useState<Mode>("explore");
  const [basemap, setBasemap] = useState<RasterBasemap>("kartverket");
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([...categories]);
  const [viewport, setViewport] = useState<Viewport>({ ...pilotBounds, zoom: 8 });
  const [searchedView, setSearchedView] = useState<Viewport | null>(null);
  const [radius, setRadius] = useState(25);
  const [corridor, setCorridor] = useState(false);
  const [roadCorridor, setRoadCorridor] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<PlannerFeature | null>(null);
  const [realData, setRealData] = useState<PlannerFeature[]>([]);
  const [dataError, setDataError] = useState(false);
  const [dataPartial, setDataPartial] = useState(false);
  const [dataHasLofoten, setDataHasLofoten] = useState(false);
  const [failedData, setFailedData] = useState<string[]>([]);
  const [nearbyRadius, setNearbyRadius] = useState(5);
  const [nearbySession, setNearbySession] = useState<number | null>(null);
  const [followingSession, setFollowingSession] = useState<number | null>(null);
  const [locationIntent, setLocationIntent] = useState<"show" | "follow" | "nearby" | null>(null);
  const [locationUsed, setLocationUsed] = useState(false);
  const [locate, setLocate] = useState({ session: -1, revision: 0 });
  const [focus, setFocus] = useState<Coordinates | null>(null);
  const [fitPoints, setFitPoints] = useState<Coordinates[] | null>(null);
  const [draft, dispatch] = useReducer(draftReducer, emptyDraft);
  const [target, setTarget] = useState("explore");
  const [panel, setPanel] = useState<"places" | "itinerary">("places");
  const [expanded, setExpanded] = useState(() => typeof window === "undefined" || !window.matchMedia("(max-width: 767px)").matches);
  const [allowRepeat, setAllowRepeat] = useState(false);
  const [message, setMessage] = useState("Choose a place, or start with an original Helgeland journey.");
  const [dataset, setDataset] = useState("real");
  const [scenario, setScenario] = useState<Scenario>("sample");
  const [refresh, setRefresh] = useState(0);
  const [client] = useState(() => new PreviewProviderClient());
  const [response, setResponse] = useState<{ key: string; result: ProviderResult } | null>(null);
  const location = usePlannerLocation();
  const currentPosition = location.active && location.fresh ? location.position : null;
  const following = followingSession === location.session && !!currentPosition && currentPosition.accuracy <= lowAccuracyMeters;
  const nearbyMode = mode === "assist";
  const nearbyEnabled = nearbySession === location.session && location.active;
  const locationAttention = !!locationIntent || !location.active && location.permission === "denied";
  const pauseFollowing = useCallback(() => setFollowingSession(null), []);
  const roadRouting = useRoadRouting(draft.stops, dataset === "real");
  const roadRoute = roadRouting.selected;
  const proximity = useMemo(() => roadRoute ? routeIndex(roadRoute) : null, [roadRoute]);
  const includeLofoten = needsLofoten(viewport) || draft.stops.some((s) => s.place.region === "lofoten") || !!(nearbyMode && nearbyEnabled && currentPosition && nearbyNeedsLofoten(currentPosition.coordinates, nearbyRadius));
  useEffect(() => {
    let cancelled = false;
    void loadDiscoveryData(includeLofoten).then((data) => { if (!cancelled) { setRealData(data.features); setDataError(!data.features.length); setDataPartial(!!data.failed.length); setFailedData(data.failed); setDataHasLofoten(includeLofoten); } }).catch(() => { if (!cancelled) { setDataError(true); setFailedData(["helgeland-osm", "helgeland-expansion", "lofoten-osm"]); } });
    return () => { cancelled = true; };
  }, [refresh, includeLofoten]);
  const realPool = useMemo(() => deduplicatePlaces([...realData, ...draft.stops.filter((stop) => stop.place.provenance === "kartverket-ssr").map((stop) => stop.place), ...(selectedRecord?.provenance === "kartverket-ssr" ? [selectedRecord] : [])]), [realData, draft.stops, selectedRecord]);
  const placeRegistry = useMemo(() => new Map([...searchablePlaces, ...realPool, ...(selectedRecord ? [selectedRecord] : []), ...draft.stops.map((stop) => stop.place)].map((place) => [place.id, place])), [realPool, selectedRecord, draft.stops]);
  const onViewport = useCallback((view: Viewport) => { setViewport(view); setHasViewport(true); setSearchedView((current) => current ?? view); }, []);
  const path = useMemo(() => draft.stops.map((stop) => stop.place.coordinates), [draft.stops]);
  const sketch: PlannerSketch | null = useMemo(() => corridor && !roadRoute && path.length >= 2 ? { coordinates: path, status: "schematic" } : null, [corridor, path, roadRoute]);
  const query: ProviderQuery | null = useMemo(() => {
    const view = dataset === "real" ? viewport : searchedView ?? { ...pilotBounds, zoom: 8 };
    const bounds = dataset === "real" ? { west: Math.max(-180, view.west), east: Math.min(180, view.east), south: Math.max(-85, view.south), north: Math.min(85, view.north) } : sketch ? pilotBounds : intersectPilot(view);
    if (!bounds || bounds.west >= bounds.east || bounds.south >= bounds.north) return null;
    return { bounds, zoom: Math.min(20, Math.max(0, view.zoom)), categories: selectedCategories,
      ...(sketch ? { corridor: { ...sketch, radiusKm: radius } } : view.zoom >= 9 || dataset !== "real" ? { area: { center: [(bounds.west + bounds.east) / 2, (bounds.south + bounds.north) / 2] as Coordinates, radiusKm: radius } } : {}) };
  }, [searchedView, selectedCategories, sketch, radius, dataset, viewport]);
  const key = JSON.stringify([query, dataset, scenario, refresh]);
  useEffect(() => {
    if (!query || dataset === "real") return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      const provider = dataset === "fixtures" ? fixtureProvider(scenario) : pendingProviders.find((candidate) => candidate.id === dataset)!;
      void client.query(provider, query, controller.signal).then((result) => { if (!controller.signal.aborted) setResponse({ key, result }); }).catch(() => { if (!controller.signal.aborted) setResponse({ key, result: { status: "error", features: [], source: "Preview", message: "Sample query failed. Retry or use the existing map." } }); });
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [client, dataset, scenario, query, key]);
  const offlineResult = useMemo(() => {
    if (dataset !== "real" || !query) return null;
    if (dataError) return { status: "error" as const, features: [], source: "Downloaded data", message: "The downloaded places could not load. Official search is still available; reload to retry the download." };
    if (!realData.length) return null;
    if (roadCorridor && proximity) {
      // Filter before the 150-item display cap; a dense unrelated area must not hide route matches.
      const nearby = realPool.filter((place) => proximity(place.coordinates, radius) !== null);
      const found = discoverPlaces(nearby, { ...query, zoom: Math.max(12, query.zoom), bounds: { west: -10, east: 33, south: 57, north: 82 }, area: undefined, corridor: undefined });
      return { ...found, message: `${found.message} Distance is to the selected road geometry; extra driving distance and time are unavailable.` };
    }
    return discoverPlaces(realPool, query);
  }, [dataset, query, realData.length, realPool, dataError, roadCorridor, proximity, radius]);
  const nearbyResult = useMemo(() => nearbyMode && nearbyEnabled && currentPosition && (realData.length || dataError) && (!includeLofoten || dataHasLofoten || dataError) ? discoverNearby(realData, currentPosition.coordinates, nearbyRadius, selectedCategories, failedData) : null, [nearbyMode, nearbyEnabled, currentPosition, realData, nearbyRadius, selectedCategories, failedData, dataError, includeLofoten, dataHasLofoten]);
  const result = nearbyMode ? nearbyResult : dataset === "real" ? offlineResult : response?.key === key ? response.result : null;
  const features = useMemo(() => result?.status === "ready" ? result.features : [], [result]);
  const selected = selectedId ? placeRegistry.get(selectedId) : undefined;
  const outside = !!selected && !features.some((place) => place.id === selected.id);
  const mapMoved = searchedView && JSON.stringify(viewport) !== JSON.stringify(searchedView);
  const selectPlace = useCallback((place: PlannerFeature, moveMap: boolean, nextPanel: "places" | "itinerary" = "places") => {
    setFollowingSession(null);
    setSelectedId(place.id); setSelectedRecord(place); setAllowRepeat(false); setExpanded(true); setPanel(nextPanel); setSettingsOpen(false); setCategoriesOpen(false);
    if (nextPanel === "places") requestAnimationFrame(() => document.getElementById("planner-panel-content")?.scrollTo({ top: 0 }));
    if (moveMap) { setFitPoints(null); setFocus([...place.coordinates]); }
  }, []);
  const selectFromMap = useCallback((id: string) => { const place = placeRegistry.get(id); if (place) selectPlace(place, false); }, [selectPlace, placeRegistry]);
  function addPlace(place: PlannerFeature, action = "via") {
    if (draft.stops.length >= 8 && !action.startsWith("replace:") && action !== "origin" && action !== "destination") { setMessage("Your route can have up to eight stops. Remove a stop first."); return; }
    const stop: DraftStop = { id: crypto.randomUUID(), place, label: place.name };
    if (action.startsWith("replace:")) dispatch({ type: "replace", id: action.slice(8), place });
    else if (action === "origin") { if (draft.stops.length) dispatch({ type: "replace", id: draft.stops[0].id, place }); else dispatch({ type: "add", stop }); }
    else if (action === "destination") {
      if (!draft.stops.length) { setMessage("Choose a start first, then a destination."); return; }
      if (draft.stops.length === 1) dispatch({ type: "add", stop }); else dispatch({ type: "replace", id: draft.stops.at(-1)!.id, place });
    } else {
      if (draft.stops.some((item) => item.place.id === place.id) && !allowRepeat) { selectPlace(place, false); setMessage("This place is already in your route. Choose Allow another visit to add it again."); return; }
      dispatch({ type: "add", stop, at: draft.stops.length < 2 ? draft.stops.length : draft.stops.length - 1 });
    }
    setSelectedId(place.id); setSelectedRecord(place); setTarget("explore"); setPanel("itinerary"); setExpanded(true); setAllowRepeat(false); setMessage("Stops updated. Use the driving route panel for estimates. Extra driving distances are not available.");
  }
  function chooseSearch(place: PlannerFeature) { if (target === "explore") { selectPlace(place, false); setMessage(`${place.name}: ${placeStatus(place).toLowerCase()}. Use Show on map to recenter.`); } else addPlace(place, target); }
  function searchFor(action: string) { if (nearbyMode) { setMode("plan"); pauseFollowing(); } setTarget(action); requestAnimationFrame(() => document.getElementById("planner-place-search")?.focus()); }
  function requestLocation(intent: "show" | "follow" | "nearby") {
    if (!location.active || !location.fresh) { setLocationIntent(intent); setExpanded(true); return; }
    if (intent === "nearby") { setDataset("real"); setNearbySession(location.session); setMode("assist"); setPanel("places"); setExpanded(true); revealNearbyResults(); }
    else {
      setFollowingSession(intent === "follow" ? location.session : null);
      setFocus(null); setFitPoints(null); setLocate((value) => ({ session: location.session, revision: value.revision + 1 }));
    }
  }
  function enableLocation() {
    setLocationUsed(true);
    const token = location.start();
    if (token !== null) {
      setNearbySession(locationIntent === "nearby" ? token : null);
      if (locationIntent === "nearby") { setDataset("real"); setMode("assist"); setPanel("places"); setExpanded(true); revealNearbyResults(); }
      setFollowingSession(locationIntent === "follow" ? token : null);
      if (locationIntent === "show" || locationIntent === "follow") { setFocus(null); setFitPoints(null); setLocate((value) => ({ session: token, revision: value.revision + 1 })); }
    }
    setLocationIntent(null);
  }
  function stopLocation() { location.stop(); setNearbySession(null); setFollowingSession(null); setLocationIntent(null); }
  function fitMap(points: Coordinates[]) { pauseFollowing(); setFocus(null); setFitPoints(points); }
  function changeMode(next: Mode) {
    setMode(next); setPanel(next === "plan" ? "itinerary" : "places"); setExpanded(true); setTarget(next === "plan" ? !draft.stops.length ? "origin" : draft.stops.length === 1 ? "destination" : "via" : "explore");
    if (next === "assist") { setDataset("real"); requestLocation("nearby"); } else { setLocationIntent(null); pauseFollowing(); }
  }
  function loadJourney(append: boolean) {
    pauseFollowing();
    const references = pilotPlaces.map((place) => dataset === "real" ? realData.find((candidate) => candidate.provenance === "kartverket-ssr" && candidate.name === place.name) ?? place : place);
    const stops = references.map((place) => ({ id: crypto.randomUUID(), place, label: place.name }));
    const existing = new Set(append ? draft.stops.map((stop) => stop.place.id) : []);
    const count = (append ? draft.stops.length : 0) + stops.filter((stop) => !existing.has(stop.place.id)).length;
    if (count > 8) { setMessage("Adding this journey would exceed eight stops. Replace the draft or remove stops first."); return; }
    dispatch({ type: "import", stops, append }); setMode("plan"); setPanel("itinerary"); setExpanded(true); setFitPoints(references.map((place) => place.coordinates)); setFocus(null); setMessage("Suggested stops added to your draft. Locations are reference points; check the driving route panel for estimates.");
  }
  return <section ref={workspaceRef} id="planner-workspace" tabIndex={-1} data-mode={mode}
    className={`${styles.workspace} ${fullscreen ? styles.fullscreen : ""}`}
    role={fullscreen ? "dialog" : "region"} aria-modal={fullscreen || undefined}
    aria-labelledby="planner-heading" data-lenis-prevent data-comparison-view={JSON.stringify(viewport)}>
    <header className={styles.workspaceHeader}>
      <div className={styles.intro}><p className={styles.eyebrow}><Compass size={13} aria-hidden="true" /> {needsLofoten(viewport) ? "WESTERN LOFOTEN / PILOT" : "HELGELAND / FV17"}</p><h2 id="planner-heading">Norway, at your pace.</h2></div>
      <span className={styles.previewBadge}>Local preview · {dataset === "real" ? "real geography" : dataset === "fixtures" ? "TEST DATA" : "provider disabled"}</span>
      <div className={styles.workspaceActions}>
        <button type="button" title={fullscreen ? "Exit fullscreen (Escape)" : "Enter fullscreen workspace"} aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"} onClick={() => void (fullscreen ? exit() : enter())}>{fullscreen ? <Minimize size={18} aria-hidden="true" /> : <Maximize size={18} aria-hidden="true" />}</button>
        <button type="button" title="Back to page" aria-label="Back to page" onClick={() => { stopLocation(); const target = document.getElementById("planner-page-return"); if (fullscreen) void exit(target ?? undefined); else target?.focus(); }}><ArrowLeft size={18} aria-hidden="true" /><span>Page</span></button>
      </div>
    </header>
    <nav className={styles.modes} aria-label="Planner journeys">{modes.map(([id, name]) => <button key={id} type="button" aria-pressed={mode === id} onClick={() => changeMode(id)}>{name}</button>)}</nav>
    <div className={styles.searchBar}>
      <PlaceSearch fixtures={dataset === "fixtures"} places={realData} target={target.startsWith("replace:") ? "replace selected stop" : target === "via" ? "add stop" : target === "origin" ? "start" : target} onChoose={chooseSearch} resultContainer={searchContainer} onSearchStart={() => { setExpanded(true); requestAnimationFrame(() => document.getElementById("planner-panel-content")?.scrollTo({ top: 0 })); }} />
      <label><span>Use result to</span><select value={target} onChange={(event) => setTarget(event.target.value)}>{target.startsWith("replace:") ? <option value={target}>Replace selected stop</option> : null}<option value="explore">Explore place</option><option value="origin">Set start</option><option value="destination">Set destination</option><option value="via">Add stop</option></select></label>
    </div>
    <div className={styles.discovery}>
      <button type="button" aria-expanded={categoriesOpen && expanded} aria-controls="planner-category-controls" onClick={() => { setCategoriesOpen(!categoriesOpen); setExpanded(true); requestAnimationFrame(() => document.getElementById("planner-panel-content")?.scrollTo({ top: 0 })); }}><SlidersHorizontal size={16} aria-hidden="true" />Categories · {selectedCategories.length}/{categories.length}</button>
      <button type="button" disabled={nearbyMode || !!sketch || !mapMoved} onClick={() => { setSearchedView(viewport); setMessage("Places updated for this area of the map."); }}>Search this area</button>
      <button type="button" disabled={!path.length} onClick={() => fitMap(roadRoute ? routePoints(roadRoute) : [...path])}>Show full route</button>
      <button type="button" className={styles.settingsButton} aria-label="Map options" aria-expanded={settingsOpen && expanded} aria-controls="planner-settings" onClick={() => { setSettingsOpen(!settingsOpen); setExpanded(true); requestAnimationFrame(() => document.getElementById("planner-panel-content")?.scrollTo({ top: 0 })); }}><Settings2 size={16} aria-hidden="true" /><span>Map options</span></button>
    </div>
    {nearbyMode || location.active || locationIntent || locationUsed || location.permission === "denied" ? <PlannerLocationControls location={location} prompt={!!locationIntent} following={following} nearby={nearbyMode && nearbyEnabled} radius={nearbyRadius} detailsContainer={locationAttention ? locationFront : locationBack} onReveal={() => setExpanded(true)} onEnable={enableLocation} onContinue={stopLocation} onRequest={() => { setLocationIntent(nearbyMode ? "nearby" : "show"); setExpanded(true); }} onShow={() => requestLocation("show")} onFollow={() => requestLocation("follow")} onStopFollowing={pauseFollowing} onStop={stopLocation} onNearby={() => requestLocation("nearby")} onRadius={setNearbyRadius} /> : null}
    <p className={styles.actionStatus} role="status">{message}</p>
    <div className={styles.mainGrid} data-expanded={expanded}>
      <div className={styles.mapColumn}>
        <PlannerMap routes={roadRouting.routes} selectedRouteId={roadRoute?.id ?? null} key={`${engine}-${basemap}`} engine={engine} basemap={basemap} features={features} selectedId={selectedId} focus={focus} position={currentPosition} following={following} locateRequest={currentPosition && locate.session === location.session ? locate.revision : 0} onInteraction={pauseFollowing} stops={draft.stops} sketch={sketch} fitPoints={fitPoints} view={hasViewport ? viewport : null} onViewport={onViewport} onSelect={selectFromMap} onSkip={() => { setExpanded(true); requestAnimationFrame(() => document.getElementById("planner-panel-content")?.focus({ preventScroll: true })); }} />
        <p className={styles.mapCaption}>{roadRoute ? `${roadRoute.provenance === "synthetic-test" ? "TEST RESPONSE · not a real driving route" : "Driving route · blue selected / grey alternatives"} · ${routeCredits[roadRoute.provider].attribution}` : sketch ? "STRAIGHT-LINE PREVIEW · not a road route or driving detour." : dataset === "fixtures" ? "TEST DATA · invented places · no calculated road routes." : "© Kartverket / © OpenStreetMap contributors · mapped reference points, not verified access. No road routing."} Zoom {Math.floor(viewport.zoom)}.</p>
      </div>
      <aside className={styles.sidebar} aria-label="Explore places and plan your route">
        <div className={styles.panelTabs}>
          <button type="button" aria-pressed={panel === "places"} onClick={() => { setPanel("places"); setExpanded(true); }}>Explore</button>
          <button type="button" aria-pressed={panel === "itinerary"} onClick={() => { setPanel("itinerary"); setExpanded(true); }}>My route · {draft.stops.length}/8</button>
          <button type="button" className={styles.panelToggle} title={expanded ? "Collapse planner panel" : "Expand planner panel"} aria-label={expanded ? "Collapse planner panel" : "Expand planner panel"} aria-expanded={expanded} aria-controls="planner-panel-content" onClick={() => setExpanded(!expanded)}>{expanded ? <PanelLeftClose size={17} aria-hidden="true" /> : <PanelLeftOpen size={17} aria-hidden="true" />}</button>
        </div>
        <div id="planner-panel-content" className={styles.panelScroll} data-workspace-scroll tabIndex={0} role="region" aria-label="Planner panel content" hidden={!expanded}>
          <div ref={setLocationFront} />
          <div ref={setSearchContainer} />
          <nav className={`${styles.modes} ${styles.panelModes}`} aria-label="Planner journeys in compact layout">{modes.map(([id, name]) => <button key={id} type="button" aria-pressed={mode === id} onClick={() => changeMode(id)}>{name}</button>)}</nav>
          <section id="planner-category-controls" className={styles.categoryPanel} hidden={!categoriesOpen} aria-label="Category filters">
            <div className={styles.panelHeading}><h3>Discover along the coast</h3><button type="button" aria-label="Close category filters" title="Close category filters" onClick={() => setCategoriesOpen(false)}><X size={16} aria-hidden="true" /></button></div>
            <fieldset className={styles.filters}><legend>POI categories</legend><div><button type="button" onClick={() => setSelectedCategories([...categories])}>Show all categories</button><button type="button" onClick={() => setSelectedCategories([])}>Clear categories</button>{categories.map((category) => <button key={category} type="button" aria-pressed={selectedCategories.includes(category)} onClick={() => setSelectedCategories((current) => current.includes(category) ? current.filter((value) => value !== category) : [...current, category])}><CategoryIcon category={category} />{categoryLabels[category]}</button>)}</div></fieldset>
          </section>
          <section id="planner-settings" className={styles.settingsPanel} hidden={!settingsOpen} aria-label="Map and location options">
            <div className={styles.panelHeading}><h3>Map and discovery</h3><button type="button" aria-label="Close map options" title="Close map options" onClick={() => setSettingsOpen(false)}><X size={16} aria-hidden="true" /></button></div>
            <div className={styles.toolbar}>
              <label>Map engine<select value={engine} onChange={(event) => onEngineChange(event.target.value as MapEngine)}><option value="leaflet">Leaflet · Kartverket preferred</option><option value="maplibre">MapLibre · OpenFreeMap alternative</option></select></label>
              {engine === "leaflet" ? <label>Basemap<select value={basemap} onChange={(event) => setBasemap(event.target.value as RasterBasemap)}>{Object.entries(basemaps).map(([id, value]) => <option key={id} value={id}>{value.label}</option>)}</select></label> : <p>Natural land cover. No DEM terrain or live overlays.</p>}
              <label>{sketch || roadCorridor && roadRoute ? "Corridor width each side" : "Discovery radius"}<select value={radius} onChange={(event) => setRadius(Number(event.target.value))}>{[1, 5, 15, 25].map((value) => <option key={value} value={value}>{value} km</option>)}</select></label>
              <button type="button" onClick={() => fitMap([[11.8, 65.3], [13.4, 66.45]])}>Show Helgeland pilot</button>
              <button type="button" onClick={() => fitMap([[12.95, 67.85], [13.65, 68.25]])}>Show Lofoten pilot</button>
              {!location.active ? <button type="button" onClick={() => setLocationIntent("show")}><LocateFixed size={16} aria-hidden="true" />Start location</button> : null}
              {currentPosition ? <button type="button" onClick={() => requestLocation("show")}>Show current position</button> : null}
            </div><p>Permission required; latest fix in memory only. Follow is optional and stops when you move the map.</p>
          </section>
          {panel === "itinerary" ? <><ItineraryPanel draft={draft} dispatch={dispatch} onSearch={searchFor} selectedId={selectedId} onSelect={(place) => selectPlace(place, false, "itinerary")} onLocate={(place) => selectPlace(place, true, "itinerary")} onMessage={setMessage} corridor={corridor} onCorridor={(value) => { setCorridor(value); if (value && nearbyMode) { setMode("explore"); pauseFollowing(); } }} radius={radius} hasRoadRoute={!!roadRoute} /><RoadRoutePanel routing={roadRouting} corridor={roadCorridor} onCorridor={(value) => { setRoadCorridor(value); if (value && nearbyMode) { setMode("explore"); pauseFollowing(); } }} onFit={fitMap} /><TripWeather stops={draft.stops} /> </> : <>
            {mode === "scenic" ? <ScenicPanel hasStops={draft.stops.length > 0} onImport={loadJourney} /> : null}
            {selected ? <><PlaceDetails place={selected} outside={outside} repeated={draft.stops.some((stop) => stop.place.id === selected.id)} allowRepeat={allowRepeat} onRepeat={setAllowRepeat} onAdd={() => addPlace(selected)} full={draft.stops.length >= 8} onClose={() => { setSelectedId(null); document.getElementById("results-heading")?.focus({ preventScroll: true }); }} /><button type="button" className={styles.locatePlace} onClick={() => selectPlace(selected, true)}>Show selected place on map</button></> : null}
            <section id="planner-results" className={styles.results} aria-labelledby="results-heading"><div className={styles.panelHeading}><h3 id="results-heading" tabIndex={-1}>{nearbyMode ? "Nearby places" : "Along the way"}</h3><span>{features.length} {dataset === "fixtures" ? "samples" : "places"}</span></div>
              {nearbyMode && nearbyResult ? <p role="status" className={styles.resultStatus}>{nearbyResult.status === "error" ? "Dataset unavailable." : nearbyResult.message.startsWith("Regional dataset") ? "Regional dataset unavailable in part." : nearbyResult.message.startsWith("Limited regional") ? "Limited regional coverage." : !nearbyResult.total ? "No matching records in the available data." : `Within ${nearbyRadius} km · straight-line distances.`}</p> : <p role="status" className={styles.resultStatus}>{nearbyMode ? !nearbyEnabled || !currentPosition ? "Nearby discovery needs a fresh location fix. Enable location to begin, or use Explore to plan without location." : !result ? "Loading regional downloaded records…" : result.message : !query ? "No valid map area selected." : !result ? dataset === "real" ? "Loading downloaded places…" : "Loading sample results…" : `${result.status === "unavailable" ? "Unavailable · " : ""}${result.message}`}</p>}
              {dataset === "real" && dataPartial ? <p role="status">Some regional data could not load. Available places and your route are kept. <button type="button" onClick={() => setRefresh((v) => v + 1)}>Retry regional data</button></p> : null}
              {result && result.status !== "ready" ? <button type="button" onClick={() => setRefresh((value) => value + 1)}>Try again</button> : null}
              {result?.status === "ready" && !features.length ? <p>No places in this dataset match the current view, zoom or filters. Zoom in for services. This does not establish that real facilities are absent.</p> : null}
              <ul className={styles.resultList}>{features.map((place) => <li key={place.id}><button type="button" aria-pressed={selectedId === place.id} onClick={() => selectPlace(place, false)}><span className={styles.resultIcon} style={{ backgroundColor: categoryColors[place.category] }}><CategoryIcon category={place.category} /></span><span><small>{categoryLabels[place.category]} · {place.provenance === "synthetic-fixture" ? "TEST DATA" : place.provenance === "kartverket-ssr" ? "KARTVERKET" : "OSM SNAPSHOT"}</small><strong>{displayPlaceName(place)}</strong>{nearbyMode && nearbyResult?.distances.has(place.id) ? <small>{nearbyResult.distances.get(place.id)!.km.toFixed(2)} km straight-line from GPS · {nearbyResult.distances.get(place.id)!.geometry ? "nearest mapped segment, not an entrance" : "reference point"}</small> : roadCorridor && proximity ? <small>{proximity(place.coordinates, radius)?.toFixed(1)} km from selected route · not driving distance</small> : query?.corridor ? <small>{distanceToPathKm(place.coordinates, query.corridor.coordinates).toFixed(1)} km from straight-line preview · not driving distance</small> : query?.area ? <small>{distanceKm(place.coordinates, query.area.center).toFixed(1)} km from map centre</small> : null}</span></button></li>)}</ul>
            </section>
          </>}
          {nearbyMode && nearbyResult ? <details className={styles.nearbyCoverage}><summary>Coverage, sources and distance limits</summary><p>{nearbyResult.message}</p></details> : null}
          {mode === "assist" ? <AssistPanel /> : null}
          <div ref={setLocationBack} />
          <PlannerNotes dataset={dataset} scenario={scenario} onDataset={setDataset} onScenario={setScenario} />
        </div>
      </aside>
    </div>
  </section>;
}
