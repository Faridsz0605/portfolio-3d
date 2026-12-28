// Writes public/sitemap.xml from the blog posts and the feature flags.
// Run automatically by `pnpm build`.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

import { buildPosts } from "../src/lib/blog-core.js";

const SITE = "https://sayagos.tech";
const servicesOn = process.env.VITE_FEATURE_SERVICES === "true";

const dir = new URL("../src/content/blog/", import.meta.url);
const files = Object.fromEntries(
  readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => [f, readFileSync(new URL(f, dir), "utf8")]),
);
const posts = buildPosts(files);
const today = new Date().toISOString().slice(0, 10);

const pair = (path) => [path, `/es${path === "/" ? "" : path}`];
const entries = [
  ...pair("/").map((loc) => ({ loc, lastmod: today, priority: "1.0" })),
  ...pair("/blog").map((loc) => ({ loc, lastmod: today, priority: "0.7" })),
  ...(servicesOn
    ? pair("/services").map((loc) => ({ loc, lastmod: today, priority: "0.8" }))
    : []),
  ...posts.map((p) => ({
    loc: p.lang === "es" ? `/es/blog/${p.slug}` : `/blog/${p.slug}`,
    lastmod: p.date || today,
    priority: "0.6",
  })),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <url>
    <loc>${SITE}${e.loc === "/" ? "/" : e.loc}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <priority>${e.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;

writeFileSync(new URL("../public/sitemap.xml", import.meta.url), xml);
console.log(`sitemap.xml: ${entries.length} urls (services ${servicesOn ? "on" : "off"})`);
