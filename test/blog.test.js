import { describe, expect, it } from "vitest";

import {
  buildPosts,
  filterByLang,
  findPost,
  findTranslation,
} from "../src/lib/blog-core.js";
import { parseMarkdown } from "../src/lib/frontmatter.js";

const md = (fm, body = "Hello world") => `---\n${fm}\n---\n\n${body}`;

const files = {
  "/c/a.md": md('title: "A"\ndate: "2026-01-01"\ntags: ["x", "y"]\nlang: en\ntranslationOf: b\npublished: true'),
  "/c/b.md": md('title: "B"\ndate: "2026-02-01"\nlang: es\ntranslationOf: a\npublished: true'),
  "/c/draft.md": md('title: "D"\ndate: "2026-03-01"\npublished: false'),
  "/c/nolang.md": md('title: "N"\ndate: "2025-01-01"\npublished: true'),
  "/c/unmarked.md": md('title: "U"\ndate: "2026-04-01"'),
  "/c/yes.md": md('title: "Y"\ndate: "2026-04-01"\npublished: yes'),
};

describe("frontmatter", () => {
  it("parses values, arrays and booleans", () => {
    const { data, content } = parseMarkdown(md('title: "T"\ntags: [a, "b"]\npublished: false', "Body"));
    expect(data).toEqual({ title: "T", tags: ["a", "b"], published: false });
    expect(content).toBe("Body");
  });
  it("handles no frontmatter", () => {
    expect(parseMarkdown("hi")).toEqual({ data: {}, content: "hi" });
  });
});

describe("blog", () => {
  const posts = buildPosts(files);

  it("publishes only explicit `published: true`, newest first", () => {
    expect(posts.map((p) => p.slug)).toEqual(["b", "a", "nolang"]);
  });
  it("defaults lang to en", () => {
    expect(posts.find((p) => p.slug === "nolang").lang).toBe("en");
  });
  it("filters by language", () => {
    expect(filterByLang(posts, "es").map((p) => p.slug)).toEqual(["b"]);
    expect(filterByLang(posts, "en").map((p) => p.slug)).toEqual(["a", "nolang"]);
  });
  it("finds a post only in its language", () => {
    expect(findPost(posts, "a", "en")?.title).toBe("A");
    expect(findPost(posts, "a", "es")).toBeUndefined();
  });
  it("finds translations in both directions", () => {
    const a = findPost(posts, "a", "en");
    const b = findPost(posts, "b", "es");
    expect(findTranslation(posts, a, "es").slug).toBe("b");
    expect(findTranslation(posts, b, "en").slug).toBe("a");
    expect(findTranslation(posts, posts.find((p) => p.slug === "nolang"), "es")).toBeUndefined();
  });
  it("drops a leading # title from the body and keeps the rest", () => {
    const [post] = buildPosts({ "/c/t.md": md('published: true\nservices: ["etl-elt"]', "# Title\n\nText\n\n# Later") });
    expect(post.content).toBe("Text\n\n# Later");
    expect(post.services).toEqual(["etl-elt"]);
  });
  it("formats dates and reading time by locale", () => {
    const b = posts.find((p) => p.slug === "b");
    const a = posts.find((p) => p.slug === "a");
    expect(b.displayDate).toMatch(/2026/);
    expect(b.displayDate).not.toBe(a.displayDate);
    expect(b.readingTime).toMatch(/lectura/);
    expect(a.readingTime).toMatch(/read/);
  });
});
