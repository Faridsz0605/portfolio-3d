import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { splitWords, wordDelay } from "../src/lib/words.js";
import siteEn from "../src/content/site.en.js";
import Conversation from "../src/sections/Conversation.jsx";

describe("splitWords", () => {
  it.each([
    "two  spaces  here",
    "a line\nand another\n\nparagraph\n",
    "   leading spaces",
    "see https://sayagos.tech/work/crm-ingestion?x=1#y now",
    "   ",
    "",
  ])("loses nothing from %j", (text) => {
    expect(splitWords(text).join("")).toBe(text);
  });
  it("keeps each word with the whitespace after it", () => {
    expect(splitWords("He  built\nit.")).toEqual(["He  ", "built\n", "it."]);
  });
});

describe("wordDelay", () => {
  it("is 35 ms a word, and never more than 2.5 s in total", () => {
    expect(wordDelay(10)).toBe(35);
    expect(wordDelay(200) * 200).toBeLessThanOrEqual(2500);
  });
});

describe("Conversation", () => {
  it("shows an answer that was already there as plain text", () => {
    const turns = [{ q: "q", answer: "He built pipelines.", status: "answered", sources: [{ title: "Work", url: "/work" }] }];
    const html = renderToStaticMarkup(
      createElement(MemoryRouter, null, createElement(Conversation, { turns, copy: siteEn.chat })),
    );
    expect(html).toContain("He built pipelines.");
    expect(html).not.toContain('class="word"');
    expect(html).not.toContain("late");
  });
});
