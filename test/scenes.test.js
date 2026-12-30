import { describe, expect, it } from "vitest";

import siteEn from "../src/content/site.en.js";
import siteEs from "../src/content/site.es.js";
import { roleDates } from "../src/content/timeline.js";
import { draw as drawCloud } from "../src/lib/scenes/cloud.js";
import { draw as drawTimeline, roleSpans } from "../src/lib/scenes/timeline.js";
import { draw as drawTower } from "../src/lib/scenes/tower.js";
import { finalState } from "../src/lib/useScene.js";

const finished = (draw, params) => draw(finalState(draw, params));
const count = (svg, pattern) => svg.match(new RegExp(pattern, "g"))?.length ?? 0;

describe.each([["en", siteEn], ["es", siteEs]])("role dates for %s", (_, site) => {
  it("exist for every role", () => {
    for (const role of site.experience.items) expect(roleDates, role.id).toHaveProperty([role.id]);
  });
});

describe("roleSpans", () => {
  it("counts months from January of the first year, up to now for a current role", () => {
    expect(roleSpans(siteEn.experience.items, "2026-12")).toEqual([
      { id: "arbex", from: 18, to: 23 },
      { id: "kimberly-clark", from: 16, to: 18 },
      { id: "intcomex", from: 6, to: 13 },
      { id: "usta", from: 1, to: 18 },
    ]);
  });
  it.each(["2026-07", "2026-01"])("never gives a role that has just started (%s) less than a month", (now) => {
    const [arbex] = roleSpans([{ id: "arbex" }], now);
    expect(arbex.to - arbex.from).toBe(1);
  });
});

describe("timeline", () => {
  const role = (i, name = `role ${i}`) => ({ i, name, from: i * 3, to: i * 3 + 2 });
  it("draws one block per role, however many there are, and escapes their names", () => {
    const svg = finished(drawTimeline, { year: 2025, open: 0, roles: [0, 1, 2, 3, 4].map((i) => role(i, `<r&${i}>`)) });
    expect(count(svg, "data-i=")).toBe(5);
    expect(svg).toContain("&lt;r&amp;4&gt;</text>");
    expect(svg).not.toContain("<r&");
  });
});

describe("tower", () => {
  it("draws one slab per layer, the first one on top", () => {
    const svg = finished(drawTower, { layers: 8, active: 0 });
    const slabs = [...svg.matchAll(/<g data-layer="(\d+)">(.*?)<\/g>/g)].map(([, i, body]) => ({
      i: Number(i),
      top: Math.min(...[...body.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((m) => Number(m[2]))),
    }));
    expect(slabs).toHaveLength(8);
    expect([...slabs].sort((a, b) => a.top - b.top).map((s) => s.i)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });
});

describe("cloud", () => {
  const hubs = (svg) => [...svg.matchAll(/<g data-hub="\d+"><circle cx="([^"]+)" cy="([^"]+)".*?>([^<]+)<\/text><\/g>/g)];
  const groups = siteEn.certifications.groups;

  it("draws one node per certification and one labeled hub per issuer", () => {
    const svg = finished(drawCloud, { groups, lit: -1 });
    expect(count(svg, "data-node")).toBe(groups.flatMap((g) => g.items).length);
    expect(hubs(svg).map((h) => h[3]).sort()).toEqual(groups.map((g) => g.issuer).sort());
  });
  it("places a new issuer apart from the others", () => {
    const more = [...groups, { issuer: "Fifth", items: ["One"] }];
    const found = hubs(finished(drawCloud, { groups: more, lit: -1 }));
    expect(found).toHaveLength(5);
    expect(new Set(found.map((h) => `${h[1]} ${h[2]}`)).size).toBe(5);
  });
});
