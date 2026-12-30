import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Icon from "../src/components/Icon.jsx";
import { ICON_NAMES, layerIcons, projectIcons, serviceIcons } from "../src/content/icons.js";
import servicesEn from "../src/content/services.en.js";
import servicesEs from "../src/content/services.es.js";
import siteEn from "../src/content/site.en.js";
import siteEs from "../src/content/site.es.js";
import { flatServices } from "../src/lib/services.js";

const locales = [["en", siteEn, servicesEn], ["es", siteEs, servicesEs]];

describe.each(locales)("icons for %s", (_, site, services) => {
  it("has one icon per pipeline step", () => {
    for (const p of site.work.projects) expect(projectIcons[p.id]?.length, p.id).toBe(p.pipeline.length);
  });
  it("has an icon for every stack layer and service", () => {
    for (const layer of site.stack.layers) expect(ICON_NAMES, layer.id).toContain(layerIcons[layer.id]);
    for (const s of flatServices(services)) expect(ICON_NAMES, s.id).toContain(serviceIcons[s.id]);
  });
  it("runs CRM ingestion with Data Factory before Python", () => {
    const { pipeline } = site.work.projects.find((p) => p.id === "crm-ingestion");
    expect(pipeline[1]).toBe("Azure Data Factory");
    expect(pipeline[2]).toBe("Python");
  });
});

describe("Icon", () => {
  it("only maps to icons that exist", () => {
    const used = [...Object.values(projectIcons).flat(), ...Object.values(layerIcons), ...Object.values(serviceIcons)];
    expect(ICON_NAMES).toEqual(expect.arrayContaining(used));
  });
  it.each(ICON_NAMES)("draws %s as decoration", (name) => {
    const html = renderToStaticMarkup(createElement(Icon, { name }));
    expect(html).toContain('aria-hidden="true"');
    expect(html).toMatch(/<(path|circle|ellipse)/);
  });
});
