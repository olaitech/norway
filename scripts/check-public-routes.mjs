import { inspectPublicHtml, inspectSitemap } from "./lib/seo-contract.mjs";

const BASE_ORIGIN = process.env.CHECK_ROUTES_ORIGIN ?? "http://localhost:3000";
// Must stay aligned with src/config/site.ts.
const SITE_URL = "https://tripsnorway.com";
const CANONICAL_HOST = new URL(SITE_URL).hostname.toLowerCase();
const LEGACY_DEPLOYMENT_DOMAINS = [
  "norway-umber.vercel.app",
  "norway-git-main-olaitechs-projects.vercel.app",
];

const expectedPublicRoutes = [
  "/",
  "/destinations",
  "/destinations/lofoten-islands",
  "/destinations/senja",
  "/destinations/helgeland-coast",
  "/destinations/tromso",
  "/routes",
  "/routes/helgeland-coast-road-trip",
  "/routes/lofoten-road-trip",
  "/journal",
  "/map",
  "/about",
  "/responsible-travel",
  "/contact",
  "/privacy",
  "/privacy-settings",
  "/terms",
  "/best-time-to-visit-norway",
  "/northern-lights-norway",
  "/norway-road-trip-routes",
  "/norway-itinerary-7-days",
  "/norway-itinerary-10-days",
  "/fjords-of-norway",
  "/guides/best-hikes-in-senja",
];

const expectedRedirects = new Map([
  ["/norway-road-trip-routes", "/routes"],
  ["/norway-itinerary-7-days", "/routes/lofoten-road-trip"],
  ["/norway-itinerary-10-days", "/routes/helgeland-coast-road-trip"],
]);

const legacyRedirects = new Map([
  ["/lofoten", "/destinations/lofoten-islands"],
  ["/lofoten-travel-guide", "/destinations/lofoten-islands"],
]);

const requiredSitemapRoutes = [
  "/",
  "/destinations",
  "/destinations/lofoten-islands",
  "/destinations/senja",
  "/destinations/helgeland-coast",
  "/destinations/tromso",
  "/routes",
  "/routes/helgeland-coast-road-trip",
  "/routes/lofoten-road-trip",
  "/journal",
  "/map",
  "/about",
  "/responsible-travel",
  "/contact",
  "/privacy",
  "/privacy-settings",
  "/terms",
  "/best-time-to-visit-norway",
  "/northern-lights-norway",
  "/fjords-of-norway",
  "/guides/best-hikes-in-senja",
];

let errors = 0;
let checks = 0;
let warnings = 0;
const checkedStatuses = new Map();

function ok(message) {
  checks += 1;
  console.log(`[ok] ${message}`);
}

function fail(message) {
  checks += 1;
  errors += 1;
  console.error(`[error] ${message}`);
}

function normalizeLocation(location) {
  if (!location) {
    return null;
  }

  try {
    const resolved = new URL(location, BASE_ORIGIN);
    return `${resolved.pathname}${resolved.search}`;
  } catch {
    return location;
  }
}

async function fetchRoute(route) {
  const url = new URL(route, BASE_ORIGIN);
  return fetch(url, {
    method: "GET",
    redirect: "manual",
    signal: AbortSignal.timeout(15_000),
    headers: {
      accept: "text/html,*/*",
    },
  });
}

function validatePublicHtml(route, html, response) {
  const expectedCanonical = new URL(route.split("?")[0], SITE_URL).href;
  const report = inspectPublicHtml(html, expectedCanonical);
  const targetIsPublic = [CANONICAL_HOST, `www.${CANONICAL_HOST}`].includes(new URL(BASE_ORIGIN).hostname);
  const robotsHeader = response.headers.get("x-robots-tag") ?? "";
  if (targetIsPublic && /\b(noindex|none)\b/i.test(robotsHeader)) report.errors.push("Public host sends X-Robots-Tag noindex");
  if (!targetIsPublic && !/\bnoindex\b/i.test(robotsHeader)) report.errors.push("Non-public host must retain X-Robots-Tag noindex");
  if (route.startsWith("/map") && !report.types.includes("BreadcrumbList")) report.errors.push("Map breadcrumb JSON-LD missing");
  for (const issue of report.warnings) {
    if (route.startsWith("/map")) report.errors.push(issue);
    else { warnings += 1; console.warn(`[warn] ${route}: ${issue} (ongoing metadata completeness; canonical remains separately enforced)`); }
  }
  for (const issue of report.errors) fail(`${route}: ${issue}`);
  if (!report.errors.length) ok(`${route} server HTML metadata, canonical, H1, JSON-LD syntax and host indexing policy`);
}

function validateStatus(route, response, expectedRedirectTarget = null) {
  checkedStatuses.set(route, response.status);
  if (expectedRedirectTarget) {
    if (![307, 308].includes(response.status)) {
      fail(`${route} expected redirect but returned HTTP ${response.status}`);
      return;
    }

    const location = normalizeLocation(response.headers.get("location"));
    if (location !== expectedRedirectTarget) {
      fail(
        `${route} redirects to ${location ?? "<missing>"} instead of ${expectedRedirectTarget}`,
      );
      return;
    }

    ok(`${route} redirects (${response.status}) to ${expectedRedirectTarget}`);
    return;
  }

  if (response.status !== 200) {
    fail(`${route} expected HTTP 200 but returned ${response.status}`);
    return;
  }

  ok(`${route} returned HTTP 200`);
}

function validateSitemapDomains(sitemapXml) {
  const escapedSiteUrl = SITE_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const vercelUrlMatches = sitemapXml.match(/https:\/\/[a-z0-9-]+\.vercel\.app/gi) ?? [];

  for (const match of vercelUrlMatches) {
    if (new URL(match).hostname.toLowerCase() !== CANONICAL_HOST) {
      fail(`Sitemap contains non-canonical Vercel domain: ${match}`);
    }
  }

  if (!new RegExp(escapedSiteUrl, "i").test(sitemapXml)) {
    fail(`Sitemap does not contain canonical base URL: ${SITE_URL}`);
  } else {
    ok(`Sitemap contains canonical base URL: ${SITE_URL}`);
  }

  for (const legacyDomain of LEGACY_DEPLOYMENT_DOMAINS) {
    if (sitemapXml.includes(legacyDomain)) {
      fail(`Sitemap still contains legacy deployment domain ${legacyDomain}`);
    } else {
      ok(`Sitemap does not contain legacy deployment domain ${legacyDomain}`);
    }
  }
}

function validateSitemapRoutes(sitemapXml) {
  for (const route of requiredSitemapRoutes) {
    const absolute = `${SITE_URL}${route}`;
    if (!sitemapXml.includes(absolute)) {
      fail(`Sitemap is missing required route: ${absolute}`);
    } else {
      ok(`Sitemap contains ${absolute}`);
    }
  }
}

async function run() {
  console.log(`Checking public routes against ${BASE_ORIGIN}\n`);
  let mapHtml = "";

  for (const route of expectedPublicRoutes) {
    const response = await fetchRoute(route);
    validateStatus(route, response, expectedRedirects.get(route) ?? null);
    if (response.status === 200 && !expectedRedirects.has(route)) {
      const html = await response.text();
      validatePublicHtml(route, html, response);
      if (route === "/map") mapHtml = html;
    }
  }

  console.log("\nChecking legacy Lofoten redirects");
  for (const [route, destination] of legacyRedirects) {
    const response = await fetchRoute(route);
    validateStatus(route, response, destination);
  }

  console.log("\nChecking robots.txt");
  const robotsResponse = await fetchRoute("/robots.txt");
  if (robotsResponse.status !== 200) {
    fail(`/robots.txt expected HTTP 200 but returned ${robotsResponse.status}`);
  } else {
    ok("/robots.txt returned HTTP 200");
    const robotsText = await robotsResponse.text();
    const expectedSitemapLine = `${SITE_URL}/sitemap.xml`;
    if (!robotsText.includes(expectedSitemapLine)) {
      fail(`/robots.txt missing sitemap URL ${expectedSitemapLine}`);
    } else {
      ok(`/robots.txt contains sitemap URL ${expectedSitemapLine}`);
    }
  }

  console.log("\nChecking sitemap.xml");
  const sitemapResponse = await fetchRoute("/sitemap.xml");
  if (sitemapResponse.status !== 200) {
    fail(`/sitemap.xml expected HTTP 200 but returned ${sitemapResponse.status}`);
  } else {
    ok("/sitemap.xml returned HTTP 200");
    const sitemapXml = await sitemapResponse.text();
    validateSitemapDomains(sitemapXml);
    validateSitemapRoutes(sitemapXml);
    const report = inspectSitemap(sitemapXml, SITE_URL, { forbiddenPaths: [...expectedRedirects.keys(), ...legacyRedirects.keys()] });
    for (const issue of report.errors) fail(issue);
    if (!report.errors.length) ok(`All ${report.urls.length} sitemap entries use canonical, bounded public URLs and valid optional dates`);
    // All requests stay on the selected target, never a URL supplied by XML.
    for (const url of report.urls) {
      if (expectedPublicRoutes.includes(url.pathname)) continue;
      const response = await fetchRoute(url.pathname);
      validateStatus(url.pathname, response);
      if (response.status === 200) validatePublicHtml(url.pathname, await response.text(), response);
    }
  }

  console.log("\nMap server-HTML internal navigation");
  const mapLinks = new Set([...mapHtml.matchAll(/<a\b[^>]*\bhref="(\/(?!\/)[^"]*)"/g)]
    .map((match) => match[1].replaceAll("&amp;", "&")));
  if (!mapLinks.size || mapLinks.size > 80) fail("Expected 1–80 unique map internal links for this bounded check");
  else for (const href of mapLinks) {
    const url = new URL(href, SITE_URL);
    if (url.pathname === "/map" && url.search) { fail("Map emits crawlable filter/route query links"); continue; }
    // Only page navigation; never call APIs or fetch external origins/assets.
    if (/^\/(?:api|_next)(?:\/|$)/.test(url.pathname) || /\.[a-z0-9]+$/i.test(url.pathname)) continue;
    const status = checkedStatuses.get(url.pathname) ?? (await fetchRoute(url.pathname)).status;
    if ([200, 301, 302, 307, 308].includes(status)) ok(`Map internal link resolves: ${url.pathname}`);
    else fail(`Map internal link returned ${status}: ${url.pathname}`);
  }

  console.log("\nMap query variants and missing-page status");
  for (const query of ["?zoom=9&category=charging", "?lat=66.02&lon=12.63&sort=distance", "?origin=example&destination=sample&preview=true"]) {
    const route = `/map${query}`;
    const response = await fetchRoute(route);
    validateStatus(route, response);
    if (response.status === 200) {
      const html = await response.text();
      validatePublicHtml(route, html, response);
      if (html.includes("Development preview · never enabled in production")) fail("Query parameters exposed the development planner");
      else ok("Query parameters cannot enable development preview");
    }
  }
  const missing = await fetchRoute("/destinations/seo-standard-missing-destination");
  if (missing.status === 404) ok("Unknown destination returns 404, not a soft 404");
  else fail(`Unknown destination returned ${missing.status}, expected 404`);

  console.log("\nSummary");
  console.log(`Checks: ${checks}`);
  console.log(`Errors: ${errors}`);
  console.log(`Warnings: ${warnings}`);

  if (errors > 0) {
    process.exitCode = 1;
  }
}

run().catch((error) => {
  console.error("[error] Route check failed with an unhandled error.");
  console.error(error);
  process.exitCode = 1;
});
