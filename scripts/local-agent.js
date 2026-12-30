// The chat handler outside AWS, for the dev server and the evals: in-memory limits,
// local knowledge and, unless LLM_PROVIDER says otherwise, a mock model.
import { execFile } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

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

/** The same stand-in, shaped like Bedrock's Converse API. */
export const mockConverse = (mode) => async (input, signal) => {
  const body = JSON.stringify({ messages: [null, { content: input.messages[0].content[0].text }] });
  const response = await mockFetch(mode)("bedrock", { body, signal });
  if (!response.ok) throw Object.assign(new Error("quota"), { name: "ThrottlingException" });
  const { choices } = await response.json();
  return { stopReason: "end_turn", output: { message: { content: [{ text: choices[0].message.content }] } } };
};

/** Bedrock through the AWS CLI, with whatever credentials it has. */
const cliConverse = async (input, signal) => {
  const args = ["bedrock-runtime", "converse", "--region", "us-east-1", "--output", "json", "--cli-input-json", JSON.stringify(input)];
  try {
    return JSON.parse((await promisify(execFile)("aws", args, { signal })).stdout);
  } catch (error) {
    if (!signal.aborted) console.error(error.stderr?.trim() || error.message);
    throw error;
  }
};

/** Real provider when LLM_PROVIDER is set (key in LLM_KEY; Cloudflare also needs LLM_ACCOUNT_ID; Bedrock uses the AWS CLI). */
export const localHandler = ({ knowledge, limits, mode, log, onReply = () => {}, provider = process.env.LLM_PROVIDER, config = {} }) =>
  createHandler({
    log,
    allowTrialProviders: true,
    config: async () => ({
      ...(provider === "bedrock" && { timeoutMs: 12_000 }), // the CLI itself takes a second or two to start
      ...(provider && { providers: [provider], accountId: process.env.LLM_ACCOUNT_ID }),
      ...(process.env.LLM_MODEL && { models: { [provider]: process.env.LLM_MODEL } }),
      ...config,
      ...(limits && { limits }),
    }),
    knowledge: async () => knowledge,
    store: memoryStore(),
    hashKey: async () => "local",
    providerKey: async () => (provider ? (process.env.LLM_KEY ?? "") : "mock"),
    converse: async (input, signal) => {
      const out = await (provider ? cliConverse : mockConverse(mode))(input, signal);
      onReply(out.output?.message?.content?.map((block) => block.text ?? "").join(""));
      return out;
    },
    ...(!provider && { fetch: mockFetch(mode) }),
  });
