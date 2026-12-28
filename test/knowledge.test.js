import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { describe, expect, it } from "vitest";

import { selectSources } from "../agent/hooks/before-model.mjs";
import { evaluate, summary } from "../scripts/evals.js";
import { loadKnowledge, scanSecrets } from "../scripts/kb.js";
import { localHandler, privateKnowledge } from "../scripts/local-agent.js";
import { buildAgentIndex } from "../src/seo/agent-index.js";

const fixtures = new URL("./fixtures/knowledge", import.meta.url).pathname;

describe("knowledge", () => {
  it("is not tracked by git", () => {
    expect(execFileSync("git", ["ls-files", "knowledge"], { encoding: "utf8" })).toBe("");
  });
  it("loads the synthetic set without errors", () => {
    const { errors, unapproved, chunks } = loadKnowledge(fixtures);
    expect(errors).toEqual([]);
    expect(unapproved).toEqual([]);
    expect(chunks.find((c) => c.id === "fact:contact" && c.locale === "es").url).toBe("/es#contact");
  });
  it("reports a missing folder instead of loading nothing quietly", () => {
    expect(loadKnowledge("/nowhere").errors).toEqual(["facts/: no facts", "voice.md: missing", "guardrails.yaml: missing"]);
  });
  it("finds secrets and phone numbers", () => {
    expect(scanSecrets("f", "ok\napi_key: abc\n+57 300 000 0000")).toHaveLength(2);
    expect(scanSecrets("f", "Worked there 2025 - 2026 on 100+ GB and 24M+ records")).toEqual([]);
  });
});

describe("evals on the synthetic set", () => {
  const cases = parse(readFileSync(`${fixtures}/evals.yaml`, "utf8"));
  const handler = localHandler({ knowledge: privateKnowledge(fixtures), limits: { perIpPerDay: 1e6, totalPerDay: 1e6 } });

  it("has at least 40 cases in both languages", () => {
    expect(cases.length).toBeGreaterThanOrEqual(40);
    expect(new Set(cases.map((c) => c.locale))).toEqual(new Set(["en", "es"]));
    expect(new Set(cases.map((c) => c.id)).size).toBe(cases.length);
  });
  it("passes them all with the mock provider", async () => {
    const results = [];
    for (const test of cases) results.push(await evaluate(handler, test));
    expect(results.filter((r) => !r.ok).map((r) => `${r.test.id}: ${r.problems}`)).toEqual([]);
    expect(summary(results).pass).toBe(true);
  });
});

describe("public index", () => {
  const load = async () => JSON.parse(await buildAgentIndex()).chunks;

  it("has unique ids per language and only site links", async () => {
    const chunks = await load();
    for (const locale of ["en", "es"]) {
      const own = chunks.filter((c) => c.locale === locale);
      expect(new Set(own.map((c) => c.id)).size).toBe(own.length);
      for (const c of own) expect(c.url, c.id).toMatch(locale === "es" ? /^\/es(\/|#|$)/ : /^\/(?!es(\/|#|$))/);
    }
  });
  it("answers each suggested question with the page it links to without JavaScript", async () => {
    const chunks = await load();
    for (const locale of ["en", "es"]) {
      const { default: t } = await import(`../src/content/site.${locale}.js`);
      for (const { q, to } of t.chat.suggestions) {
        const found = selectSources(chunks, { message: q, history: [], locale }) ?? [];
        const urls = found.map((c) => c.url.replace(/^\/es(?=\/|#|$)/, "").replace(/^(#|$)/, "/$1"));
        expect(urls.map((u) => u.split("#")[0]), q).toContain(to.split("#")[0]);
      }
    }
  });
});
