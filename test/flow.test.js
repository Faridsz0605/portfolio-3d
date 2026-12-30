import { describe, expect, it } from "vitest";

// Imported in the default node environment: a DOM access at import would throw.
import { laneX, packets, stageMix, thin } from "../src/lib/flow.js";

const xs = (p) => [0, 1, 2, 3, 4].map((i) => laneX(i, p));
const distinct = (p) => new Set(xs(p).map((x) => x.toFixed(3))).size;

describe("laneX", () => {
  it("runs five streams, joins them into three and ends in one", () => {
    expect(distinct(0.05)).toBe(5);
    expect(distinct(0.55)).toBe(3);
    expect(Math.max(...xs(0.97)) - Math.min(...xs(0.97))).toBeLessThan(0.001);
  });
  it.each([undefined, 0.27])("never jumps, with runs of %s", (run) => {
    for (let i = 0; i < 5; i++) {
      for (let p = -0.1; p < 1.1; p += 0.001) {
        expect(Math.abs(laneX(i, p + 0.001, run) - laneX(i, p, run))).toBeLessThan(0.02);
      }
    }
  });
  it("stays near the screen past either end of the page", () => {
    for (let p = -0.2; p < 1.2; p += 0.004) {
      for (const x of xs(p)) expect(x > -0.05 && x < 1.05, `${x} at ${p}`).toBe(true);
    }
  });
});

describe("stageMix", () => {
  const colors = [[200, 0, 0], [0, 200, 0], [0, 0, 200]];
  it("goes from raw through refined to ready with depth", () => {
    expect(stageMix(0, colors)).toEqual(colors[0]);
    expect(stageMix(0.55, colors)).toEqual(colors[1]);
    expect(stageMix(1, colors)).toEqual(colors[2]);
  });
});

describe("the merged streams", () => {
  it("fade as they pile up, so their sum does not grow", () => {
    expect(thin(0.05)).toBe(1);
    expect(thin(0.97)).toBeLessThan(thin(0.55));
  });
  it("send packets down every stream", () => {
    expect(new Set(packets.map((q) => q.i))).toEqual(new Set([0, 1, 2, 3, 4]));
    expect(packets.every((q) => q.offset >= 0 && q.offset < 1 && q.speed > 0)).toBe(true);
  });
});
