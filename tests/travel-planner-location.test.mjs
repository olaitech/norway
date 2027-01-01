import assert from "node:assert/strict";
import { after, test } from "node:test";
import { mkdtempSync, readFileSync, writeFileSync, unlinkSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const directory = mkdtempSync(join(tmpdir(), "trips-norway-location-"));
const modules = ["types", "policy", "geometry", "geographic", "snapshot", "discovery", "location"];
for (const name of modules) {
  const input = readFileSync(new URL(`../src/lib/travel-planner/${name}.ts`, import.meta.url), "utf8");
  const output = ts.transpileModule(input, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  writeFileSync(join(directory, `${name}.mjs`), output.replace(/from "\.\/(.*?)"/g, 'from "./$1.mjs"'));
}
after(() => { for (const name of modules) unlinkSync(join(directory, `${name}.mjs`)); rmdirSync(directory); });
const { discoverNearby, nearbyNeedsLofoten } = await import(pathToFileURL(join(directory, "discovery.mjs")));
const { readSnapshot } = await import(pathToFileURL(join(directory, "snapshot.mjs")));
const { deduplicatePlaces } = await import(pathToFileURL(join(directory, "geographic.mjs")));
const { readPosition, positionFresh, shouldFollow, accuracyRing } = await import(pathToFileURL(join(directory, "location.mjs")));
const { distanceToGeometryKm } = await import(pathToFileURL(join(directory, "geometry.mjs")));
const { categories } = await import(pathToFileURL(join(directory, "types.mjs")));
const now = 1_800_000_000_000;
const fix = (overrides = {}) => ({ timestamp: now, coords: { longitude: 12.2, latitude: 65.4, accuracy: 20, heading: 90, speed: 2, ...overrides } });
const place = (id, coordinates, category = "food", extra = {}) => ({ id, name: id, category, coordinates, provenance: "osm-extract", description: "Synthetic test record", ...extra });

test("GPS rejects malformed, stale and future fixes; heading is reliable only while moving accurately", () => {
  assert.equal(readPosition(fix({ latitude: NaN }), now), null);
  assert.equal(readPosition(fix({ accuracy: -1 }), now), null);
  assert.equal(readPosition({ ...fix(), timestamp: now - 45_001 }, now), null);
  assert.equal(readPosition({ ...fix(), timestamp: now + 5001 }, now), null);
  assert.equal(readPosition(fix({ speed: 0 }), now).heading, undefined);
  assert.equal(readPosition(fix({ accuracy: 101 }), now).heading, undefined);
  assert.equal(readPosition(fix({ heading: Infinity }), now).heading, undefined);
  assert.equal(readPosition(fix({ speed: Infinity }), now).heading, undefined);
  assert.equal(readPosition(fix(), now).heading, 90);
  assert.equal(positionFresh(readPosition(fix(), now), now + 45_001), false);
  const ring = accuracyRing(readPosition(fix(), now));
  assert.equal(ring.length, 33); assert.deepEqual(ring[0], ring.at(-1));
});
test("following bounds accuracy, movement and camera frequency", () => {
  const a = readPosition(fix(), now), b = { ...a, coordinates: [12.21, 65.4] };
  assert.ok(shouldFollow(a, null, 0, now));
  assert.equal(shouldFollow(b, a, now, now + 1000), false);
  assert.ok(shouldFollow(b, a, now, now + 2000));
  assert.equal(shouldFollow(a, a, now, now + 3000), false);
  assert.equal(shouldFollow({ ...a, accuracy: 500 }, null, 0, now), false);
  assert.equal(shouldFollow(a, null, 0, now + 50_000), false);
});
test("nearby categories, access and radius filter before the nearest-150 cap, irrespective of map zoom", () => {
  const data = Array.from({ length: 180 }, (_, i) => place(`food-${i}`, [12.22 + i / 10000, 65.4], "food", { minZoom: 20 }));
  data.push(place("nearest", [12.2, 65.4]), place("private", [12.2, 65.4], "food", { access: "private" }), place("foot-no", [12.2, 65.4], "food", { attributes: { footAccess: "no" } }), place("fuel", [12.2, 65.4], "fuel"));
  const result = discoverNearby(data, [12.2, 65.4], 5, ["food"]);
  assert.equal(result.features.length, 150); assert.equal(result.features[0].id, "nearest");
  assert.equal(result.total, 181); assert.ok(result.features.every((p) => p.category === "food" && p.access !== "private" && p.id !== "foot-no"));
  const distances = result.features.map((p) => result.distances.get(p.id).km);
  assert.ok(distances.every((d, i) => d <= 5 && (!i || d >= distances[i - 1])));
  assert.equal(discoverNearby(data, [12.2, 65.4], 1, ["fuel"]).features.length, 1);
  assert.throws(() => discoverNearby(data, [12.2, 65.4], 2, categories));
});
test("nearby paths use the actual nearest segment instead of a distant reference point", () => {
  const geometry = [[12.0, 65.4], [12.4, 65.4]], p = place("path", [12.0, 65.4], "hiking", { geometry });
  const r = discoverNearby([p], [12.2, 65.4], 1, ["hiking"]);
  assert.equal(r.features.length, 1); assert.ok(r.distances.get("path").km < .1); assert.ok(r.distances.get("path").geometry);
  assert.ok(r.message.includes("not road distance"));
  assert.throws(() => distanceToGeometryKm([12.2, 65.4], Array(1001).fill([12, 65])));
});
test("nearby loading accounts for GPS/radius at Lofoten edges and distinguishes coverage/failure/empty records", () => {
  assert.equal(nearbyNeedsLofoten([13.05, 67.93], 5), true);
  assert.equal(nearbyNeedsLofoten([12.85, 67.93], 5), true);
  assert.equal(nearbyNeedsLofoten([12.2, 65.4], 25), false);
  assert.match(discoverNearby([], [10.75, 59.91], 5, categories).message, /Limited regional coverage/);
  assert.match(discoverNearby([], [12.2, 65.4], 5, categories).message, /No matching records/);
  assert.equal(discoverNearby([], [12.2, 65.4], 5, categories, ["helgeland-osm"]).status, "error");
  assert.match(discoverNearby([place("town", [13.05, 67.93], "places")], [13.05, 67.93], 5, categories, ["lofoten-osm"]).message, /Regional dataset unavailable in part/);
});
test("all existing licensed records support bounded GPS discovery and measured local performance", () => {
  const data = deduplicatePlaces(["norway-places", "helgeland-osm", "helgeland-expansion", "norway-overview", "lofoten-osm"].flatMap((name) => readSnapshot(JSON.parse(readFileSync(new URL(`../public/data/travel-planner/${name}.json`, import.meta.url))))));
  for (const point of [[12.2, 65.4], [13.05, 67.93]]) {
    const r = discoverNearby(data, point, 25, categories);
    assert.ok(r.features.length > 0); assert.ok(r.features.length <= 150);
    assert.ok(r.features.every((p) => r.distances.get(p.id).km <= 25));
  }
  const samples = [];
  for (let i = 0; i < 100; i++) { const start = performance.now(); discoverNearby(data, [12.2 + i / 100000, 65.4], 25, categories); samples.push(performance.now() - start); }
  samples.sort((a, b) => a - b);
  console.log(JSON.stringify({ nearbyPerformance: { records: data.length, samples: samples.length, medianMs: samples[50], p95Ms: samples[95], maxMs: samples[99], runtime: process.version }, note: "Local CPU measurement; not field/device performance" }));
});
