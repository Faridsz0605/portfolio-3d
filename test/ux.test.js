// @vitest-environment happy-dom
import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import AskButton from "../src/components/AskButton.jsx";
import NavBar from "../src/components/NavBar.jsx";
import { content } from "../src/i18n/content.js";
import { LocaleContext } from "../src/i18n/context.js";

vi.mock("virtual:posts", () => ({ posts: [], loaders: {} }));

let root, watched;

const render = (element, at = "/") =>
  act(() =>
    root.render(
      h(MemoryRouter, { initialEntries: [at] }, h(LocaleContext.Provider, { value: { locale: "en", ...content.en } }, element)),
    ),
  );
const current = () => [...document.querySelectorAll("nav [aria-current]")].map((a) => [a.textContent, a.getAttribute("aria-current")]);
const section = (id, top) => {
  const el = document.body.appendChild(document.createElement("section"));
  el.id = id;
  el.getBoundingClientRect = () => ({ top });
};

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  watched = new Map();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback) {
        this.callback = callback;
      }
      observe(target) {
        watched.set(target, (isIntersecting) => this.callback([{ target, isIntersecting }]));
      }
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

describe("NavBar", () => {
  it.each([["/blog", "Blog"], ["/about", "About"]])("marks the page at %s", async (at, label) => {
    await render(h(NavBar), at);
    expect(current()).toEqual([[label, "page"]]);
  });
  it("marks the section being read on the home page, and only that one", async () => {
    section("hero", -2000);
    section("work", -900);
    section("experience", 100);
    section("stack", 2000);
    await render(h(NavBar));
    expect(current()).toEqual([["Experience", "true"]]);
  });
  it("offers stack and certifications in the menu", async () => {
    await render(h(NavBar));
    await act(() => document.querySelector("button[aria-controls]").click());
    const menu = [...document.querySelectorAll("#mobile-menu a")].map((a) => a.getAttribute("href"));
    expect(menu).toEqual(expect.arrayContaining(["/#stack", "/#certifications"]));
  });
});

describe("AskButton", () => {
  const see = (selector, isIntersecting) => act(() => watched.get(document.querySelector(selector))(isIntersecting));
  const button = () => document.querySelector("#root button");

  beforeEach(async () => {
    document.body.insertAdjacentHTML("beforeend", '<section id="hero"><input id="ask"></section><section id="contact"></section><footer></footer>');
    document.getElementById("hero").scrollIntoView = () => {};
    await render(h(AskButton));
  });

  it("is there only between the chat and the contact form", async () => {
    expect(button()).toBeNull();
    await see("#hero", false);
    expect(button()).not.toBeNull();
    await see("#contact", true);
    expect(button()).toBeNull();
    await see("#contact", false);
    await see("footer", true);
    expect(button()).toBeNull();
  });
  it("takes the visitor to the question line that is already there", async () => {
    await see("#hero", false);
    await act(() => button().click());
    expect(document.activeElement.id).toBe("ask");
  });
});
