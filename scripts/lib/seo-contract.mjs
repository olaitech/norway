// Bounded checks for this project's generated HTML/XML, not a browser, XML
// validator, rich-results validator or authorization test.
function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/gs)]
    .map((match) => [match[1].toLowerCase(), match[3].replaceAll("&amp;", "&")]));
}

function matchesUrl(actual, expected) {
  try { return new URL(actual).href === new URL(expected).href; } catch { return false; }
}

export function inspectPublicHtml(html, expectedCanonical, { allowNoindex = false } = {}) {
  const errors = [];
  const warnings = [];
  const tags = [...html.matchAll(/<(?:meta|link)\b[^>]*>/gi)].map((match) => attributes(match[0]));
  const canonical = tags.filter((tag) => tag.rel?.toLowerCase() === "canonical");
  if (canonical.length !== 1 || !matchesUrl(canonical[0].href, expectedCanonical)) errors.push("Expected exactly one matching server-HTML canonical");
  const titles = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  if (titles.length !== 1 || !titles[0][1].trim()) errors.push("Expected one nonempty title");
  const descriptions = tags.filter((tag) => tag.name?.toLowerCase() === "description");
  if (descriptions.length !== 1 || !descriptions[0].content?.trim()) errors.push("Expected one nonempty description");
  const headings = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  if (headings.length !== 1 || !headings[0][1].replace(/<[^>]+>/g, "").trim()) errors.push("Expected one visible H1 in server HTML");
  const openGraph = tags.filter((tag) => tag.property === "og:url");
  if (!openGraph.length) warnings.push("Optional Open Graph URL missing");
  else if (openGraph.length !== 1 || !matchesUrl(openGraph[0].content, expectedCanonical)) errors.push("Open Graph URL must match canonical");
  if (!allowNoindex && tags.some((tag) => /^(robots|googlebot)$/i.test(tag.name ?? "") && /\b(noindex|none)\b/i.test(tag.content ?? ""))) errors.push("Public page has a noindex directive");
  const types = [];
  for (const script of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (attributes(script[1]).type !== "application/ld+json") continue;
    try {
      const data = JSON.parse(script[2]);
      const nodes = Array.isArray(data) ? data : data?.["@graph"] ?? [data];
      types.push(...nodes.flatMap((node) => node?.["@type"] ?? []));
    } catch { errors.push("Malformed JSON-LD"); }
  }
  return { errors, warnings, types };
}

export function inspectSitemap(xml, origin, { forbiddenPaths = [], now = new Date() } = {}) {
  const errors = [];
  const urls = [];
  const seen = new Set();
  const entries = [...xml.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/gi)];
  if (!entries.length || entries.length > 100) return { errors: ["Expected 1–100 sitemap entries for this bounded check"], urls };
  for (const [, entry] of entries) {
    const locations = [...entry.matchAll(/<loc>([^<]*)<\/loc>/g)];
    if (locations.length !== 1) { errors.push("Each sitemap entry needs exactly one loc"); continue; }
    const location = locations[0][1].replaceAll("&amp;", "&");
    let url;
    try { url = new URL(location); } catch { errors.push("Invalid sitemap URL"); continue; }
    if (url.origin !== origin || url.username || url.password || url.search || url.hash || forbiddenPaths.includes(url.pathname) || /^\/(?:api|admin|account|plans|preview)(?:\/|$)/.test(url.pathname)) {
      errors.push(`Unapproved sitemap URL: ${url.pathname}`);
      continue;
    }
    if (seen.has(url.href)) errors.push(`Duplicate sitemap URL: ${url.pathname}`);
    seen.add(url.href);
    urls.push(url);
    for (const [, value] of entry.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)) {
      const date = new Date(value);
      const calendarDate = new Date(`${value.slice(0, 10)}T00:00:00Z`);
      if (!/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(value) || !Number.isFinite(date.getTime()) || !Number.isFinite(calendarDate.getTime()) || calendarDate.toISOString().slice(0, 10) !== value.slice(0, 10) || date > now) {
        errors.push(`Invalid or future lastmod: ${url.pathname}`);
      }
    }
  }
  return { errors, urls };
}
