import { describe, expect, it } from "vitest";

import { buildFiles } from "../src/seo/feeds.js";
import { getMeta, getRoutes, renderHead } from "../src/seo/meta.js";

const routes = getRoutes();

describe("page metadata", () => {
  it("covers both languages, the new pages and every post", () => {
    expect(routes).toEqual(
      expect.arrayContaining(["/", "/es", "/about", "/es/about", "/work/hr-olap", "/es/work/hr-olap", "/blog/mlops-field-notes"]),
    );
  });
  it("gives every page its own title, description and canonical", () => {
    const metas = routes.map(getMeta);
    for (const key of ["title", "description", "canonical"]) {
      expect(new Set(metas.map((m) => m[key])).size, key).toBe(routes.length);
    }
    for (const meta of metas) expect(renderHead(meta), meta.canonical).not.toContain("undefined");
  });
  it("points a post's hreflang at its real translation", () => {
    const { alternates } = getMeta("/blog/mlops-field-notes");
    expect(alternates.find((a) => a.hrefLang === "es").href).toBe(
      "https://sayagos.tech/es/blog/notas-mlops-empezar-pequeno",
    );
  });
  it("marks unknown URLs noindex, without canonical", () => {
    for (const path of ["/nope", "/es/work/nope", "/blog/nope", "/es/blog/mlops-field-notes"]) {
      const meta = getMeta(path);
      expect(meta.noindex, path).toBe(true);
      expect(renderHead(meta)).not.toContain('rel="canonical"');
    }
  });
  it("uses the JSON-LD type of each page", () => {
    const types = (path) => getMeta(path).jsonLd.map((x) => x["@type"]);
    expect(types("/")).toContain("Person");
    expect(types("/services")).toEqual(expect.arrayContaining(["Service", "BreadcrumbList"]));
    expect(types("/blog/mlops-field-notes")).toEqual(["BlogPosting", "BreadcrumbList"]);
    expect(types("/es/work/hr-olap")).toEqual(["BreadcrumbList"]);
  });
});

describe("feeds", () => {
  it("lists the same pages and posts everywhere", async () => {
    const files = await buildFiles();
    for (const path of routes) expect(files["sitemap.xml"]).toContain(`<loc>${getMeta(path).canonical}</loc>`);
    expect(files["es/rss.xml"]).toContain("/es/blog/notas-mlops-empezar-pequeno");
    expect(files["rss.xml"]).not.toContain("/es/blog/");
    expect(files["llms.txt"]).toContain("https://sayagos.tech/work/hr-olap");
    expect(files["llms-full.txt"]).toContain("The biggest mistake in early MLOps work");
  });
});
