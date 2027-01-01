// Chromium's real permission/geolocation integration with browser-supplied dummy fixes.
export default async function checkNativeLocation(page) {
  const context = await page.context().browser().newContext({ permissions: ["geolocation"], geolocation: { longitude: 12.2037, latitude: 65.4749, accuracy: 20 }, viewport: { width: 820, height: 1180 } });
  const p = await context.newPage(), passed = [], requests = [];
  const check = (name, ok) => { if (!ok) throw Error(name); passed.push(name); };
  try {
    await context.addInitScript(() => {
      localStorage.setItem("trips-norway-cookie-consent-v1", JSON.stringify({ version: 2, analytics: false, newsletter: false, marketing: false }));
      sessionStorage.setItem("trips-norway-fundraiser-v1", "dismissed"); sessionStorage.setItem("trips-norway-newsletter-dialog-shown-v1", "true");
      const watch = navigator.geolocation.watchPosition.bind(navigator.geolocation), clear = navigator.geolocation.clearWatch.bind(navigator.geolocation), ids = new Set();
      const stats = window.__nativeGps = { starts: 0, updates: 0, errors: [], active: () => ids.size };
      navigator.geolocation.watchPosition = (success, error, options) => { stats.starts++; const id = watch((fix) => { stats.updates++; success(fix); }, (failure) => { stats.errors.push(failure.code); error?.(failure); }, options); ids.add(id); return id; };
      navigator.geolocation.clearWatch = (id) => { ids.delete(id); clear(id); };
    });
    await context.route("**/api/**", (route) => { requests.push(route.request().method()); return route.fulfill({ status: 404, json: { message: "Provider disabled in native geolocation fixture" } }); });
    await p.goto("http://127.0.0.1:3105/map#planner-engine=leaflet"); await p.bringToFront();
    const w = p.locator("#planner-workspace"); await w.locator(".leaflet-container").waitFor();
    check("native pre-granted permission does not start GPS automatically", await p.evaluate(() => window.__nativeGps.starts) === 0);
    await w.getByRole("button", { name: "On the road", exact: true }).click();
    check("native location request first focuses the explicit permission choice", await w.getByRole("button", { name: "Enable location", exact: true }).evaluate((element) => element === document.activeElement));
    await p.keyboard.press("Enter"); await w.getByText("Location on.", { exact: false }).waitFor();
    await p.waitForFunction(() => document.querySelectorAll("#planner-results li").length > 0);
    const baseline = requests.length, initial = await w.locator("time").getAttribute("datetime");
    check("native dummy fix yields nearby records without a planned route", await w.getByRole("button", { name: "My route · 0/8", exact: true }).isVisible() && await w.locator("#planner-results li").count() > 0);
    await p.waitForTimeout(1200); await context.setGeolocation({ longitude: 12.21, latitude: 65.48, accuracy: 15 });
    await p.waitForFunction((before) => {
      const time = document.querySelector("#planner-workspace time")?.getAttribute("datetime");
      return time && time !== before || window.__nativeGps.errors.length > 0;
    }, initial);
    const overrideUnavailable = await p.evaluate(() => window.__nativeGps.errors.includes(2));
    if (overrideUnavailable) {
      check("native override unavailable clears the real watch and nearby results", await p.evaluate(() => window.__nativeGps.active()) === 0 && await w.locator("#planner-results li").count() === 0);
      await w.getByRole("button", { name: "Enable location", exact: true }).click();
      await w.getByRole("button", { name: "Enable location", exact: true }).click();
      await w.getByText("Location on.", { exact: false }).waitFor();
      check("explicit recovery obtains a fresh native fix with one watch", await p.evaluate(() => window.__nativeGps.active() === 1 && window.__nativeGps.updates > 1));
    } else {
      check("Chromium setGeolocation updates the existing native watch", await p.evaluate(() => window.__nativeGps.updates > 1 && window.__nativeGps.active() === 1));
    }
    await w.getByRole("button", { name: "My route · 0/8", exact: true }).click();
    await w.getByRole("button", { name: "Start", exact: true }).click();
    await w.locator("#planner-place-search").waitFor({ state: "visible" });
    check("route editing from On the road restores the manual search row", await w.locator("#planner-place-search").evaluate((element) => element === document.activeElement));
    await w.getByRole("button", { name: "On the road", exact: true }).click();
    await p.setViewportSize({ width: 390, height: 844 });
    check("tablet-to-mobile native GPS retains one watch without overflow", await p.evaluate(() => window.__nativeGps.active() === 1 && document.documentElement.scrollWidth <= innerWidth));
    check("native GPS creates no provider API traffic", requests.length === baseline);
    check("native GPS adds no location/draft browser storage", await p.evaluate(() => ![...Object.keys(localStorage), ...Object.keys(sessionStorage)].some((key) => /gps|location|draft|planner/.test(key))));
    await w.getByRole("button", { name: "Stop location", exact: true }).click();
    check("Stop clears the actual native watch", await p.evaluate(() => window.__nativeGps.active()) === 0 && await w.locator("#planner-results li").count() === 0);
    return { passed, requests, overrideUnavailable, note: "Native Chromium permission and Geolocation APIs with context-supplied synthetic coordinates. When the browser reports unavailable while replacing the override, this checks cleanup and explicit recovery; continuous movement is covered by the deterministic GPS matrix. No physical GPS or permission-dialog certification." };
  } finally { await context.close(); }
}
