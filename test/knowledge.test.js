import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parse } from "yaml";
import { describe, expect, it } from "vitest";

import { selectSources } from "../agent/hooks/before-model.mjs";
import { PROVIDERS } from "../agent/providers.mjs";
import { evaluate, summary } from "../scripts/evals.js";
import { loadKnowledge, scanSecrets } from "../scripts/kb.js";
import { localHandler, privateKnowledge } from "../scripts/local-agent.js";
import { buildAgentIndex } from "../src/seo/agent-index.js";

const fixtures = new URL("./fixtures/knowledge", import.meta.url).pathname;

describe("providers", () => {
  it("documents the default model of each provider the agent uses", () => {
    const row = readFileSync(new URL("../docs/llm-providers.md", import.meta.url), "utf8").match(/^\| Default model \|(.*)\|$/m)[1];
    const documented = [...row.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    expect(["cloudflare", "openrouter"].map((name) => PROVIDERS[name].model)).toEqual(documented);
  });
});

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
  it("rejects a guardrails key it would otherwise ignore, such as `answers` inside a topic", () => {
    const dir = mkdtempSync(join(tmpdir(), "kb-test-"));
    cpSync(fixtures, dir, { recursive: true });
    const file = join(dir, "guardrails.yaml");
    const original = readFileSync(file, "utf8");
    writeFileSync(file, `${original}    answers:\n      unknown: { en: a, es: b }\n`);
    expect(loadKnowledge(dir).errors).toEqual([expect.stringMatching(/topic whereabouts: unknown key `answers`.*no spaces before/)]);
    writeFileSync(file, `${original}answers:\n  unknown: { en: a, es: b }\n`);
    expect(loadKnowledge(dir)).toMatchObject({ errors: [], guardrails: { answers: { unknown: { en: "a", es: "b" } } } });
    writeFileSync(file, `${original}answer: {}\n`);
    expect(loadKnowledge(dir).errors).toEqual([expect.stringMatching(/unknown key `answer`/)]);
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
  const recruiter = parse(readFileSync(new URL("./fixtures/recruiter.yaml", import.meta.url), "utf8"));
  it.each(recruiter)("retrieves for a recruiter asking: $q", async ({ q, locale, urls }) => {
    const found = selectSources(await load(), { message: q, history: [], locale });
    if (!urls.length) return expect(found).toBeNull();
    const prefix = locale === "es" ? "/es" : "";
    const wanted = urls.map((url) => (url.startsWith("/#") ? `${prefix || "/"}${url.slice(1)}` : `${prefix}${url}`));
    expect((found ?? []).map((c) => c.url).filter((url) => wanted.some((w) => url === w || url.startsWith(`${w}#`)))).not.toEqual([]);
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
