import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Plate from "../src/components/Plate.jsx";
import siteEn from "../src/content/site.en.js";
import siteEs from "../src/content/site.es.js";
import { plateState } from "../src/lib/plate.js";

const turn = (status) => ({ q: "q", status });
const pending = { q: "q", pending: true };

describe("plateState", () => {
  it.each([
    ["no turns", [], "idle"],
    ["a pending question", [pending], "busy"],
    ["an answer", [turn("answered")], "on"],
    ["an unknown", [turn("unknown")], "idle"],
    ["a refusal", [turn("blocked")], "idle"],
    ["a fallback", [turn("fallback")], "idle"],
    ["a new question after an answer", [turn("answered"), pending], "busy"],
    ["a failure after an answer", [turn("answered"), turn("fallback")], "idle"],
  ])("reads %s", (_, turns, state) => {
    expect(plateState(turns)).toBe(state);
  });
});

describe.each([["en", siteEn], ["es", siteEs]])("Plate in %s", (_, site) => {
  const draw = () => renderToStaticMarkup(createElement(Plate, { state: "busy", copy: site.hero.plate }));

  it("renders the same markup every time, as server and client must", () => {
    expect(draw()).toBe(draw());
  });
  it("describes itself, labels the four layers and carries the state", () => {
    const html = draw();
    expect(html).toContain('role="img"');
    expect(html).toContain(`aria-label="${site.hero.plate.label}"`);
    expect(html).toContain('data-state="busy"');
    expect(site.hero.plate.layers).toHaveLength(4);
    for (const name of site.hero.plate.layers) expect(html).toContain(`>${name}</text>`);
  });
});
