// Writes one HTML file per URL, the feeds, and fails the build on broken SEO.
// Amplify serves /about from about.html and /about/ from about/index.html.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const dist = new URL("../dist/", import.meta.url);
const ssr = new URL("../dist-ssr/", import.meta.url);
const { buildFiles, getMeta, getRoutes, renderHead, render } = await import(new URL("entry-server.js", ssr));

const write = (file, body) => {
  const url = new URL(file, dist);
  mkdirSync(dirname(url.pathname), { recursive: true });
  writeFileSync(url, body);
};

const template = readFileSync(new URL("index.html", dist), "utf8");
const fonts = readdirSync(new URL("assets/", dist))
  .filter((f) => /^(montserrat-latin-wght|bodoni-moda-latin-opsz)-normal-.*\.woff2$/.test(f))
  .map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${f}">`);

const page = async (route) => {
  const meta = getMeta(route);
  const html = await render(route);
  const head = [...fonts, renderHead(meta)].join("\n    ");
  return {
    meta,
    html,
    document: template
      .replace('<html lang="en">', `<html lang="${meta.lang}">`)
      .replace("<!--head-->", () => head)
      .replace('<div id="root"></div>', () => `<div id="root" data-path="${route}">${html}</div>`),
  };
};

const routes = getRoutes();
const pages = new Map();
for (const route of [...routes, "/404", "/es/404"]) {
  const result = await page(route);
  pages.set(route, result);
  write(route === "/" ? "index.html" : `${route.slice(1)}.html`, result.document);
  if (route !== "/" && !route.endsWith("/404")) {
    // Trailing slash: an instant refresh, which search engines read as a redirect.
    write(
      `${route.slice(1)}/index.html`,
      `<!doctype html><html lang="${result.meta.lang}"><meta charset="utf-8"><title>Redirect</title><link rel="canonical" href="${result.meta.canonical}"><meta http-equiv="refresh" content="0; url=${route}"><a href="${route}">${route}</a></html>\n`,
    );
  }
}

for (const [file, body] of Object.entries(await buildFiles())) write(file, body);

const errors = [];
const byUrl = new Map(routes.map((r) => [pages.get(r).meta.canonical, pages.get(r).meta]));
const titles = new Set();
for (const [route, { meta, html }] of pages) {
  const h1 = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1 !== 1) errors.push(`${route}: ${h1} <h1>`);
  if (html.includes("<script")) errors.push(`${route}: inline script (blocked by the CSP)`);
  if (meta.noindex) continue;
  if (!meta.title || !meta.description) errors.push(`${route}: missing title or description`);
  if (titles.has(meta.title)) errors.push(`${route}: duplicate title "${meta.title}"`);
  titles.add(meta.title);
  for (const { href, hrefLang } of meta.alternates) {
    const target = byUrl.get(href);
    if (!target) errors.push(`${route}: hreflang ${hrefLang} points to a missing page ${href}`);
    else if (!target.alternates.some((a) => a.href === meta.canonical))
      errors.push(`${route}: hreflang ${hrefLang} is not reciprocal (${href})`);
  }
}
rmSync(ssr, { recursive: true, force: true });
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`prerendered ${routes.length} pages + 404, sitemap, RSS and llms files`);
