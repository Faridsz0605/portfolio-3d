import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Pipeline from "../src/components/Pipeline.jsx";
import siteEn from "../src/content/site.en.js";

describe("Pipeline", () => {
  const { id, pipeline } = siteEn.work.projects.find((p) => p.id === "crm-ingestion");
  const html = renderToStaticMarkup(createElement(Pipeline, { id, steps: pipeline, label: "Pipeline" }));

  it("is an ordered list with one item per step", () => {
    expect(html).toMatch(/^<ol aria-label="Pipeline"/);
    expect(html.match(/<li/g)).toHaveLength(5);
  });
  it("keeps the steps in order as text, with drawn connectors", () => {
    const texts = [...html.matchAll(/<span>([^<]*)<\/span>/g)].map((m) => m[1]);
    expect(texts).toEqual(pipeline);
    expect(html).not.toContain("→");
  });
});
