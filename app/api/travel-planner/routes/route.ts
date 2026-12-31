import { isTravelPlannerEnabled } from "@/src/lib/travel-planner/feature-flag";
import { createRoutingService } from "@/src/lib/travel-planner/routing-server";

// Allowed callers: same-origin loopback development-preview users only.
// Credentials never reach browser config; public/production access always fails closed.
const configuredProvider = process.env.TRAVEL_PLANNER_ROUTING_PROVIDER;
const knownProvider = !configuredProvider || configuredProvider === "vegvesen" || configuredProvider === "heigit";
const service = createRoutingService({
  provider: process.env.TRAVEL_PLANNER_ROUTING_PROVIDER === "heigit" ? "heigit" : "vegvesen",
  approved: knownProvider && process.env.TRAVEL_PLANNER_ROUTING_ENABLED === "true" && process.env.TRAVEL_PLANNER_ROUTING_TERMS_ACCEPTED === "true",
  username: process.env.RUTEPLAN_USERNAME, password: process.env.RUTEPLAN_PASSWORD,
  apiKey: process.env.ORS_API_KEY, heigitPrivacyApproved: process.env.TRAVEL_PLANNER_HEIGIT_PRIVACY_APPROVED === "true",
});
function handle(request: Request) { return service(request, isTravelPlannerEnabled(process.env.NODE_ENV, process.env.TRAVEL_PLANNER_DEV_ENABLED)); }
export const GET = handle;
export const POST = handle;
