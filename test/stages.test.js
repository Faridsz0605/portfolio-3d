import { describe, expect, it } from "vitest";

import { projectIcons, serviceIcons, serviceStages } from "../src/content/icons.js";
import { box, view } from "../src/lib/scene3d.js";
import { STAGES, layerStage, stepStage, toneClass } from "../src/lib/stages.js";

describe("stepStage", () => {
  const stages = (icons) => icons.map((_, i) => stepStage(icons, i));

  it("takes CRM ingestion from raw to ready", () => {
    expect(stages(projectIcons["crm-ingestion"])).toEqual(["raw", "refined", "refined", "ready", "ready"]);
  });
  it("starts raw and ends ready however long the pipeline is", () => {
    expect(stages(["db", "flow"])).toEqual(["raw", "ready"]);
    expect(stages(["db", "flow", "flow", "flow", "flow", "flow", "file"])).toEqual(["raw", ...Array(5).fill("refined"), "ready"]);
  });
});

describe("layerStage", () => {
  const stages = (n) => Array.from({ length: n }, (_, i) => layerStage(i, n));

  it("makes the first raw, the last quarter ready and the rest refined", () => {
    expect(stages(1)).toEqual(["raw"]);
    expect(stages(2)).toEqual(["raw", "ready"]);
    expect(stages(4)).toEqual(["raw", "refined", "refined", "ready"]);
    expect(stages(8)).toEqual(["raw", "refined", "refined", "refined", "refined", "refined", "ready", "ready"]);
  });
});

describe("stages of the drawings", () => {
  it("gives every service one", () => {
    for (const id of Object.keys(serviceIcons)) expect(STAGES, id).toContain(serviceStages[id]);
  });
  it("names a class per stage", () => {
    expect(STAGES.map(toneClass)).toEqual(["tone-raw", "tone-refined", "tone-ready"]);
  });
  it("tints a box", () => {
    const v = view(0, 0, 10);
    v.set(-0.6, 0.5);
    expect(box(v, [0, 0, 0], [2, 2, 2], { tone: "raw" }).s).toContain("tone-raw");
    expect(box(v, [0, 0, 0], [2, 2, 2]).s).not.toContain("tone-");
  });
});
