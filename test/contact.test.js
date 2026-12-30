import { describe, expect, it } from "vitest";

import { contactParts } from "../src/lib/contactParts.js";
import { draw } from "../src/lib/scenes/packet.js";
import { finalState } from "../src/lib/useScene.js";

describe("contactParts", () => {
  it.each([
    ["an empty form", "", "", "", [false, false, false]],
    ["spaces only", "  ", "  ", " \n ", [false, false, false]],
    ["a partial email", "Ada", "ada@example", "Hi", [true, false, true]],
    ["everything valid", "Ada", "ada@example.com", "Hi", [true, true, true]],
  ])("reads %s", (_, name, email, message, expected) => {
    expect(contactParts({ name, email, message })).toEqual(expected);
  });
});

describe("packet", () => {
  const params = { filled: [true, false, false], labels: ["Name", "Email", "<Msg>"], gone: false };
  const finished = (extra) => draw(finalState(draw, { ...params, ...extra }));

  it("locks the parts that are filled and escapes the labels", () => {
    const svg = finished();
    expect(svg.match(/face-top [^"]* on"/g)).toHaveLength(1);
    expect(svg).toContain("dim-face");
    expect(svg).toContain("&lt;Msg&gt;</text>");
  });
  it("is out of sight once it has left", () => {
    const svg = finished({ filled: [true, true, true], gone: true });
    expect(svg.match(/opacity="0\.00"/g)).toHaveLength(3);
    expect(svg).not.toContain("<text");
  });
});
