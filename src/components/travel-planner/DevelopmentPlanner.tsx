import type { ReactNode } from "react";
import { isTravelPlannerEnabled } from "@/src/lib/travel-planner/feature-flag";

export async function DevelopmentPlanner({ children }: { children: ReactNode }) {
  if (!isTravelPlannerEnabled(process.env.NODE_ENV, process.env.TRAVEL_PLANNER_DEV_ENABLED)) return children;
  const { TravelPlanner } = await import("./TravelPlanner");
  return <TravelPlanner legacy={children} />;
}
