import assert from "node:assert/strict";
import { after, test } from "node:test";
import { mkdtempSync, readFileSync, writeFileSync, unlinkSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

// Compile the real pure modules into a task-owned temporary folder. No new test runner.
const directory = mkdtempSync(join(tmpdir(), "trips-norway-planner-test-"));
const modules = ["types", "policy", "fixtures", "providers", "feature-flag", "comparison", "geometry", "draft", "places", "routing", "category-icons", "road-route"];
for (const name of modules) {
  const input = readFileSync(new URL(`../src/lib/travel-planner/${name}.ts`, import.meta.url), "utf8");
  const output = ts.transpileModule(input, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  writeFileSync(join(directory, `${name}.mjs`), output.replace(/from "\.\/(.*?)"/g, 'from "./$1.mjs"'));
}
after(() => {
  for (const name of modules) unlinkSync(join(directory, `${name}.mjs`));
  rmdirSync(directory);
});
const { PreviewBudget, PreviewCache, intersectPilot, pilotBounds, queryKey, validateQuery } = await import(pathToFileURL(join(directory, "policy.mjs")));
const { isTravelPlannerEnabled } = await import(pathToFileURL(join(directory, "feature-flag.mjs")));
const { previewEngineFromHash, vectorZoom, comparisonZoom, viewportCenter } = await import(pathToFileURL(join(directory, "comparison.mjs")));
const { fixtureProvider, pendingProviders, PreviewProviderClient } = await import(pathToFileURL(join(directory, "providers.mjs")));
const query = { bounds: pilotBounds, zoom: 8, categories: ["charging", "fuel"] };
const { distanceKm, distanceToPathKm } = await import(pathToFileURL(join(directory, "geometry.mjs")));
const { draftReducer, emptyDraft } = await import(pathToFileURL(join(directory, "draft.mjs")));
const { searchPlaces, pilotPlaces } = await import(pathToFileURL(join(directory, "places.mjs")));
const { roadRoutingProvider } = await import(pathToFileURL(join(directory, "routing.mjs")));

test("geographic distance handles Norwegian latitude, endpoints and antimeridian without implying road access", () => {
  assert.equal(distanceKm([12, 66], [12, 66]), 0);
  assert.ok(Math.abs(distanceKm([12, 66], [13, 66]) - 45.2) < .2);
  assert.ok(Math.abs(distanceKm([179.9, 0], [-179.9, 0]) - 22.24) < .1);
  assert.ok(distanceToPathKm([12.5, 66.05], [[12, 66], [13, 66]]) < 6);
  assert.ok(Math.abs(distanceToPathKm([11, 66], [[12, 66], [13, 66]]) - distanceKm([11, 66], [12, 66])) < 1e-8);
  assert.throws(() => distanceKm([NaN, 66], [12, 66]));
  assert.throws(() => distanceToPathKm([12, 66], [[12, 66]]));
});

test("radius/corridor validation and cache keys keep distinct discovery settings separate", async () => {
  const signal = new AbortController().signal;
  const area = { ...query, area: { center: [12.62, 66.02], radiusKm: 1 } };
  const corridor = { ...query, corridor: { coordinates: [[12.62, 66.02], [12.64, 66.03]], radiusKm: 1, status: "schematic" } };
  validateQuery(area); validateQuery(corridor);
  assert.notEqual(queryKey(area), queryKey(corridor));
  assert.notEqual(queryKey(area), queryKey({ ...area, area: { ...area.area, radiusKm: 25 } }));
  for (const invalid of [{ ...area, area: { ...area.area, radiusKm: 26 } }, { ...area, area: { ...area.area, center: [Infinity, 66] } }, { ...corridor, corridor: { ...corridor.corridor, coordinates: [[0, 0], [12, 66]] } }, { ...corridor, corridor: { ...corridor.corridor, coordinates: Array(9).fill([12, 66]) } }]) assert.throws(() => validateQuery(invalid));
  const a = await fixtureProvider("sample").query(area, signal);
  assert.ok(a.features.some(place => place.id === "sample-charge"));
  assert.ok(a.features.every(place => distanceKm(place.coordinates, area.area.center) <= 1));
  const c = await fixtureProvider("sample").query(corridor, signal);
  assert.ok(c.features.length > 0);
  assert.ok(c.features.every(place => distanceToPathKm(place.coordinates, corridor.corridor.coordinates) <= 1));
});

test("draft edits preserve identity, bounded undo and stop limits without mutating history", () => {
  const stop = index => ({ id: `visit-${index}`, place: pilotPlaces[index % 4], label: `Stop ${index}` });
  let state = emptyDraft;
  for (let index = 0; index < 8; index++) state = draftReducer(state, { type: "add", stop: stop(index) });
  assert.equal(draftReducer(state, { type: "add", stop: stop(8) }), state);
  const original = state.stops;
  state = draftReducer(state, { type: "move", id: "visit-1", direction: -1 });
  assert.equal(state.stops[0].id, "visit-1");
  assert.equal(original[0].id, "visit-0");
  state = draftReducer(state, { type: "undo" });
  assert.deepEqual(state.stops, original);
  state = draftReducer(state, { type: "replace", id: "visit-0", place: pilotPlaces[3] });
  assert.equal(state.stops[0].id, "visit-0");
  state = draftReducer(state, { type: "label", id: "visit-0", label: "  Renamed  " });
  assert.equal(state.stops[0].label, "Renamed");
  for (let index = 0; index < 30; index++) state = draftReducer(state, { type: "reverse" });
  assert.equal(state.history.length, 20);
  state = draftReducer(state, { type: "clear" });
  assert.equal(state.stops.length, 0);
  assert.equal(draftReducer(state, { type: "undo" }).stops.length, 8);
});

test("curated imports deduplicate while explicit repeated visits have independent stop IDs", () => {
  const stops = pilotPlaces.map((place,index) => ({ id: `ref-${index}`, place, label: place.name }));
  let state = draftReducer(emptyDraft, { type: "import", stops, append: false });
  state = draftReducer(state, { type: "import", stops: stops.map(s => ({ ...s, id: `other-${s.id}` })), append: true });
  assert.equal(state.stops.length, 4);
  state = draftReducer(state, { type: "add", stop: { ...stops[0], id: "explicit-second-visit" }, at: 1 });
  assert.equal(state.stops.length, 5);
  assert.equal(state.stops[1].place.id, state.stops[0].place.id);
  const repeated = state.stops;
  state = draftReducer(state, { type: "import", stops, append: true });
  assert.deepEqual(state.stops, repeated, "append retains deliberate existing repeat visits");
  assert.equal(new Set(state.stops.map(stop => stop.id)).size, 5);
});

test("local search supports Norwegian names and remains bounded, labelled and network-free", () => {
  assert.equal(searchPlaces("Bronnoysund")[0].name, "Brønnøysund");
  assert.equal(searchPlaces("Sandnessjoen")[0].provenance, "editorial-reference");
  assert.ok(searchPlaces("Example").every(place => place.provenance === "synthetic-fixture"));
  assert.deepEqual(searchPlaces(""), []);
  assert.deepEqual(searchPlaces("unavailable-global-city"), []);
  assert.ok(searchPlaces("a").length <= 12);
});

test("prepared routing adapter fails closed and never fetches roads or returns invented metrics", async () => {
  assert.equal(roadRoutingProvider.enabled, false);
  const original = globalThis.fetch;
  globalThis.fetch = () => { throw new Error("No upstream access authorized"); };
  try {
    const result = await roadRoutingProvider.calculate({ coordinates: [[12, 66], [13, 66]], revision: 2 }, new AbortController().signal);
    assert.equal(result.status, "unavailable"); assert.equal(result.revision, 2);
    assert.equal(result.distance, undefined); assert.equal(result.geometry, undefined);
    await assert.rejects(roadRoutingProvider.calculate({ coordinates: [[12, 66]], revision: 1 }, new AbortController().signal));
    const controller = new AbortController(); controller.abort();
    await assert.rejects(roadRoutingProvider.calculate({ coordinates: [[12, 66], [13, 66]], revision: 1 }, controller.signal));
  } finally { globalThis.fetch = original; }
});

test("comparison fragments are allowlisted and renderer zoom scales cover equal ground", () => {
  assert.equal(previewEngineFromHash("#planner-engine=leaflet"), "leaflet");
  assert.equal(previewEngineFromHash("#planner-engine=maplibre"), "maplibre");
  for (const hash of ["", "#planner-results", "#planner-engine=unknown", "#planner-engine=maplibre&live=true"]) assert.equal(previewEngineFromHash(hash), null);
  for (const zoom of [0, 8, 10, 12, 18]) {
    assert.equal(256 * 2 ** zoom, 512 * 2 ** vectorZoom(zoom));
    assert.equal(comparisonZoom(vectorZoom(zoom)), zoom);
  }
});

test("camera restoration uses the Web Mercator centre at Norwegian latitudes", () => {
  const centre = viewportCenter({ west: 12, east: 14, south: 65, north: 67, zoom: 8 });
  assert.equal(centre[0], 13);
  assert.ok(centre[1] > 66 && centre[1] < 66.1, "latitude centre must respect Mercator projection");
  assert.deepEqual(viewportCenter({ west: -10, east: 10, south: -5, north: 5, zoom: 8 }), [0, 0]);
});

test("feature flag cannot enable the planner in production or previews", () => {
  for (const environment of [undefined, "production", "test"]) assert.equal(isTravelPlannerEnabled(environment, "true"), false);
  for (const flag of [undefined, "false", "1", "TRUE"]) assert.equal(isTravelPlannerEnabled("development", flag), false);
  assert.equal(isTravelPlannerEnabled("development", "true"), true);
});

test("viewport queries remain bounded to the regional pilot", () => {
  assert.deepEqual(intersectPilot({ west: -180, south: -90, east: 180, north: 90 }), pilotBounds);
  assert.equal(intersectPilot({ west: 20, south: 60, east: 21, north: 61 }), null);
  assert.equal(intersectPilot({ ...pilotBounds, west: NaN }), null);
  for (const invalid of [
    { ...query, zoom: Infinity }, { ...query, zoom: 21 },
    { ...query, bounds: { ...pilotBounds, west: 0 } },
    { ...query, bounds: { ...pilotBounds, west: 16 } },
    { ...query, categories: ["arbitrary-upstream-query"] },
  ]) assert.throws(() => validateQuery(invalid));
  assert.equal(queryKey(query), queryKey({ ...query, categories: ["fuel", "charging"] }));
  assert.throws(() => validateQuery({ ...query, categories: ["charging", "charging"] }));
});

test("sliding quota rejects bursts and recovers only after the window", () => {
  const budget = new PreviewBudget(2, 60_000);
  assert.equal(budget.take(0), true);
  assert.equal(budget.take(1), true);
  assert.equal(budget.take(59_999), false);
  assert.equal(budget.take(60_000), true);
  assert.equal(budget.take(60_000), false);
  assert.equal(budget.take(60_001), true);
});

test("cache expires and evicts least-recently used entries", () => {
  const cache = new PreviewCache(2, 100);
  cache.set("a", "A", 0); cache.set("b", "B", 0);
  assert.equal(cache.get("a", 1), "A");
  cache.set("c", "C", 2);
  assert.equal(cache.get("b", 3), undefined);
  assert.equal(cache.get("a", 100), undefined);
  assert.equal(cache.get("c", 101), "C");
  assert.equal(cache.get("c", 102), undefined);
});

test("sample adapter returns only explicitly synthetic category/viewport matches", async () => {
  const result = await fixtureProvider("sample").query(query, new AbortController().signal);
  assert.equal(result.status, "ready");
  assert.equal(result.features.length, 2);
  for (const feature of result.features) {
    assert.equal(feature.provenance, "synthetic-fixture");
    assert.match(feature.name, /Example/);
    assert.ok(query.categories.includes(feature.category));
  }
});

test("unavailable and failure adapters never use network or synthesize live results", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = () => { throw new Error("Network must not be used by preview data adapters"); };
  try {
    for (const provider of pendingProviders) {
      const result = await provider.query(query, new AbortController().signal);
      assert.equal(result.status, "unavailable");
      assert.deepEqual(result.features, []);
    }
    assert.equal((await fixtureProvider("outage").query(query, new AbortController().signal)).status, "error");
    assert.equal((await fixtureProvider("quota").query(query, new AbortController().signal)).status, "rate-limited");
  } finally { globalThis.fetch = originalFetch; }
});

test("client caching saves quota while distinct requests are capped", async () => {
  const client = new PreviewProviderClient();
  let calls = 0;
  const provider = { id: "counter", name: "test", async query() {
    calls += 1;
    return { status: "ready", features: [], source: "test", message: "test" };
  } };
  const signal = new AbortController().signal;
  for (let index = 0; index < 20; index += 1) await client.query(provider, query, signal);
  assert.equal(calls, 1);
  for (let index = 1; index <= 11; index += 1) await client.query(provider, { ...query, bounds: { ...pilotBounds, west: 11 + index / 100 } }, signal);
  assert.equal(calls, 12);
  const limited = await client.query(provider, { ...query, categories: ["hiking"] }, signal);
  assert.equal(limited.status, "rate-limited");
  assert.equal(calls, 12);
  const controller = new AbortController(); controller.abort();
  await assert.rejects(client.query(provider, query, controller.signal));
});
