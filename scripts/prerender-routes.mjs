// After `vite build`: write one HTML file per public page so each address carries its own title,
// description and canonical in the raw HTML (crawlers and link previews read these before any script runs),
// and write 404.html so unknown addresses answer with a real 404 instead of the home page.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const SITE = "https://expectedend.co";
const DEFAULT_IMAGE = `${SITE}/media/expected-end-hero-poster.jpg`;
const dist = path.resolve("dist");
const shell = readFileSync(path.join(dist, "index.html"), "utf8");
const meta = JSON.parse(readFileSync("src/locales/en/meta.json", "utf8"));
const routesSource = readFileSync("src/company-site/routes.ts", "utf8");

const listStart = routesSource.indexOf("const ROUTES");
const listEnd = routesSource.indexOf("\n];", listStart);
if (listStart < 0 || listEnd < 0) throw new Error("prerender: could not find the ROUTES list in routes.ts");
const routes = [...routesSource.slice(listStart, listEnd).matchAll(/\{\s*key: "([^"]+)"[\s\S]*?\n {2}\}/g)].map(([block, key]) => ({
  key,
  path: block.match(/\bpath: "([^"]+)"/)?.[1],
  image: block.match(/\bimage: "([^"]+)"/)?.[1],
  type: block.match(/\btype: "([^"]+)"/)?.[1] ?? "website",
}));
if (routes.length < 10 || routes.some((route) => !route.path || !meta[route.key])) {
  throw new Error(`prerender: route list looks wrong (${routes.length} routes found)`);
}

const escapeHtml = (value) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const replaceOnce = (html, pattern, replacement) => {
  if (!pattern.test(html)) throw new Error(`prerender: ${pattern} not found in dist/index.html`);
  return html.replace(pattern, () => replacement);
};

const pageHtml = ({ title, description, canonical, image, type, robots }) => {
  const t = escapeHtml(title);
  const d = escapeHtml(description);
  let html = shell;
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${t}</title>`);
  html = replaceOnce(html, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${d}" />`);
  html = replaceOnce(html, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${t}" />`);
  html = replaceOnce(html, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${d}" />`);
  html = replaceOnce(html, /<meta property="og:type" content="[^"]*" \/>/, `<meta property="og:type" content="${type}" />`);
  html = replaceOnce(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${canonical}" />`);
  html = replaceOnce(html, /<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${image}" />`);
  html = replaceOnce(html, /<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${t}" />`);
  html = replaceOnce(html, /<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${d}" />`);
  html = replaceOnce(html, /<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${image}" />`);
  html = replaceOnce(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${canonical}" />`);
  if (robots) html = replaceOnce(html, /<meta name="robots" content="[^"]*" \/>/, `<meta name="robots" content="${robots}" />`);
  return html;
};

let written = 0;
for (const route of routes) {
  if (route.path === "/") continue; // dist/index.html already is the home page
  const file = path.join(dist, `${route.path.slice(1)}.html`);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(
    file,
    pageHtml({
      title: meta[route.key].title,
      description: meta[route.key].description,
      canonical: `${SITE}${route.path}`,
      image: route.image ?? DEFAULT_IMAGE,
      type: route.type,
    })
  );
  written += 1;
}

writeFileSync(
  path.join(dist, "404.html"),
  pageHtml({
    title: meta["not-found"].title,
    description: meta["not-found"].description,
    canonical: `${SITE}/`,
    image: DEFAULT_IMAGE,
    type: "website",
    robots: "noindex, follow",
  })
);

console.log(`prerender: wrote ${written} page files and 404.html`);
