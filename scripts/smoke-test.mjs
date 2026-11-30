// Smoke test for the built site (run after `npm run build`).
// Checks that key pages exist, the sitemap uses the production domain,
// and every internal link/asset referenced from HTML resolves inside dist/.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const DIST = new URL("../dist/", import.meta.url).pathname;
const SITE = "https://www.tomasmadariaga.com";
const REQUIRED_PAGES = ["index.html", "about/index.html", "work/index.html", "404.html"];
const MIN_WORK_PAGES = 1;

const errors = [];
const fail = (msg) => errors.push(msg);

if (!existsSync(DIST)) {
  console.error("dist/ not found. Run `npm run build` first.");
  process.exit(1);
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const htmlFiles = walk(DIST).filter((f) => f.endsWith(".html"));

// 1. Required pages
for (const page of REQUIRED_PAGES) {
  if (!existsSync(join(DIST, page))) fail(`Missing page: ${page}`);
}
const workPages = htmlFiles.filter((f) => /\/work\/[^/]+\/index\.html$/.test(f));
if (workPages.length < MIN_WORK_PAGES) fail(`Expected work detail pages, found ${workPages.length}`);

// 2. Sitemap uses the production domain and lists every page except 404
const sitemapIndex = join(DIST, "sitemap-index.xml");
if (!existsSync(sitemapIndex)) {
  fail("Missing sitemap-index.xml");
} else {
  const sitemaps = walk(DIST).filter((f) => /sitemap-\d+\.xml$/.test(f));
  const locs = sitemaps.flatMap((f) =>
    [...readFileSync(f, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]),
  );
  const wrongDomain = locs.filter((l) => !l.startsWith(SITE));
  if (wrongDomain.length) fail(`Sitemap URLs with wrong domain: ${wrongDomain.join(", ")}`);
  const expected = htmlFiles.filter((f) => !f.endsWith("404.html")).length;
  if (locs.length !== expected) fail(`Sitemap lists ${locs.length} URLs, expected ${expected}`);
}

// 3. Internal links and assets resolve
const resolves = (url) => {
  const path = decodeURIComponent(url.split(/[?#]/)[0]);
  if (path === "" || path === "/") return existsSync(join(DIST, "index.html"));
  const target = join(DIST, path);
  return (
    (existsSync(target) && statSync(target).isFile()) ||
    existsSync(join(target, "index.html")) ||
    existsSync(`${target}.html`)
  );
};

for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  if (!/<title>[^<]+<\/title>/.test(html)) fail(`${relative(DIST, file)}: missing <title>`);
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"|srcset="([^"]+)"/g)].flatMap((m) =>
    m[1] ? [m[1]] : m[2].split(",").map((s) => s.trim().split(/\s+/)[0]),
  );
  for (const ref of refs) {
    const url = ref.startsWith(SITE) ? ref.slice(SITE.length) || "/" : ref;
    if (!url.startsWith("/") || url.startsWith("//")) continue; // external, relative, mailto, etc.
    if (!resolves(url)) fail(`${relative(DIST, file)}: broken link ${ref}`);
  }
}

if (errors.length) {
  console.error(`Smoke test failed (${errors.length}):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(`Smoke test passed: ${htmlFiles.length} pages, links and sitemap OK.`);
