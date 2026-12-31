"use client";
import { useEffect, useRef, useState } from "react";
import { Cloud, CloudRain, CloudSnow, Sun, Moon, Wind } from "lucide-react";
import { forecastForDate, osloDate, validWeatherDate, weatherCoordinates, weatherTime, type Forecast, type WeatherPoint, type WeatherProduct, type WeatherReply } from "@/src/lib/travel-planner/weather";
import type { DraftStop, PlannerFeature } from "@/src/lib/travel-planner/types";
import { displayPlaceName } from "@/src/lib/travel-planner/presentation";
import styles from "./TravelPlanner.module.css";

const cache = new Map<string, { data: WeatherReply; until: number }>(), pending = new Map<string, Promise<WeatherReply>>();
let localWeatherClient: string | undefined;
async function requestWeather(place: PlannerFeature, product: WeatherProduct) {
  if (document.visibilityState === "hidden") throw Error("Open the planner before loading weather.");
  const coordinates = weatherCoordinates(place.coordinates), key = `${product}:${coordinates.join(",")}`, hit = cache.get(key);
  if (hit && hit.until > Date.now()) return hit.data;
  const existing = pending.get(key); if (existing) return existing;
  const work = (async () => {
    localWeatherClient ??= crypto.randomUUID();
    const response = await fetch("/api/travel-planner/weather", { method: "POST", headers: { "Content-Type": "application/json", "X-Weather-Client": localWeatherClient }, body: JSON.stringify({ coordinates, product }), cache: "no-store", signal: AbortSignal.timeout(10000) });
    const raw = await response.json();
    if (!response.ok) throw Error(typeof raw.message === "string" ? raw.message : "Weather is unavailable. Please try later.");
    if (!["met-norway", "synthetic-test"].includes(raw.provenance) || raw.product !== product || typeof raw.retrievedAt !== "string" || !Number.isFinite(Date.parse(raw.retrievedAt)) || product === "alerts" && !Array.isArray(raw.alerts) || product !== "alerts" && !Array.isArray(raw.forecast?.points)) throw Error("Weather response could not be read.");
    const data = raw as WeatherReply;
    if (cache.size >= 32) cache.delete(cache.keys().next().value!);
    cache.set(key, { data, until: Date.now() + 60000 }); return data;
  })();
  pending.set(key, work); void work.finally(() => pending.delete(key)).catch(() => {}); return work;
}

function WeatherSymbol({ point }: { point: WeatherPoint }) {
  const symbol = point.periods.find((p) => p.symbol)?.symbol;
  if (!symbol) return null;
  const Icon = /snow|sleet/.test(symbol) ? CloudSnow : /rain/.test(symbol) ? CloudRain : /clearsky/.test(symbol) ? /night/.test(symbol) ? Moon : Sun : Cloud;
  const [base, variant] = symbol.split("_"), labels: Record<string, string> = { clearsky: "Clear sky", fair: "Fair", partlycloudy: "Partly cloudy", cloudy: "Cloudy", fog: "Fog", rain: "Rain", lightrain: "Light rain", heavyrain: "Heavy rain", snow: "Snow", lightsnow: "Light snow", heavysnow: "Heavy snow", sleet: "Sleet" };
  return <span className={styles.weatherSymbol}><Icon size={19} aria-hidden="true" />{labels[base] ? `${labels[base]}${variant ? ` (${variant === "polartwilight" ? "polar twilight" : variant})` : ""}` : `MET symbol: ${symbol}`}</span>;
}
const metric = (value: number | null, unit: string) => value === null ? "Not supplied" : `${value} ${unit}`;
function ForecastPoint({ point }: { point: WeatherPoint }) {
  const period = point.periods[0];
  return <><WeatherSymbol point={point} /><dl className={styles.weatherFacts}>
    <div><dt>Temperature</dt><dd>{metric(point.temperature, "°C")}</dd></div>
    <div><dt>Precipitation{period ? ` · next ${period.hours}h` : ""}</dt><dd>{metric(period?.precipitation ?? null, "mm")}</dd></div>
    <div><dt>Wind</dt><dd>{metric(point.wind, "m/s")}{point.direction === null ? "" : ` from ${point.direction}°`}</dd></div>
    {point.gust !== null ? <div><dt>Gust</dt><dd>{metric(point.gust, "m/s")}</dd></div> : null}
    {point.precipitationRate !== null ? <div><dt>Precipitation rate</dt><dd>{metric(point.precipitationRate, "mm/h")}</dd></div> : null}
  </dl></>;
}
function ForecastDisplay({ forecast, date, now }: { forecast: Forecast; date: string; now: number }) {
  if (!validWeatherDate(date)) return <p>Choose a valid forecast date.</p>;
  const day = forecastForDate(forecast, date, now), first = day.points[0];
  if (!first) return <p role="status">Forecast unavailable for this date. It may be past the available forecast horizon or no longer current. No weather estimate has been invented.</p>;
  return <>
    <p><strong>Forecast for {weatherTime(first.time)}</strong> · not an observation.</p><ForecastPoint point={first} />
    <details className={styles.weatherMore}><summary>Hourly forecast</summary><p>Source forecast times in Europe/Oslo. Later data may be six-hourly; missing hours are not interpolated.</p>
      <ol className={styles.weatherHours}>{day.points.slice(0, 24).map((p) => <li key={p.time}><time dateTime={p.time}>{weatherTime(p.time)}</time><ForecastPoint point={p} /></li>)}</ol>
    </details>
    <details className={styles.weatherMore}><summary>Daily forecast summary</summary><p>{date} · Europe/Oslo · {day.points.length} available forecast points.</p>
      <p>Sampled temperature range: {day.min === null ? "Not supplied" : `${day.min} to ${day.max} °C`}. This may cover only part of the day; it is not a complete-day minimum/maximum or a daily rain total.</p>
    </details>
  </>;
}

export function PlannerWeather({ place }: { place: PlannerFeature }) {
  const [date, setDate] = useState(() => osloDate(Date.now()));
  const [viewTime, setViewTime] = useState(() => Date.now());
  const [results, setResults] = useState<Partial<Record<WeatherProduct, WeatherReply>>>({});
  const [busy, setBusy] = useState<WeatherProduct | null>(null), [error, setError] = useState<string | null>(null);
  const alive = useRef(true); useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { if (!Object.keys(results).length) return; const timer = window.setInterval(() => { if (document.visibilityState === "visible") setViewTime(Date.now()); }, 60000); return () => window.clearInterval(timer); }, [results]);
  async function load(product: WeatherProduct) {
    if (busy) return;
    setBusy(product); setError(null);
    try { const result = await requestWeather(place, product); if (alive.current) { setViewTime(Date.now()); setResults((current) => ({ ...current, [product]: result })); } }
    catch (e) { if (alive.current) setError(e instanceof Error ? e.message : "Weather is unavailable. Please try later."); }
    finally { if (alive.current) setBusy(null); }
  }
  const forecast = results.forecast, alerts = results.alerts, nowcast = results.nowcast;
  const alertsOutdated = !!alerts && (alerts.stale || Date.parse(alerts.expiresAt) <= viewTime);
  return <details className={styles.weatherCard}><summary><Wind size={16} aria-hidden="true" />Weather for {displayPlaceName(place)}</summary>
    <p>Forecasts from MET Norway, not observed conditions. Loading sends rounded place coordinates through this local server to MET; no GPS history, route or travel dates are sent.</p>
    <label>Forecast date for {displayPlaceName(place)}<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
    <button type="button" disabled={!!busy || !validWeatherDate(date)} onClick={() => void load("forecast")}>{busy === "forecast" ? "Loading forecast…" : forecast ? "Check forecast" : "Load forecast"}</button>
    {error ? <p role="alert">{error}</p> : null}
    {forecast?.forecast ? <><WeatherStatus result={forecast} now={viewTime} /><ForecastDisplay forecast={forecast.forecast} date={date} now={viewTime} /></> : null}
    <details className={styles.weatherMore}><summary>Official weather warnings</summary>
      <p>Current MET warning feed for this reference point, not a forecast of warnings for your travel date or the entire route. NVE flood, avalanche and other hazards are separate. Missing or unavailable warnings never establish safe travel.</p>
      <button type="button" disabled={!!busy} onClick={() => void load("alerts")}>{busy === "alerts" ? "Loading warnings…" : "Load official warnings"}</button>
      {alerts ? <><WeatherStatus result={alerts} now={viewTime} />{alertsOutdated ? <p role="status"><strong>OUTDATED WARNING CACHE · not current warnings. Check the official source.</strong></p> : null}{!alerts.alerts?.length ? <p>No warnings were returned for this point in the retrieved feed. This does not mean that travel is safe.</p> : <ul className={styles.weatherWarnings}>{alerts.alerts.map((a) => <li key={a.id}>
        <strong>{a.color ? `${a.color} · ` : ""}{a.severity}: {a.title}</strong><p>Affected area: {a.area}</p><p>Valid {weatherTime(a.from)} – {weatherTime(a.until)}.{Date.parse(a.until) <= viewTime ? " This warning has expired." : ""}</p><p>{a.description}</p>{a.instruction ? <p>Official instruction: {a.instruction}</p> : null}<a href={a.sourceUrl} target="_blank" rel="noreferrer">Official warning source</a>
      </li>)}</ul>}</> : null}
    </details>
    <details className={styles.weatherMore}><summary>Next two hours · radar-dependent</summary><p>Optional Nowcast forecast. Terrain and radar outages can leave precipitation unavailable.</p><button type="button" disabled={!!busy} onClick={() => void load("nowcast")}>{busy === "nowcast" ? "Loading nowcast…" : "Load two-hour forecast"}</button>
      {nowcast?.forecast ? <><WeatherStatus result={nowcast} now={viewTime} /><p>Radar coverage: {nowcast.forecast.radarCoverage ?? "not supplied"}. This is a forecast, not an observation.</p>{nowcast.forecast.radarCoverage !== "ok" ? <p>Radar precipitation is unavailable. Do not infer dry conditions.</p> : null}<ForecastDisplay forecast={nowcast.forecast} date={date} now={viewTime} /></> : null}
    </details>
    <p className={styles.sourceCredit}><a href="https://api.met.no/" target="_blank" rel="noreferrer">Data from MET Norway</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Fields selected; dates grouped locally. Map terrain and reference-point forecasts cannot establish access or safety.</p>
  </details>;
}
function WeatherStatus({ result, now }: { result: WeatherReply; now: number }) {
  return <>{result.provenance === "synthetic-test" ? <p><strong>SYNTHETIC WEATHER TEST · not a real forecast or warning.</strong></p> : null}<p>Retrieved {weatherTime(result.retrievedAt)}. Forecast data{result.forecast ? ` updated ${weatherTime(result.forecast.updatedAt)}` : " validity is shown below"}.</p>{result.stale || Date.parse(result.expiresAt) <= now ? <p role="status">Outdated cached data. Conditions and warnings may have changed.</p> : null}{result.message ? <p role="status">{result.message}</p> : null}{result.deprecated ? <p role="status">MET marked this product deprecated. Provider review is needed.</p> : null}</>;
}
export function TripWeather({ stops }: { stops: DraftStop[] }) {
  return stops.length ? <section className={styles.tripWeather}><details><summary>Weather for route stops</summary><p>Choose a date and load each stop separately. No arrival times are estimated or inferred from the route. Dates stay in this browser session; forecasts have a limited horizon.</p>{stops.map((s) => <PlannerWeather key={`${s.id}:${s.place.coordinates.join(",")}`} place={s.place} />)}</details></section> : null;
}
