// Reads and checks a knowledge folder: facts/*.md, voice.md, guardrails.yaml.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

import { localePath } from "../src/i18n/paths.js";
import { parseMarkdown } from "../src/lib/frontmatter.js";

const LOCALES = ["en", "es"];
const GUARDRAIL_KEYS = ["names", "topics", "answers"];
const TOPIC_KEYS = ["id", "keywords", "answer"];
const ANSWER_KINDS = ["unknown", "blocked", "personalData", "limit", "fallback", "invalid"];

const read = (path) => parseMarkdown(readFileSync(path, "utf8").replace(/\r\n/g, "\n"));
const sections = (body) =>
  Object.fromEntries(
    body
      .split(/^## /m)
      .slice(1)
      .map((part) => [part.slice(0, part.indexOf("\n")).trim(), part.slice(part.indexOf("\n") + 1).trim()]),
  );

const PERSONAL = [/\+\d{1,3}[\s().-]?\d{3}[\s().-]?\d{3}[\s().-]?\d{4}/, /\b3\d{2}[\s.-]?\d{3}[\s.-]?\d{4}\b/];
const SECRETS = [
  /\b(?:sk|pk|rk|gsk|nvapi)[-_][A-Za-z0-9_-]{16,}/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\b(?:ghp|gho|ghs|github_pat)_[A-Za-z0-9_]{16,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /(?:password|passwd|contraseña|api[ _-]?key|secret|token)\s*[:=]\s*\S+/i,
  /\b[0-9a-f]{32,}\b/i,
  ...PERSONAL,
];

/** -> the lines of `text` that look like a secret or a phone number. */
export const scanSecrets = (file, text) =>
  text
    .split("\n")
    .flatMap((line, i) => (SECRETS.some((r) => r.test(line)) ? [`${file}:${i + 1}: looks like a secret or phone number`] : []));

/** -> { chunks, voice, guardrails, errors, unapproved } */
export const loadKnowledge = (dir) => {
  const errors = [];
  const unapproved = [];
  const chunks = [];
  const fail = (file, message) => errors.push(`${file}: ${message}`);
  const text = (file) => {
    const path = join(dir, file);
    if (!existsSync(path)) {
      fail(file, "missing");
      return "";
    }
    const raw = readFileSync(path, "utf8");
    errors.push(...scanSecrets(file, raw));
    return raw;
  };

  const factsDir = join(dir, "facts");
  const files = existsSync(factsDir) ? readdirSync(factsDir).filter((f) => f.endsWith(".md")).sort() : [];
  if (!files.length) fail("facts/", "no facts");
  const ids = new Set();
  for (const name of files) {
    const file = `facts/${name}`;
    text(file);
    const { data, content } = read(join(dir, file));
    const body = sections(content);
    if (!data.id || ids.has(data.id)) fail(file, "needs a unique `id`");
    ids.add(data.id);
    if (!/^(\/(?!\/)|https:\/\/)/.test(data.url ?? "")) fail(file, "`url` must be a site path or https link");
    if (!Array.isArray(data.keywords) || !data.keywords.length) fail(file, "needs `keywords: [..]` in both languages");
    if (data.approved !== true) unapproved.push(file);
    for (const locale of LOCALES) {
      if (!data[`title_${locale}`] || !body[locale]) {
        fail(file, `needs \`title_${locale}\` and a "## ${locale}" section`);
        continue;
      }
      chunks.push({
        id: `fact:${data.id}`,
        locale,
        title: data[`title_${locale}`],
        url: data.url?.startsWith("/") && !data.url.endsWith(".pdf") ? localePath(data.url, locale) : data.url,
        keywords: data.keywords ?? [],
        text: body[locale],
      });
    }
  }

  let voice = "";
  if (text("voice.md")) {
    const { data, content } = read(join(dir, "voice.md"));
    voice = content.trim();
    if (!voice) fail("voice.md", "empty");
    if (data.approved !== true) unapproved.push("voice.md");
  }

  let guardrails = { names: [], topics: [], answers: {} };
  const yaml = text("guardrails.yaml");
  if (yaml) {
    try {
      const data = parse(yaml) ?? {};
      const strings = (x) => Array.isArray(x) && x.every((s) => typeof s === "string" && s.trim());
      const both = (x) => LOCALES.every((l) => typeof x?.[l] === "string" && x[l].trim());
      if (!strings(data.names)) fail("guardrails.yaml", "`names` must be a list of strings");
      if (!Array.isArray(data.topics) || !data.topics.length) fail("guardrails.yaml", "`topics` must be a non-empty list");
      // A misplaced key would be ignored without a word, so it is an error.
      const extra = (object, allowed) => Object.keys(object).filter((key) => !allowed.includes(key));
      for (const key of extra(data, GUARDRAIL_KEYS)) fail("guardrails.yaml", `unknown key \`${key}\` (allowed: ${GUARDRAIL_KEYS.join(", ")})`);
      for (const topic of data.topics ?? []) {
        for (const key of extra(topic, TOPIC_KEYS)) {
          const hint = key === "answers" ? "; `answers:` goes at the end of the file with no spaces before it" : "";
          fail("guardrails.yaml", `topic ${topic.id}: unknown key \`${key}\` (allowed: ${TOPIC_KEYS.join(", ")})${hint}`);
        }
        if (!topic.id || !strings(topic.keywords)) fail("guardrails.yaml", `topic ${topic.id}: needs id and keywords`);
        if (topic.answer && !both(topic.answer)) fail("guardrails.yaml", `topic ${topic.id}: answer needs en and es`);
      }
      for (const [kind, value] of Object.entries(data.answers ?? {})) {
        if (!ANSWER_KINDS.includes(kind) || !both(value)) fail("guardrails.yaml", `answers.${kind}: unknown kind or missing language`);
      }
      guardrails = { names: data.names ?? [], topics: data.topics ?? [], answers: data.answers ?? {} };
    } catch (error) {
      fail("guardrails.yaml", error.message);
    }
  }

  return { chunks, voice, guardrails, errors, unapproved };
};
