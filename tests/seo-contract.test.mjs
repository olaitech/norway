import test from "node:test";
import assert from "node:assert/strict";
import { inspectPublicHtml, inspectSitemap } from "../scripts/lib/seo-contract.mjs";

const origin = "https://tripsnorway.com";
const html = `<title>Norway map</title><meta content="Useful map" name="description"><link href="${origin}/map" rel="canonical"><meta content="${origin}/map" property="og:url"><h1>Norway <span>map</span></h1><script type="application/ld+json">{"@context":"https://schema.org","@type":"BreadcrumbList"}</script>`;
const sitemap = (entries) => `<urlset>${entries}</urlset>`;
const entry = (path, lastmod = "") => `<url><loc>${origin}${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`;

test("HTML contract accepts generated metadata independent of attribute order", () => {
  assert.deepEqual(inspectPublicHtml(html, `${origin}/map`), {errors:[], warnings:[], types:["BreadcrumbList"]});
  const home = html.replaceAll(`${origin}/map`, origin);
  assert.deepEqual(inspectPublicHtml(home, `${origin}/`).errors, []);
});

test("HTML contract rejects canonical conflicts, missing content and invalid structured data", () => {
  assert.ok(inspectPublicHtml(html.replace('href="', 'href="https://other.example/'), `${origin}/map`).errors.some(value=>value.includes("canonical")));
  assert.ok(inspectPublicHtml(html + `<link rel="canonical" href="${origin}/map">`, `${origin}/map`).errors.length);
  assert.ok(inspectPublicHtml(html.replace(/<h1>.*?<\/h1>/, ""), `${origin}/map`).errors.some(value=>value.includes("H1")));
  assert.ok(inspectPublicHtml(html.replace('"BreadcrumbList"', 'invalid'), `${origin}/map`).errors.includes("Malformed JSON-LD"));
  assert.ok(inspectPublicHtml(html + '<meta name="robots" content="none">', `${origin}/map`).errors.some(value=>value.includes("noindex")));
  const missingOg = inspectPublicHtml(html.replace(/<meta content="[^"]*" property="og:url">/, ""), `${origin}/map`);
  assert.equal(missingOg.warnings.length, 1);
  assert.deepEqual(missingOg.errors, []);
});

test("sitemap permits unknown lastmod to be omitted but rejects impossible and future dates", () => {
  const now = new Date("2026-12-30T12:00:00Z");
  assert.deepEqual(inspectSitemap(sitemap(entry("/map") + entry("/routes", "2026-08-03")), origin, {now}).errors, []);
  for (const value of ["2026-02-31", "2027-01-01", "2026-10-01T12:00:00", "yesterday"]) {
    assert.ok(inspectSitemap(sitemap(entry("/map",value)), origin,{now}).errors.length, value);
  }
});

test("sitemap rejects query/hash/redirect/private/external/duplicate entries and excessive fan-out", () => {
  for (const path of ["/map?zoom=8", "/map#filters", "/plans/private", "/admin", "/preview/draft", "/norway-itinerary-7-days"]) {
    assert.ok(inspectSitemap(sitemap(entry(path)),origin,{forbiddenPaths:["/norway-itinerary-7-days"]}).errors.length,path);
  }
  assert.ok(inspectSitemap(sitemap(entry("/map")).replace(origin,"https://other.example"),origin).errors.length);
  assert.ok(inspectSitemap(sitemap(entry("/map").repeat(2)),origin).errors.length);
  assert.ok(inspectSitemap(sitemap(entry("/map").repeat(101)),origin).errors.length);
  assert.ok(inspectSitemap(sitemap(""),origin).errors.length);
});
