import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import siteEn from "../src/content/site.en.js";
import siteEs from "../src/content/site.es.js";
import servicesEn from "../src/content/services.en.js";
import servicesEs from "../src/content/services.es.js";
import { getAllPosts } from "../src/lib/blog.js";
import { flatServices } from "../src/lib/services.js";

// Same shape: identical key paths, identical array lengths.
const shape = (v, path = "") => {
  if (Array.isArray(v)) {
    return [`${path}[${v.length}]`, ...v.flatMap((x, i) => shape(x, `${path}[${i}]`))];
  }
  if (v && typeof v === "object") {
    return Object.keys(v).flatMap((k) => shape(v[k], path ? `${path}.${k}` : k));
  }
  return [path];
};

describe("content parity", () => {
  it("site.en and site.es share keys", () => {
    expect(shape(siteEs).sort()).toEqual(shape(siteEn).sort());
  });
  it("services.en and services.es share keys", () => {
    expect(shape(servicesEs).sort()).toEqual(shape(servicesEn).sort());
  });
  it("service ids, topics, engagements and cases match across locales", () => {
    const flat = (s) => flatServices(s).map((x) => [x.id, x.topic, x.engagement, x.cases]);
    expect(flat(servicesEs)).toEqual(flat(servicesEn));
  });
  it("only lists service technologies that are in the CV stack", () => {
    for (const [site, services] of [[siteEn, servicesEn], [siteEs, servicesEs]]) {
      const known = site.stack.layers.flatMap((l) => l.items);
      for (const s of flatServices(services)) {
        expect(known, s.id).toEqual(expect.arrayContaining(s.stack));
      }
    }
  });
  it("links services and posts only to things that exist", () => {
    const projects = siteEn.work.projects.map((p) => p.id);
    const ids = flatServices(servicesEn).map((s) => s.id);
    for (const s of flatServices(servicesEn)) expect(projects).toEqual(expect.arrayContaining(s.cases));
    for (const post of getAllPosts()) expect(ids, post.slug).toEqual(expect.arrayContaining(post.services));
  });
  it("every service topic exists in contact topics", () => {
    for (const site of [siteEn, siteEs]) {
      for (const s of flatServices(servicesEn)) {
        expect(site.contact.topics).toHaveProperty(s.topic);
      }
    }
  });
  it("stack layer ids match", () => {
    expect(siteEs.stack.layers.map((l) => l.id)).toEqual(siteEn.stack.layers.map((l) => l.id));
  });
  it("has no X or Instagram social entry", () => {
    for (const site of [siteEn, siteEs]) {
      const names = site.social.map((x) => x.name.toLowerCase());
      expect(names).not.toContain("x");
      expect(names).not.toContain("instagram");
    }
  });
  it("has no phone number in content files", () => {
    for (const f of ["site.en.js", "site.es.js", "services.en.js", "services.es.js"]) {
      expect(readFileSync(new URL(`../src/content/${f}`, import.meta.url), "utf8")).not.toMatch(/\+57|300 ?508/);
    }
  });
  it("every project has problem, pipeline, stack and result", () => {
    for (const site of [siteEn, siteEs]) {
      for (const p of site.work.projects) {
        expect(p.problem).toBeTruthy();
        expect(p.pipeline.length).toBeGreaterThan(0);
        expect(p.stack.length).toBeGreaterThan(0);
        expect(p.result).toBeTruthy();
      }
    }
  });
  it("has certifications and education in both locales", () => {
    for (const site of [siteEn, siteEs]) {
      expect(site.certifications.groups.length).toBeGreaterThan(0);
      expect(site.education.items.length).toBeGreaterThan(0);
    }
  });
  it("CV PDFs exist in public/", () => {
    for (const site of [siteEn, siteEs]) {
      expect(existsSync(new URL(`../public${site.cv.href}`, import.meta.url))).toBe(true);
    }
  });
});
