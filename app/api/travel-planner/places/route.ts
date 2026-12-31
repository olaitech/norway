import { isTravelPlannerEnabled } from "@/src/lib/travel-planner/feature-flag";
import { createPlaceSearch } from "@/src/lib/travel-planner/search-server";

// Allowed callers: same-origin loopback development-preview users only.
// Production fails closed. Fixed provider, validated body, bounded cache/budgets.
const search = createPlaceSearch();
export async function POST(request: Request) {
  return search(request, isTravelPlannerEnabled(process.env.NODE_ENV, process.env.TRAVEL_PLANNER_DEV_ENABLED));
}
export function GET() {
  return Response.json({ message: "Not found." }, { status: 404, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
