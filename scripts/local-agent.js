// The chat handler outside AWS, for the dev server and the evals: in-memory limits,
// local knowledge and, unless LLM_PROVIDER says otherwise, a mock model.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { createHandler } from "../agent/handler.mjs";
import { loadKnowledge } from "./kb.js";

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

/** The site's content, as the last `pnpm build` published it. */
export const publicChunks = () => {
  const file = path("../dist/agent-index.json");
  if (!existsSync(file)) throw new Error("run `pnpm build` first: dist/agent-index.json is missing");
  return JSON.parse(readFileSync(file, "utf8")).chunks;
};

export const privateKnowledge = (dir) => {
  const found = dir ?? (existsSync(path("../knowledge")) ? path("../knowledge") : path("../test/fixtures/knowledge"));
  const { chunks, voice, guardrails, errors } = loadKnowledge(found);
  if (errors.length) throw new Error(errors.join("\n"));
  return { chunks, voice, guardrails, dir: found };
};

export const memoryStore = () => {
  const counts = new Map();
  return { hit: async (key) => counts.set(key, (counts.get(key) ?? 0) + 1).get(key) };
};

/**
 * A stand-in for the provider APIs that answers with the first sentence of the
 * first source. `mode`: ok | quota | slow | badjson | invent | initech.
 */
export const mockFetch = (mode = () => "ok") => async (url, { body, signal }) => {
  const kind = mode(url);
  if (kind === "quota") return new Response("quota exceeded", { status: 429 });
  if (kind === "slow") {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(resolve, 60_000);
      signal?.addEventListener("abort", () => {
        clearTimeout(timer);
        reject(signal.reason);
      });
    });
  }
  const prompt = JSON.parse(body).messages[1].content;
  const [, id, text] = prompt.match(/<source id="([^"]+)"[^>]*>\n([\s\S]*?)\n<\/source>/) ?? [];
  const first = text?.split(/(?<=\.)\s|\n/)[0];
  const answer = { invent: "He spent 37 years at Globex.", initech: "Initech hired him." }[kind] ?? first;
  const content = kind === "badjson" ? "Sure! Here is the answer." : JSON.stringify({ status: "answered", answer, sources: [id] });
  return Response.json({ choices: [{ message: { content } }] });
};

/** Real provider when LLM_PROVIDER is set (key in LLM_KEY; Cloudflare also needs LLM_ACCOUNT_ID). */
export const localHandler = ({ knowledge, limits, mode, log, provider = process.env.LLM_PROVIDER, config = {} }) =>
  createHandler({
    log,
    allowTrialProviders: true,
    config: async () => ({
      ...(provider && { providers: [provider], accountId: process.env.LLM_ACCOUNT_ID }),
      ...(process.env.LLM_MODEL && { models: { [provider]: process.env.LLM_MODEL } }),
      ...config,
      ...(limits && { limits }),
    }),
    knowledge: async () => knowledge,
    store: memoryStore(),
    hashKey: async () => "local",
    providerKey: async () => (provider ? (process.env.LLM_KEY ?? "") : "mock"),
    ...(!provider && { fetch: mockFetch(mode) }),
  });
