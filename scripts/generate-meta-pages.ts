/**
 * Post-build script: generate per-route HTML files with correct <title> and <meta description>.
 *
 * The SPA serves a single index.html for all routes. This script copies that file for each
 * known route and patches the title/description so web crawlers see the right metadata
 * even without executing JavaScript.
 *
 * Run after `vite build` via the postbuild npm script.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const DIST = join(ROOT, "dist/public");

// ── Helpers ────────────────────────────────────────────────────────────────

function readIndex(): string {
  return readFileSync(join(DIST, "index.html"), "utf-8");
}

const SITE = "https://schimmilab.de";

/** Canonical form: trailing slash (nginx serves <route>/index.html), root stays "/". */
function canonicalUrl(routePath: string): string {
  if (routePath === "/" || routePath === "") return `${SITE}/`;
  return `${SITE}${routePath.replace(/\/+$/, "")}/`;
}

/** Replace exactly one occurrence or fail the build: a changed Vite output must not silently undo the patch. */
function replaceOnce(html: string, re: RegExp, replacement: string, label: string): string {
  const hits = html.match(new RegExp(re.source, "g")) ?? [];
  if (hits.length !== 1) throw new Error(`generate-meta-pages: expected 1 × ${label}, found ${hits.length}`);
  return html.replace(re, replacement);
}

function patchHtml(
  html: string,
  title: string,
  description: string,
  h1: string,
  routePath: string,
  ogType: "website" | "article" = "website",
  notice?: string,
  links?: { heading: string; items: { href: string; title: string }[] }[]
): string {
  // Inject static skeleton inside #root so crawlers without JS see:
  // - a skip link  → fixes a11y/skip-link
  // - a <main> landmark → fixes a11y/landmark-one-main
  // - an <h1>  → fixes core/h1
  // - the description as visible text → improves content/word-count
  // React replaces #root content entirely on first render, so no hydration conflict.
  // Site-wide nav links so crawlers without JS see internal links + the legally
  // required Impressum/Datenschutz links on every page. Trailing slashes match
  // the pre-rendered directory URLs and avoid 301 redirect chains.
  const nav =
    `<nav aria-label="Hauptnavigation"><a href="/">Schimmilab Startseite</a><a href="/experimente/">Experimente</a>` +
    `<a href="/infrastruktur/">Infrastruktur</a><a href="/gedankenraum/">Gedankenraum</a>` +
    `<a href="/medien/">Medien</a><a href="/impressum/">Impressum</a>` +
    `<a href="/datenschutz/">Datenschutz</a></nav>`;
  // Overview pages list their articles as real links (Search Console 12.12.2026: the rendered cards were buttons
  // and the static HTML linked to no article at all, so Google found articles only through the sitemap).
  const lists = (links ?? [])
    .filter((l) => l.items.length > 0)
    .map((l) => `<section><h2>${escapeHtml(l.heading)}</h2><ul>${l.items
      .map((i) => `<li><a href="${escapeAttr(i.href)}">${escapeHtml(i.title)}</a></li>`).join("")}</ul></section>`)
    .join("");
  const skeleton = `<div id="root"><a href="#main-content" style="position:absolute;left:-9999px;top:0">Zum Inhalt springen</a>${nav}<main id="main-content"><h1>${escapeHtml(h1)}</h1><p>${escapeHtml(description)}</p>${notice ? `<aside role="note"><p>${escapeHtml(notice)}</p></aside>` : ""}${lists}</main></div>`;
  const url = canonicalUrl(routePath);
  const t = escapeAttr(title);
  const d = escapeAttr(description);
  const patches: [RegExp, string, string][] = [
    [/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`, "title"],
    [/<meta name="description" content="[^"]*"/, `<meta name="description" content="${d}"`, "description"],
    [/<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${url}"`, "canonical"],
    [/<meta property="og:type" content="[^"]*"/, `<meta property="og:type" content="${ogType}"`, "og:type"],
    [/<meta property="og:url" content="[^"]*"/, `<meta property="og:url" content="${url}"`, "og:url"],
    [/<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${t}"`, "og:title"],
    [/<meta property="og:description" content="[^"]*"/, `<meta property="og:description" content="${d}"`, "og:description"],
    [/<meta name="twitter:title" content="[^"]*"/, `<meta name="twitter:title" content="${t}"`, "twitter:title"],
    [/<meta name="twitter:description" content="[^"]*"/, `<meta name="twitter:description" content="${d}"`, "twitter:description"],
    [/<div id="root"><\/div>/, skeleton, "#root"],
  ];
  return patches.reduce((acc, [re, rep, label]) => replaceOnce(acc, re, rep, label), html);
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeAttr(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function writeRoute(routePath: string, html: string): void {
  const dir = join(DIST, routePath.replace(/^\//, ""));
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html, "utf-8");
  console.log(`  ✓ ${routePath}`);
}

// ── Read data files (plain text, no TS execution needed) ───────────────────

function extractStringField(src: string, field: string): string | null {
  // Matches: field: `...` or field: "..."
  const m = src.match(new RegExp(`\\b${field}:\\s*[\`"]([\\s\\S]*?)[\`"]`));
  return m ? m[1].replace(/\\n/g, " ").trim() : null;
}

interface PageData {
  id: string;
  title: string;
  excerpt: string;
}

function parseDataFile(filePath: string): PageData[] {
  const src = readFileSync(filePath, "utf-8");
  const results: PageData[] = [];
  // Split on object literals in the array
  const objectPattern = /\{\s*id:\s*[`"]([^`"]+)[`"][^}]*title:\s*[`"]([\s\S]*?)[`"][^}]*excerpt:\s*[`"]([\s\S]*?)[`"]/g;
  let m: RegExpExecArray | null;
  while ((m = objectPattern.exec(src)) !== null) {
    results.push({
      id: m[1],
      title: m[2].replace(/\\n/g, " ").trim(),
      excerpt: m[3].replace(/\\n/g, " ").trim(),
    });
  }
  return results;
}

// ── sitemap.xml + robots.txt ───────────────────────────────────────────────

/** id -> ISO date (YYYY-MM-DD) from the `date:` field of a data file. */
function parseDates(filePath: string): Map<string, string> {
  const src = readFileSync(filePath, "utf-8");
  const out = new Map<string, string>();
  const re = /\bid:\s*[`"]([^`"]+)[`"][\s\S]*?\bdate:\s*"(\d{4}-\d{2}-\d{2})"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) out.set(m[1], m[2]);
  return out;
}

function maxDate(dates: Iterable<string | undefined>): string | undefined {
  let best: string | undefined;
  for (const d of dates) if (d && (!best || d > best)) best = d;
  return best;
}

function xmlEscape(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function generateSitemapAndRobots(staticPaths: string[], experimentIds: string[], thoughtIds: string[]): void {
  const expDates = parseDates(join(ROOT, "client/src/data/experiments.ts"));
  const thoughtDates = parseDates(join(ROOT, "client/src/data/thoughts.ts"));
  const expMax = maxDate(expDates.values());
  const thoughtMax = maxDate(thoughtDates.values());
  // lastmod only where a real date exists (lists = newest entry); no build date.
  const listLastmod: Record<string, string | undefined> = {
    "/": maxDate([expMax, thoughtMax]),
    "/experimente": expMax,
    "/gedankenraum": thoughtMax,
  };
  const entries: { loc: string; lastmod?: string }[] = [
    { loc: canonicalUrl("/"), lastmod: listLastmod["/"] },
    ...staticPaths.map((p) => ({ loc: canonicalUrl(p), lastmod: listLastmod[p] })),
    ...experimentIds.map((id) => ({ loc: canonicalUrl(`/experimente/${id}`), lastmod: expDates.get(id) })),
    ...thoughtIds.map((id) => ({ loc: canonicalUrl(`/gedankenraum/${id}`), lastmod: thoughtDates.get(id) })),
  ];
  const body = entries
    .map(
      (e) =>
        `  <url>\n    <loc>${xmlEscape(e.loc)}</loc>\n` +
        (e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>\n` : "") +
        `  </url>`
    )
    .join("\n");
  writeFileSync(
    join(DIST, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
    "utf-8"
  );
  writeFileSync(join(DIST, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`, "utf-8");
  console.log(`  ✓ sitemap.xml (${entries.length} URLs) + robots.txt`);
}

// ── Static routes ──────────────────────────────────────────────────────────

interface StaticRoute {
  path: string;
  title: string;
  h1: string;
  description: string;
}

const STATIC_ROUTES: StaticRoute[] = [
  {
    path: "/experimente",
    title: "Experimente – Schimmilab | DevOps, KI & Self-Hosting",
    h1: "Experimente",
    description:
      "Dokumentierte Experimente rund um DevOps, KI, Self-Hosting und Raspberry Pi. Hypothesen, Umsetzungen und ehrliche Ergebnisse aus dem Lab.",
  },
  {
    path: "/infrastruktur",
    title: "Infrastruktur – Schimmilab | Homelab & Self-Hosted Stack",
    h1: "Infrastruktur",
    description:
      "Die technische Infrastruktur von Schimmilab: Hetzner VPS, Docker, Traefik, Self-Hosted-Dienste und Homelab-Aufbau im Detail dokumentiert.",
  },
  {
    path: "/gedankenraum",
    title: "Gedankenraum – Schimmilab | KI, Technik & Reflexion",
    h1: "Gedankenraum",
    description:
      "Artikel und Reflexionen wo Technik auf Bewusstsein trifft: KI als Werkzeug, Systemdenken, Self-Hosting-Philosophie und digitale Autonomie.",
  },
  {
    path: "/medien",
    title: "Medien – Schimmilab | Empfehlungen für Tech & KI",
    h1: "Medien",
    description:
      "Kuratierte Empfehlungen aus dem Schimmilab-Universum: Bücher, Podcasts und Videos zu Technik, KI, DevOps und Bewusstsein.",
  },
  {
    path: "/impressum",
    title: "Impressum – Schimmilab | Angaben gemäß § 5 TMG",
    h1: "Impressum",
    description:
      "Impressum von Schimmilab gemäß § 5 TMG. Angaben zum Verantwortlichen und Kontaktinformationen.",
  },
  {
    path: "/datenschutz",
    title: "Datenschutzerklärung – Schimmilab | DSGVO",
    h1: "Datenschutzerklärung",
    description:
      "Datenschutzerklärung von Schimmilab gemäß DSGVO. Informationen zur Verarbeitung personenbezogener Daten und zu Betroffenenrechten.",
  },
];

// ── Main ───────────────────────────────────────────────────────────────────

const index = readIndex();
console.log("Generating per-route HTML with patched meta tags...");

const experiments = parseDataFile(join(ROOT, "client/src/data/experiments.ts"));
const thoughts = parseDataFile(join(ROOT, "client/src/data/thoughts.ts"));
// Same trailing-slash form as canonical and sitemap, so these links never hit the 301.
const experimentLinks = experiments.map((e) => ({ href: `/experimente/${e.id}/`, title: e.title }));
const thoughtLinks = thoughts.map((t) => ({ href: `/gedankenraum/${t.id}/`, title: t.title }));
const ROUTE_LINKS: Record<string, { heading: string; items: { href: string; title: string }[] }[]> = {
  "/experimente": [{ heading: "Alle Experimente", items: experimentLinks }],
  "/gedankenraum": [{ heading: "Alle Artikel", items: thoughtLinks }],
};

// Homepage: patch the root index.html in place so crawlers and social
// scrapers see an <h1>, a <main> landmark and visible copy without running JS.
const homeHtml = patchHtml(
  index,
  "Schimmilab – Experimente zwischen Code, KI und Erkenntnis",
  "Schimmilab ist ein offenes Labor für DevOps, KI, Self-Hosting, Bastelprojekte und Bewusstseins-Experimente. Dokumentierte Neugier von Schimmi.",
  "Schimmilab – Experimente zwischen Code, KI und Erkenntnis",
  "/",
  "website",
  undefined,
  [{ heading: "Experimente", items: experimentLinks }, { heading: "Gedankenraum", items: thoughtLinks }]
);
writeFileSync(join(DIST, "index.html"), homeHtml, "utf-8");
console.log("  ✓ / (homepage)");

for (const route of STATIC_ROUTES) {
  const html = patchHtml(index, route.title, route.description, route.h1, route.path, "website", undefined, ROUTE_LINKS[route.path]);
  writeRoute(route.path, html);
}

// Dynamic experiment routes

// Health notices (client/src/data/disclaimers.ts, plain-text parse like the data files).
const disclaimerSrc = readFileSync(join(ROOT, "client/src/data/disclaimers.ts"), "utf-8");
const noticeIds = [...(disclaimerSrc.match(/HEALTH_NOTICE_IDS[^=]*=\s*\[([\s\S]*?)\]/)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
const noticeText = [...(disclaimerSrc.match(/HEALTH_NOTICE\s*=\s*([\s\S]*?);/)?.[1] ?? "").matchAll(/"([^"]*)"/g)].map((m) => m[1]).join("");
if (noticeIds.length === 0 || !noticeText) throw new Error("generate-meta-pages: disclaimers.ts could not be parsed");
const knownIds = new Set(experiments.map((e) => e.id));
const missing = noticeIds.filter((id) => !knownIds.has(id));
if (missing.length) throw new Error(`generate-meta-pages: health notice for unknown experiment(s): ${missing.join(", ")}`);
for (const exp of experiments) {
  const title = `${exp.title} – Schimmilab`;
  const description = exp.excerpt.slice(0, 160);
  const html = patchHtml(index, title, description, exp.title, `/experimente/${exp.id}`, "article", noticeIds.includes(exp.id) ? noticeText : undefined);
  writeRoute(`/experimente/${exp.id}`, html);
}

// Dynamic thought routes
for (const thought of thoughts) {
  const title = `${thought.title} – Schimmilab`;
  const description = thought.excerpt.slice(0, 160);
  const html = patchHtml(index, title, description, thought.title, `/gedankenraum/${thought.id}`, "article");
  writeRoute(`/gedankenraum/${thought.id}`, html);
}

// 404 page: served by nginx with a real 404 status (error_page), noindex.
const notFound = replaceOnce(
  patchHtml(
    index,
    "Seite nicht gefunden – Schimmilab",
    "Diese Seite gibt es nicht (mehr). Zurück zu den Experimenten oder zur Startseite.",
    "Seite nicht gefunden",
    "/404"
  ),
  /<head>/,
  '<head>\n    <meta name="robots" content="noindex" />',
  "<head>"
);
writeFileSync(join(DIST, "404.html"), notFound, "utf-8");
console.log("  ✓ 404.html");

generateSitemapAndRobots(
  STATIC_ROUTES.map((r) => r.path),
  experiments.map((e) => e.id),
  thoughts.map((t) => t.id)
);

console.log(
  `Done. Generated ${STATIC_ROUTES.length + experiments.length + thoughts.length} route(s).`
);
