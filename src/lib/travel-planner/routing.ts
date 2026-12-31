import { validCoordinates } from "./geometry";
import type { Coordinates } from "./types";
import { validateRoadRoutes, type RouteReply } from "./road-route";

export type RoutingRequest = { coordinates: Coordinates[]; revision: number };
export type RoutingResult = RouteReply & { revision: number };
/** Per-workspace client. Default construction still fails closed without network. */
export class RoadRoutingClient {
  enabled = false;
  private readonly session = crypto.randomUUID();
  async calculate(request: RoutingRequest, signal: AbortSignal): Promise<RoutingResult> {
    signal.throwIfAborted();
    if (request.coordinates.length < 2 || request.coordinates.length > 8 || !request.coordinates.every(validCoordinates) || !Number.isSafeInteger(request.revision) || request.revision < 0) throw new Error("Invalid route request.");
    if (!this.enabled) return { status: "unavailable", revision: request.revision, message: "Road routing unavailable: provider access, licence, date/ferry semantics and shared quotas must be validated first." };
    const response = await fetch("/api/travel-planner/routes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ coordinates: request.coordinates, session: this.session }), signal: AbortSignal.any([signal, AbortSignal.timeout(12_000)]), cache: "no-store" });
    const raw = await response.json(); signal.throwIfAborted();
    if (response.ok && raw.status === "ready") return { status: "ready", revision: request.revision, routes: validateRoadRoutes(raw.routes) };
    const status = ["unavailable", "rate-limited", "no-route"].includes(raw.status) ? raw.status as "unavailable" | "rate-limited" | "no-route" : "error";
    return { status, revision: request.revision, message: status === "rate-limited" ? "Routing is temporarily limited. Wait before trying again." : status === "no-route" ? "No driving route was found. Check the stops and their road access." : "Road routing is not available. Your stops are kept." };
  }
}
export const roadRoutingProvider = new RoadRoutingClient();
