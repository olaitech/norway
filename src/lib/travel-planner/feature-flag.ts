// A production build cannot enable the preview, even with the flag set.
export function isTravelPlannerEnabled(environment: string | undefined, flag: string | undefined) {
  return environment === "development" && flag === "true";
}
