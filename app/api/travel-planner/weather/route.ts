import { isTravelPlannerEnabled } from "@/src/lib/travel-planner/feature-flag";
import { createMetWeatherClient, createWeatherService } from "@/src/lib/travel-planner/weather-server";

// Allowed callers: same-origin loopback development-preview users only.
// Human MET terms acceptance is required; the browser cannot enable the provider.
const local = globalThis as typeof globalThis & { tripsMetClient?: ReturnType<typeof createMetWeatherClient> };
const service = createWeatherService(local.tripsMetClient ??= createMetWeatherClient(), process.env.TRAVEL_PLANNER_MET_TERMS_ACCEPTED === "true");
function handle(request: Request) { return service(request, isTravelPlannerEnabled(process.env.NODE_ENV, process.env.TRAVEL_PLANNER_DEV_ENABLED)); }
export const GET = handle;
export const POST = handle;
