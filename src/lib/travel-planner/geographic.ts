import { distanceKm, validCoordinates } from "./geometry";
import type { PlannerFeature } from "./types";

export function normalizedName(value: string) {
  return value.normalize("NFD").toLowerCase().replace(/\p{M}/gu, "").replaceAll("ø", "o").replaceAll("æ", "ae").trim();
}
export function searchText(value: unknown): string {
  if (typeof value !== "string") throw new Error("Invalid search.");
  const text = value.normalize("NFC").trim().replace(/\s+/g, " ");
  if (text.length < 1 || text.length > 80 || !/^[\p{L}\p{M}\p{N} .'’,\-]+$/u.test(text)) throw new Error("Enter a place name (up to 80 characters).");
  return text;
}
const text = (value: unknown, max = 160) => typeof value === "string" && value.trim() && value.length <= max && !/[\u0000-\u001f]/.test(value) ? value.trim() : null;
const object = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};

/** Runtime boundary for the documented /sted response, not a type assertion. */
export function parseSsr(payload: unknown, retrievedAt: string): PlannerFeature[] {
  const rows = object(payload).navn;
  if (!Array.isArray(rows) || rows.length > 500) throw new Error("Invalid place response.");
  const results: PlannerFeature[] = [];
  for (const value of rows) {
    const row = object(value), point = object(row.representasjonspunkt);
    const id = row.stedsnummer;
    if (!Number.isSafeInteger(id) || Number(id) < 1 || row.stedstatus !== "aktiv" || point.koordsys !== 4326) continue;
    const coordinates: [number, number] = [Number(point["øst"]), Number(point.nord)];
    if (typeof point["øst"] !== "number" || typeof point.nord !== "number" || !validCoordinates(coordinates)) continue;
    const names = Array.isArray(row.stedsnavn) ? row.stedsnavn.slice(0, 50).map(object).filter((name) => typeof name.skrivemåtestatus === "string" && name.skrivemåtestatus.startsWith("godkjent")) : [];
    const preferred = names.find((name) => name.navnestatus === "hovednavn" && name.skrivemåtestatus === "godkjent og prioritert") ?? names[0];
    const name = text(preferred?.skrivemåte), kind = text(row.navneobjekttype, 80);
    if (!name || !kind) continue;
    const municipalities = Array.isArray(row.kommuner) ? row.kommuner.slice(0, 5).map((item) => text(object(item).kommunenavn)).filter(Boolean).join(", ") : "";
    const sourceDate = text(row.oppdateringsdato, 40);
    results.push({ id: `ssr:${id}`, name, coordinates, category: "places", kind,
      aliases: [...new Set(names.map((item) => text(item.skrivemåte)).filter((item): item is string => !!item))],
      provenance: "kartverket-ssr", minZoom: 5,
      description: `${kind}${municipalities ? ` · ${municipalities}` : ""}. Official place-name reference point, not a road entrance or a verified visitor facility.`,
      source: { provider: "kartverket-ssr", id: String(id), url: `https://ws.geonorge.no/stedsnavn/v1/sted?stedsnummer=${id}&utkoordsys=4326`, licence: "CC BY 4.0", licenceUrl: "https://creativecommons.org/licenses/by/4.0/", updatedAt: sourceDate && Number.isFinite(Date.parse(sourceDate)) ? sourceDate : null, retrievedAt, datasetVersion: "SSR v1" } });
  }
  return deduplicatePlaces(results);
}

/** Never merge ferry quays/businesses merely because they are close together. */
export function deduplicatePlaces(places: PlannerFeature[]): PlannerFeature[] {
  const found = new Map<string, PlannerFeature>();
  const identities = new Map<string, string[]>();
  for (const place of places) {
    // Brand/operator Wikidata IDs must never collapse shops, quays or neighbouring businesses.
    const key = ["places", "nature", "culture", "viewpoints"].includes(place.category) && place.wikidata && /^Q\d+$/.test(place.wikidata) ? `${place.wikidata}:${place.category}:${normalizedName(place.kind ?? "")}:${normalizedName(place.name)}` : null;
    const identity = found.has(place.id) ? place.id : key ? identities.get(key)?.find((id) => {
      const p = found.get(id)!;
      return p.source?.provider !== place.source?.provider && !!p.geometry === !!place.geometry && distanceKm(p.coordinates, place.coordinates) <= .05;
    }) ?? place.id : place.id;
    if (key && !(identities.get(key) ?? []).includes(identity)) identities.set(key, [...(identities.get(key) ?? []), identity]);
    const previous = found.get(identity);
    if (!previous) { found.set(identity, place); continue; }
    const updated = (p: PlannerFeature) => Date.parse(p.source?.updatedAt ?? p.source?.retrievedAt ?? "") || 0;
    const primary = previous.id === place.id && (updated(place) > updated(previous) || updated(place) === updated(previous) && (place.source?.retrievedAt ?? "") > (previous.source?.retrievedAt ?? "")) ? place : previous;
    const sources = [...(previous.otherSources ?? []), ...(place.otherSources ?? []), ...(place.source ? [place.source] : [])].filter((s, index, all) => (s.provider !== previous.source?.provider || s.id !== previous.source?.id) && all.findIndex((v) => v.provider === s.provider && v.id === s.id) === index).slice(0, 8);
    found.set(identity, { ...primary, aliases: [...new Set([...(previous.aliases ?? []), place.name, ...(place.aliases ?? [])])].slice(0, 50), otherSources: sources });
  }
  return [...found.values()];
}

export function matchPlaces(places: PlannerFeature[], query: string, limit = 8) {
  const term = normalizedName(query);
  return term ? places.filter((place) => term.length < 3 ? [place.name, ...(place.aliases ?? [])].some((name) => normalizedName(name) === term) : normalizedName([place.name, ...(place.aliases ?? [])].join(" ")).includes(term)).slice(0, limit) : [];
}
