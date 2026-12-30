// @vitest-environment happy-dom
import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Scene from "../src/components/Scene.jsx";

const draw = ({ name, grow }) => `<text data-i="0">${name} ${grow}</text>`;
draw.target = () => ({ grow: 1 });

let show, still, root;

const scene = (name, extra) => h(Scene, { draw, params: { name }, label: name, viewBox: "0 0 10 10", ...extra });
const svg = () => document.querySelector("svg");

beforeEach(() => {
  still = true;
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({ matches: still }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback) {
        show = (isIntersecting) => callback([{ isIntersecting }]);
      }
      observe() {}
      disconnect() {}
    },
  );
  document.body.innerHTML = '<div id="root"></div>';
  root = createRoot(document.getElementById("root"));
});

afterEach(async () => {
  await act(() => root.unmount());
  vi.unstubAllGlobals();
});

describe("Scene", () => {
  it("is prerendered finished, as a named picture that takes no focus", () => {
    const html = renderToStaticMarkup(scene("uno"));
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="uno"');
    expect(html).toContain("uno 1</text>");
    expect(html).not.toContain("tabindex");
  });

  it("redraws new params only while on screen", async () => {
    await act(() => root.render(scene("uno")));
    await act(() => root.render(scene("one")));
    expect(svg().getAttribute("aria-label")).toBe("one");
    expect(svg().textContent).toBe("uno 1");

    await act(() => show(true));
    expect(svg().textContent).toBe("one 1");

    await act(() => root.render(scene("uno")));
    expect(svg().textContent).toBe("uno 1");
  });

  it("redraws new params while animating, and then lets the loop rest", async () => {
    still = false;
    let queued = [];
    vi.stubGlobal("requestAnimationFrame", (frame) => queued.push(frame));
    const run = () => {
      for (let n = 0; queued.length && n < 500; n++) queued.shift()();
    };
    await act(() => root.render(scene("uno")));
    await act(() => show(true));
    run();
    await act(() => root.render(scene("one")));
    run();
    expect(svg().textContent).toBe("one 1");
    expect(queued).toHaveLength(0);
  });

  it("runs no animation frame under reduced motion", async () => {
    const raf = vi.fn();
    vi.stubGlobal("requestAnimationFrame", raf);
    await act(() => root.render(scene("uno")));
    await act(() => show(true));
    window.dispatchEvent(new Event("scroll"));
    expect(raf).not.toHaveBeenCalled();
  });

  it("picks the shape that was pressed", async () => {
    const onPick = vi.fn();
    await act(() => root.render(scene("uno", { onPick })));
    const text = svg().querySelector("text");
    for (const type of ["pointerdown", "pointerup"]) {
      await act(() => text.dispatchEvent(new MouseEvent(type, { bubbles: true })));
    }
    expect(onPick).toHaveBeenCalledWith(0);
  });
});
