// Deterministic Chromium fixtures. All application provider APIs are intercepted.
export default async function checkLocation(page, options = {}) {
  const { mkdir, writeFile } = await import("node:fs/promises");
  const output = "C:/Users/kewin/Documents/norway/output/playwright/travel-planner-phase4d1";
  await mkdir(output, { recursive: true });
  const passed = [], errors = [], requests = [], snapshots = [];
  const check = (name, value) => { if (!value) throw Error(name); passed.push(name); };
  async function prepare(engine, mobile = false, failure = false) {
    const context = await page.context().browser().newContext({ viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 1000 }, reducedMotion: "reduce" });
    const p = await context.newPage();
    await p.clock.install({ time: new Date() });
    p.on("pageerror", (error) => errors.push(error.message));
    await context.addInitScript(() => {
      localStorage.setItem("trips-norway-cookie-consent-v1", JSON.stringify({ version: 2, analytics: false, newsletter: false, marketing: false }));
      sessionStorage.setItem("trips-norway-fundraiser-v1", "dismissed");
      sessionStorage.setItem("trips-norway-newsletter-dialog-shown-v1", "true");
      const permission = Object.assign(new EventTarget(), { state: "prompt" });
      const original = navigator.permissions.query.bind(navigator.permissions);
      navigator.permissions.query = (descriptor) => descriptor.name === "geolocation" ? Promise.resolve(permission) : original(descriptor);
      let counter = 0, hidden = false;
      const watches = new Map();
      const gps = window.__gps = {
        starts: 0, clears: 0, mode: "granted", point: [12.2037, 65.4749], accuracy: 20, lastSuccess: null,
        count: () => watches.size,
        move(point = gps.point, accuracy = 20, age = 0) {
          gps.point = point; gps.accuracy = accuracy;
          for (const callbacks of watches.values()) callbacks.success({ coords: { longitude: point[0], latitude: point[1], accuracy, speed: 2, heading: 90 }, timestamp: Date.now() - age });
        },
        fail(code) { for (const callbacks of [...watches.values()]) callbacks.error({ code }); },
        permission(state) { permission.state = state; permission.dispatchEvent(new Event("change")); },
        hidden(value) { hidden = value; document.dispatchEvent(new Event("visibilitychange")); },
      };
      Object.defineProperty(document, "hidden", { configurable: true, get: () => hidden });
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => hidden ? "hidden" : "visible" });
      navigator.geolocation.watchPosition = (success, error) => {
        gps.lastSuccess = success;
        const id = ++counter; gps.starts++; watches.set(id, { success, error });
        queueMicrotask(() => { if (!watches.has(id)) return; if (gps.mode === "granted") { gps.permission("granted"); gps.move(); } else error({ code: gps.mode === "unavailable" ? 2 : gps.mode === "timeout" ? 3 : 1 }); });
        return id;
      };
      navigator.geolocation.clearWatch = (id) => { gps.clears++; watches.delete(id); };
    });
    await context.route("**/api/**", async (route) => {
      const url = new URL(route.request().url());
      if (url.hostname !== "127.0.0.1") { requests.push({ kind: "blocked-external", path: url.hostname }); return route.abort(); }
      requests.push({ kind: route.request().method(), path: url.pathname });
      await route.fulfill({ status: 404, json: { message: "Provider disabled in deterministic GPS fixture." } });
    });
    if (failure) await context.route("**/data/travel-planner/lofoten-osm.json", (route) => route.fulfill({ status: 503, body: "Synthetic partial dataset failure" }));
    await p.goto(`http://127.0.0.1:3105/map#planner-engine=${engine}`);
    await p.bringToFront();
    const w = p.locator("#planner-workspace");
    await w.locator(engine === "leaflet" ? ".leaflet-container" : ".maplibregl-canvas").waitFor();
    await p.waitForTimeout(1200);
    const close = async () => { for (const name of ["Close fundraiser invitation", "Close newsletter signup"]) { const b = p.getByRole("button", { name, exact: true }); if (await b.isVisible()) await b.click(); } };
    await close();
    if (mobile) { await w.getByRole("button", { name: "Enter fullscreen", exact: true }).click(); if (await w.getByRole("button", { name: "Expand planner panel", exact: true }).isVisible()) await w.getByRole("button", { name: "Expand planner panel", exact: true }).click(); }
    return { p, context, w, close };
  }
  for (const engine of options.engine ? [options.engine] : ["leaflet", "maplibre"]) for (const mobile of options.mobile === undefined ? [false, true] : [options.mobile]) {
    const { p, context, w, close } = await prepare(engine, mobile);
    const prefix = `${engine}/${mobile ? "mobile" : "desktop"}`;
    try {
      const gps = (fn, args) => p.evaluate(fn, args);
      const view = async () => JSON.parse(await w.getAttribute("data-comparison-view"));
      const sameView = (a, b) => Math.abs(a.west - b.west) < .00001 && Math.abs(a.north - b.north) < .00001;
      const moved = async (point, accuracy = 20) => { await p.clock.runFor(1100); await gps(({ point, accuracy }) => window.__gps.move(point, accuracy), { point, accuracy }); await p.clock.runFor(100); await p.waitForTimeout(150); };
      check(`${prefix}: no automatic permission/watch`, await gps(() => window.__gps.starts) === 0);
      await w.getByRole("button", { name: "Scenic journeys", exact: true }).click();
      await w.getByRole("button", { name: "Customize this journey", exact: true }).click();
      await w.getByRole("button", { name: "On the road", exact: true }).click();
      await w.getByText("Enable location access to see your position and discover interesting places and useful services nearby.", { exact: true }).waitFor();
      check(`${prefix}: explanation precedes permission`, await gps(() => window.__gps.starts) === 0);
      check(`${prefix}: keyboard focus reaches permission choice`, await w.getByRole("button", { name: "Enable location", exact: true }).evaluate((element) => element === document.activeElement));
      await w.getByRole("button", { name: "Continue without location", exact: true }).click();
      check(`${prefix}: decline retains route and manual planning`, await gps(() => window.__gps.starts) === 0 && await w.getByRole("button", { name: "My route · 4/8", exact: true }).isVisible());
      await w.getByRole("button", { name: "Enable location", exact: true }).click();
      await w.getByRole("button", { name: "Enable location", exact: true }).click();
      await w.getByText("Location on.", { exact: false }).waitFor();
      await p.waitForTimeout(700);
      check(`${prefix}: exactly one watch and 5km default`, await gps(() => window.__gps.count()) === 1 && await w.getByRole("combobox", { name: "Nearby radius", exact: true }).inputValue() === "5");
      check(`${prefix}: nearby has real records and straight-line labels`, await w.locator("#planner-results li").count() > 0 && await w.locator("#planner-results").innerText().then((s) => s.includes("straight-line from GPS")));
      const baseline = requests.length, initial = await view();
      await moved([12.205, 65.475]);
      check(`${prefix}: GPS alone does not move camera`, sameView(initial, await view()));
      await w.getByRole("button", { name: "Show my location", exact: true }).click(); await p.waitForTimeout(200);
      const located = await view();
      check(`${prefix}: explicit centering preserves zoom`, Math.abs((initial.east - initial.west) - (located.east - located.west)) < .0001);
      await w.getByRole("button", { name: "Follow me", exact: true }).click();
      await p.clock.runFor(2200); await moved([12.35, 65.55]);
      await p.waitForFunction((before) => { const after = JSON.parse(document.getElementById("planner-workspace").getAttribute("data-comparison-view")); return Math.abs(after.west - before.west) > .00001 || Math.abs(after.north - before.north) > .00001; }, located);
      const followed = await view();
      check(`${prefix}: follow tracks movement preserving zoom ${JSON.stringify({ before: located, after: followed, active: await w.getByRole("button", { name: "Stop following", exact: true }).isVisible() })}`, !sameView(located, followed) && Math.abs((located.east - located.west) - (followed.east - followed.west)) < .0001);
      await w.getByRole("button", { name: "Stop following", exact: true }).click();
      const stopped = await view(); await moved([12.36, 65.56]);
      check(`${prefix}: Stop following keeps GPS but stops camera`, sameView(stopped, await view()) && await gps(() => window.__gps.count()) === 1);
      await w.getByRole("button", { name: "Follow me", exact: true }).click();
      const map = w.locator(engine === "leaflet" ? ".leaflet-container" : ".maplibregl-canvas"), box = await map.boundingBox();
      await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down(); await p.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2 + 30, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(300);
      check(`${prefix}: manual pan pauses follow`, await w.getByRole("button", { name: "Follow me", exact: true }).isVisible());
      const manual = await view(); await moved([12.22, 65.49]);
      check(`${prefix}: paused follow leaves manual camera alone`, sameView(manual, await view()));
      await w.getByRole("button", { name: "Follow me", exact: true }).click();
      await w.getByRole("button", { name: "Show full route", exact: true }).click(); await p.waitForTimeout(250);
      check(`${prefix}: route fit stops follow without losing route`, await w.getByRole("button", { name: "Follow me", exact: true }).isVisible() && await w.getByRole("button", { name: "My route · 4/8", exact: true }).isVisible());
      const fitted = await view(); await moved([12.23, 65.5]); check(`${prefix}: fit is not overridden`, sameView(fitted, await view()));
      await w.getByRole("combobox", { name: "Nearby radius", exact: true }).selectOption("25");
      const distances = await w.locator("#planner-results li small").filter({ hasText: "straight-line from GPS" }).allTextContents();
      const values = distances.map((s) => Number(/([\d.]+) km straight-line/.exec(s)?.[1]));
      check(`${prefix}: nearest ranking and radius`, values.length > 0 && values.every((n, i) => Number.isFinite(n) && n <= 25 && (!i || n >= values[i - 1])));
      await w.getByRole("button", { name: /^Categories ·/ }).click();
      await w.getByRole("button", { name: "Clear categories", exact: true }).click();
      await w.getByRole("button", { name: "Fuel", exact: true }).click();
      check(`${prefix}: category applied before nearby cap`, await w.locator("#planner-results li").count() > 0 && (await w.locator("#planner-results li").allTextContents()).every((s) => s.includes("Fuel")));
      await w.locator("#planner-results li button").first().click();
      await w.getByRole("button", { name: "Add to route", exact: true }).click();
      check(`${prefix}: nearby detail adds an existing licensed place`, await w.getByRole("button", { name: "My route · 5/8", exact: true }).isVisible());
      await w.locator("aside > div").first().getByRole("button", { name: "Explore", exact: true }).click();
      await moved([12.23, 65.5], 500);
      check(`${prefix}: low accuracy shown and following disabled`, await w.getByRole("status").filter({ hasText: "Low accuracy." }).isVisible() && await w.getByRole("button", { name: "Follow me", exact: true }).isDisabled());
      await moved([13.05, 67.93]); await p.waitForTimeout(800);
      check(`${prefix}: GPS Lofoten loads regional data independently of viewport`, (await w.locator("#planner-results").innerText()).includes("straight-line from GPS"));
      await moved([10.75, 59.91]);
      check(`${prefix}: outside detailed coverage is explicit`, (await w.locator("#planner-results").innerText()).includes("Limited regional coverage"));
      await moved([12.2037, 65.4749]);
      // Restore all categories for readable, representative screenshots.
      await w.getByRole("button", { name: /^Categories ·/ }).click();
      await w.getByRole("button", { name: "Show all categories", exact: true }).click();
      await w.getByRole("button", { name: "Close category filters", exact: true }).click();
      await w.getByRole("combobox", { name: "Nearby radius", exact: true }).selectOption("5");
      const closePlace = w.getByRole("button", { name: "Close place details", exact: true });
      if (await closePlace.isVisible()) await closePlace.click();
      for (let zoom = 0; zoom < 8 && (await view()).zoom < 12; zoom++) { await w.getByRole("button", { name: "Zoom in", exact: true }).click(); await p.waitForTimeout(150); }
      await w.getByRole("button", { name: "Show my location", exact: true }).click();
      await close();
      if (mobile) await w.locator("#planner-panel-content").evaluate((element) => { const results = element.querySelector("#planner-results"); element.scrollTop += results.getBoundingClientRect().top - element.getBoundingClientRect().top; });
      await p.evaluate(() => { const label = document.createElement("div"); label.textContent = "Simulated GPS · local Phase 4D.1 test"; label.style.cssText = "position:fixed;right:8px;bottom:5px;z-index:5000;background:#173337;color:white;padding:4px 8px;font:12px sans-serif"; document.getElementById("planner-workspace").append(label); });
      const filename = `${output}/${engine}-${mobile ? "mobile" : "desktop"}.png`;
      await p.clock.runFor(1500); await p.waitForTimeout(1000);
      await w.screenshot({ path: filename }); snapshots.push(filename);
      check(`${prefix}: GPS changes made no provider requests`, requests.length === baseline);
      check(`${prefix}: no horizontal overflow`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await gps(() => window.__gps.hidden(true)); await p.waitForTimeout(100);
      check(`${prefix}: hidden page clears watch, markers and results`, await gps(() => window.__gps.count()) === 0 && await w.locator("#planner-results li").count() === 0);
      await gps(() => window.__gps.hidden(false)); await p.waitForTimeout(100);
      check(`${prefix}: foreground does not silently restart`, await gps(() => window.__gps.count()) === 0);
      await w.getByRole("button", { name: "Enable location", exact: true }).click(); await w.getByRole("button", { name: "Enable location", exact: true }).click(); await p.waitForTimeout(200);
      await gps(() => window.__gps.permission("denied")); await p.waitForTimeout(100);
      check(`${prefix}: permission revocation clears watch`, await gps(() => window.__gps.count()) === 0 && await w.getByText("To re-enable location", { exact: false }).isVisible());
      await gps(() => { window.__gps.mode = "dismissed"; window.__gps.permission("prompt"); });
      await w.getByRole("button", { name: "Enable location", exact: true }).click(); await w.getByRole("button", { name: "Enable location", exact: true }).click(); await p.waitForTimeout(100);
      check(`${prefix}: dismissed/denied permission keeps route usable`, await gps(() => window.__gps.count()) === 0 && await w.getByRole("button", { name: "My route · 5/8", exact: true }).isVisible());
      await gps(() => { window.__gps.mode = "unavailable"; });
      await w.getByRole("button", { name: "Enable location", exact: true }).click(); await w.getByRole("button", { name: "Enable location", exact: true }).click(); await p.waitForTimeout(100);
      check(`${prefix}: unavailable is clear and watch cleaned`, await gps(() => window.__gps.count()) === 0 && await w.getByText("Location is unavailable.", { exact: false }).isVisible());
      await gps(() => { window.__gps.mode = "granted"; });
      await w.getByRole("button", { name: "Enable location", exact: true }).click(); await w.getByRole("button", { name: "Enable location", exact: true }).click(); await p.waitForTimeout(100);
      await p.clock.fastForward(50_000); await p.waitForTimeout(200);
      check(`${prefix}: stale fixes suspend nearby`, await w.getByText("Position is stale.", { exact: false }).isVisible() && await w.locator("#planner-results li").count() === 0);
      await gps(() => window.__gps.move()); await p.waitForTimeout(150); await close();
      await w.getByRole("button", { name: "Stop location", exact: true }).click();
      check(`${prefix}: explicit Stop clears location and retains route`, await gps(() => window.__gps.count()) === 0 && await w.getByRole("button", { name: "My route · 5/8", exact: true }).isVisible());
      await gps(() => window.__gps.lastSuccess({ coords: { longitude: 12.2, latitude: 65.4, accuracy: 20 }, timestamp: Date.now() })); await p.waitForTimeout(100);
      check(`${prefix}: generation guard rejects a late stopped-watch callback`, await w.locator("#planner-results li").count() === 0 && await gps(() => window.__gps.count()) === 0);
      await w.getByRole("button", { name: "Enable location", exact: true }).click(); await w.getByRole("button", { name: "Enable location", exact: true }).click(); await p.waitForTimeout(100);
      if (await w.getByRole("button", { name: "Exit fullscreen", exact: true }).isVisible()) await w.getByRole("button", { name: "Exit fullscreen", exact: true }).click();
      await p.getByRole("button", { name: "Show existing map", exact: true }).click();
      check(`${prefix}: unmount cleans watch`, await gps(() => window.__gps.count()) === 0);
    } catch (error) { await w.screenshot({ path: `${output}/failure-${engine}-${mobile ? "mobile" : "desktop"}.png` }).catch(() => {}); throw error; }
    finally { await context.close(); }
  }
  if (options.partial !== false) {
  const partial = await prepare("leaflet", false, true);
  try {
    await partial.p.evaluate(() => { window.__gps.point = [13.05, 67.93]; });
    await partial.w.getByRole("button", { name: "On the road", exact: true }).click(); await partial.w.getByRole("button", { name: "Enable location", exact: true }).click();
    await partial.w.locator("#planner-results > p[role=status]").filter({ hasText: "Regional dataset unavailable in part." }).waitFor();
    check("partial regional dataset failure distinguished from missing facilities", true);
  } finally { await partial.context.close(); }
  }
  check("no uncaught browser errors", errors.length === 0);
  const result = { passed, assertions: passed.length, requests, errors, screenshots: snapshots, note: "Deterministic mocked GPS/permission/error/visibility callbacks, Chromium desktop/mobile emulation. No actual GPS or background-tracking claim. All application provider APIs intercepted." };
  await writeFile(`${output}/browser-results-${options.engine ?? "both"}-${options.mobile === undefined ? "both" : options.mobile ? "mobile" : "desktop"}.json`, JSON.stringify(result, null, 2));
  return result;
}
