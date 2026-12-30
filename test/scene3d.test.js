import { describe, expect, it } from "vitest";

import { box, ease, esc, view } from "../src/lib/scene3d.js";

describe("view", () => {
  it("keeps x and flips y when seen head on", () => {
    const v = view(100, 50, 10);
    v.set(0, 0);
    expect(v.p([1, 2, 3])).toEqual([110, 30, 3]);
  });
});

describe("box", () => {
  it("draws only the three faces that look at the viewer", () => {
    const v = view(0, 0, 10);
    v.set(-0.6, 0.5);
    expect(box(v, [0, 0, 0], [2, 2, 2]).s.match(/<path/g)).toHaveLength(3);
  });
});

describe("esc", () => {
  it("leaves nothing that could open a tag or close an attribute", () => {
    const out = esc(`<a & "b" 'c'>`);
    expect(out).not.toMatch(/[<>"']/);
    expect(out.replace(/&(amp|lt|gt|quot|#39);/g, "")).not.toContain("&");
  });
});

describe("ease", () => {
  it.each([[0, 1, 0.05], [5, -5, 0.06]])("reaches the target from %s to %s", (from, to, k) => {
    let value = from;
    let steps = 0;
    while (value !== to && steps < 200) {
      value = ease(value, to, k);
      steps += 1;
    }
    expect(value).toBe(to);
  });
});
