// @vitest-environment happy-dom
import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { Link, MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import App from "../src/App.jsx";

const post = vi.hoisted(() => (lang, slug) => ({ lang, slug, title: slug, tags: [], services: [] }));

vi.mock("virtual:posts", () => ({
  posts: [post("en", "a-note"), post("es", "una-nota")],
  loaders: {},
}));

// Every observed element counts as on screen right away.
class VisibleObserver {
  constructor(callback) {
    this.callback = callback;
  }
  observe(target) {
    this.callback([{ target, isIntersecting: true }]);
  }
  unobserve() {}
  disconnect() {}
}

let root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("IntersectionObserver", VisibleObserver);
  vi.stubGlobal("scrollTo", () => {});
  localStorage.setItem("locale", "en"); // no first-visit redirect
  document.body.innerHTML = '<div id="root"></div>';
  root = createRoot(document.getElementById("root"));
});

afterEach(async () => {
  await act(() => root.unmount());
  vi.unstubAllGlobals();
});

it.each([
  ["/", "/es", "/es/blog/una-nota"],
  ["/es", "/", "/blog/a-note"],
])("reveals the blog posts after switching language from %s to %s", async (from, to, postPath) => {
  await act(() =>
    root.render(
      h(MemoryRouter, { initialEntries: [from] }, h(App), h(Link, { to, id: "switch" })),
    ),
  );
  await act(() => document.getElementById("switch").click());

  expect(document.getElementById("blog-preview-title")).not.toBeNull();
  expect(document.querySelector(`main li a[href="${postPath}"]`)).not.toBeNull();
  const hidden = [...document.querySelectorAll("[data-reveal]:not([data-in])")];
  expect(hidden.map((el) => el.textContent)).toEqual([]);
});
