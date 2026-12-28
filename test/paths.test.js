import { describe, expect, it } from "vitest";

import {
  getLocaleFromPath,
  getRoutePaths,
  localePath,
  shouldRedirectToSpanish,
  stripLocale,
  switchLocalePath,
} from "../src/i18n/paths.js";
import { contactHref } from "../src/lib/contactHref.js";

describe("locale paths", () => {
  it("detects locale", () => {
    expect(getLocaleFromPath("/")).toBe("en");
    expect(getLocaleFromPath("/blog/x")).toBe("en");
    expect(getLocaleFromPath("/es")).toBe("es");
    expect(getLocaleFromPath("/es/")).toBe("es");
    expect(getLocaleFromPath("/es/blog")).toBe("es");
    expect(getLocaleFromPath("/estimate")).toBe("en");
  });

  it("strips locale", () => {
    expect(stripLocale("/es")).toBe("/");
    expect(stripLocale("/es/blog/a")).toBe("/blog/a");
    expect(stripLocale("/blog")).toBe("/blog");
  });

  it("builds localized paths", () => {
    expect(localePath("/", "en")).toBe("/");
    expect(localePath("/", "es")).toBe("/es");
    expect(localePath("/blog", "es")).toBe("/es/blog");
    expect(localePath("/es/blog", "en")).toBe("/blog");
    expect(localePath("/#work", "es")).toBe("/es#work");
    expect(localePath("/blog/a", "es")).toBe("/es/blog/a");
  });

  it("switches locale keeping the page", () => {
    expect(switchLocalePath("/blog", "es")).toBe("/es/blog");
    expect(switchLocalePath("/es/blog", "en")).toBe("/blog");
    expect(switchLocalePath("/es", "en")).toBe("/");
  });

  it("builds contact links", () => {
    expect(contactHref("es", "services-apps")).toBe("/es?topic=services-apps#contact");
    expect(contactHref("en", "role")).toBe("/?topic=role#contact");
  });
});

describe("services flag", () => {
  it("does not register /services when off", () => {
    expect(getRoutePaths({ services: false })).not.toContain("services");
    expect(getRoutePaths()).not.toContain("services");
  });
  it("registers /services when on", () => {
    expect(getRoutePaths({ services: true })).toContain("services");
  });
});

describe("language redirect", () => {
  const base = { pathname: "/", saved: null };
  it("redirects Spanish browsers on first visit", () => {
    expect(shouldRedirectToSpanish({ ...base, languages: ["es-CO", "en"] })).toBe(true);
    expect(shouldRedirectToSpanish({ ...base, languages: ["es"] })).toBe(true);
  });
  it("respects saved preference and other paths", () => {
    expect(shouldRedirectToSpanish({ ...base, saved: "en", languages: ["es"] })).toBe(false);
    expect(shouldRedirectToSpanish({ pathname: "/blog", saved: null, languages: ["es"] })).toBe(false);
    expect(shouldRedirectToSpanish({ ...base, languages: ["en-US"] })).toBe(false);
  });
});
