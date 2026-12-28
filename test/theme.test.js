import { describe, expect, it } from "vitest";

import { resolveTheme } from "../src/lib/theme.js";

describe("resolveTheme", () => {
  it("defaults to dark", () => {
    expect(resolveTheme(null)).toBe("dark");
    expect(resolveTheme(undefined)).toBe("dark");
  });
  it("returns light when stored", () => {
    expect(resolveTheme("light")).toBe("light");
  });
  it("treats stored dark and invalid values as dark", () => {
    expect(resolveTheme("dark")).toBe("dark");
    expect(resolveTheme("LIGHT")).toBe("dark");
    expect(resolveTheme("blue")).toBe("dark");
  });
});
