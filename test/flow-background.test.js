// @vitest-environment happy-dom
import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import FlowBackground from "../src/components/FlowBackground.jsx";

let still, root, queued, strokes, ctx;
const run = (t) => queued.splice(0).forEach((frame) => frame?.(t));
const hide = async (hidden) => {
  Object.defineProperty(document, "hidden", { value: hidden, configurable: true });
  await act(() => document.dispatchEvent(new Event("visibilitychange")));
};

beforeEach(() => {
  still = false;
  queued = [];
  strokes = [];
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({ matches: still }));
  vi.stubGlobal("requestAnimationFrame", (frame) => queued.push(frame));
  vi.stubGlobal("cancelAnimationFrame", (id) => (queued[id - 1] = null));
  ctx = { clearRect() {}, drawImage() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() { strokes.push(this.strokeStyle); } };
  vi.spyOn(window.HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
  document.body.innerHTML = '<div id="root"></div>';
  root = createRoot(document.getElementById("root"));
});

afterEach(async () => {
  await act(() => root.unmount());
  await hide(false);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const mount = () => act(() => root.render(h(FlowBackground)));

describe("FlowBackground", () => {
  it("is prerendered as an empty, hidden canvas", () => {
    expect(renderToStaticMarkup(h(FlowBackground))).toBe('<canvas aria-hidden="true" class="flow-bg"></canvas>');
  });
  it("animates at 30 frames per second at most, and rests in a hidden tab", async () => {
    await mount();
    run(100);
    const one = strokes.length;
    expect(one).toBeGreaterThan(0);
    run(116);
    expect(strokes).toHaveLength(one);
    await hide(true);
    expect(queued.filter(Boolean)).toHaveLength(0);
    await hide(false);
    expect(queued.filter(Boolean)).toHaveLength(1);
  });
  it("redraws as soon as the theme changes", async () => {
    still = true;
    await mount();
    const before = strokes.length;
    await act(async () => {
      document.documentElement.dataset.theme = "light";
    });
    expect(strokes.length).toBeGreaterThan(before);
  });
  it("runs no animation frame under reduced motion, and follows the scroll", async () => {
    still = true;
    await mount();
    const before = strokes.length;
    await act(() => window.dispatchEvent(new Event("scroll")));
    expect(strokes.length).toBeGreaterThan(before);
    expect(queued).toHaveLength(0);
  });
});
