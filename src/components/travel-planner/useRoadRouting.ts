"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { RoadRoutingClient, type RoutingResult } from "@/src/lib/travel-planner/routing";
import { type RoutingCapability } from "@/src/lib/travel-planner/road-route";
import type { Coordinates, DraftStop } from "@/src/lib/travel-planner/types";

export function useRoadRouting(stops: DraftStop[], realData: boolean) {
  const [client] = useState(() => new RoadRoutingClient());
  const [capability, setCapability] = useState<RoutingCapability>({ enabled: false, provider: "vegvesen", message: "Checking local routing access…" });
  const [manualRequest, setManualRequest] = useState<{ key: string; revision: number } | null>(null), [automatic, setAutomatic] = useState(true);
  const [result, setResult] = useState<{ key: string; value: RoutingResult } | null>(null);
  const [selection, setSelection] = useState<string | null>(null);
  const revision = useRef(0);
  const coordinatesKey = JSON.stringify(stops.map((stop) => stop.place.coordinates));
  const allowed = realData && stops.length >= 2 && stops.every((stop) => stop.place.provenance !== "synthetic-fixture");
  const coordinates: Coordinates[] = useMemo(() => JSON.parse(coordinatesKey), [coordinatesKey]);
  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/travel-planner/routes", { cache: "no-store", signal: AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]) }).then(async (response) => {
      if (!response.ok) throw new Error("Routing access unavailable.");
      const body = await response.json();
      if (typeof body.enabled !== "boolean" || !["vegvesen", "heigit"].includes(body.provider)) throw new Error("Invalid routing access.");
      if (!controller.signal.aborted) { client.enabled = body.enabled; setCapability({ enabled: body.enabled, provider: body.provider, message: body.enabled ? "Coordinates will be sent to the selected routing provider when you calculate a route." : "Road routing is not available yet. Provider access and terms approval are required. No driving route, distance or travel time has been calculated." }); }
    }).catch(() => { if (!controller.signal.aborted) setCapability({ enabled: false, provider: "vegvesen", message: "Road routing is not available yet. Local access could not be checked. No driving route, distance or travel time has been calculated." }); });
    return () => controller.abort();
  }, [client]);
  useEffect(() => {
    if (!manualRequest || !allowed || !capability.enabled || !automatic && manualRequest.key !== coordinatesKey) return;
    const controller = new AbortController(), currentRevision = ++revision.current;
    const timer = window.setTimeout(() => {
      void client.calculate({ coordinates, revision: currentRevision }, controller.signal).then((value) => { if (!controller.signal.aborted && revision.current === currentRevision) setResult({ key: coordinatesKey, value }); }).catch(() => {
        if (!controller.signal.aborted && revision.current === currentRevision) setResult({ key: coordinatesKey, value: { status: "error", revision: currentRevision, message: "A usable driving route could not be returned. Your stops are kept. Try again later." } });
      });
    }, 900);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [manualRequest, allowed, capability.enabled, automatic, coordinates, coordinatesKey, client]);
  const current = allowed && result?.key === coordinatesKey ? result.value : null;
  const routes = current?.status === "ready" ? current.routes : [];
  const selected = routes.find((route) => route.id === selection) ?? routes[0] ?? null;
  function calculate() { setManualRequest((value) => ({ key: coordinatesKey, revision: (value?.revision ?? 0) + 1 })); }
  return { capability, automatic, setAutomatic, calculate, routes, selected, select: setSelection,
    canCalculate: capability.enabled && allowed,
    message: current && current.status !== "ready" ? current.message : !capability.enabled ? capability.message : !allowed ? "Choose at least two real places. Synthetic test stops are not sent to routing providers." : !manualRequest ? "Calculate a road route to get a provider estimate. Your stop coordinates will be sent to the selected provider." : !current ? automatic ? "Stops changed. Waiting for an updated driving route…" : "Stops changed. Calculate a new route; the previous route is hidden." : selected?.provenance === "synthetic-test" ? "TEST RESPONSE · synthetic rendering check, not a real driving route." : "Provider-calculated route. Check current road access and ferry timetables." };
}
