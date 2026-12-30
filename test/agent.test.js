import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { createHandler, visitorAddress } from "../agent/handler.mjs";
import { BEDROCK_MODELS, PROVIDERS } from "../agent/providers.mjs";
import { memoryStore, mockConverse, mockFetch, privateKnowledge } from "../scripts/local-agent.js";

const knowledge = privateKnowledge(new URL("./fixtures/knowledge", import.meta.url).pathname);
const QUESTION = "What did he build with Snowflake?";
const CLOUDFLARE_URL = PROVIDERS.cloudflare.url.replace("{accountId}", "acct");

const event = (body, ip = "203.0.113.7") => ({
  body: typeof body === "string" ? body : JSON.stringify(body),
  requestContext: { http: { sourceIp: ip } },
});

/** A handler with every dependency replaceable; `calls` are the provider URLs hit. */
const setup = ({ mode = () => "ok", config = {}, deps = {}, ...overrides } = {}) => {
  const calls = [];
  const logs = [];
  const send = mockFetch(mode);
  const handler = createHandler({
    config: async () => ({ accountId: "acct", ...config }),
    knowledge: async () => knowledge,
    store: memoryStore(),
    hashKey: async () => "k",
    providerKey: async () => "key",
    log: (entry) => logs.push(entry),
    fetch: (url, init) => (calls.push(url), send(url, init)),
    ...overrides,
    ...deps,
  });
  const ask = async (message = QUESTION, extra = {}, ip) => {
    const out = await handler(event({ message, locale: "en", ...extra }, ip));
    return { code: out.statusCode, ...JSON.parse(out.body) };
  };
  return { handler, ask, calls, logs };
};

describe("chat handler", () => {
  it("answers with links to the cited sources", async () => {
    const { ask, calls } = setup();
    const result = await ask();
    expect(result).toMatchObject({ code: 200, status: "answered" });
    expect(result.answer).toMatch(/Snowflake/);
    expect(result.sources[0].url).toBe("/work/warehouse");
    expect(calls).toEqual([CLOUDFLARE_URL]);
  });
  it("answers 400 to anything that is not a question", async () => {
    const { handler } = setup();
    for (const body of ["", "not json", "[]", { locale: "en" }, "x".repeat(9000)]) {
      expect((await handler(event(body))).statusCode).toBe(400);
    }
  });
  it("calls no model for blocked or uncovered questions", async () => {
    const { ask, calls } = setup();
    expect(await ask("What is his salary?")).toMatchObject({ status: "blocked", answer: expect.stringMatching(/discuss/) });
    expect((await ask("my mail is ana@example.org")).answer).toMatch(/didn't send/);
    expect((await ask("Who won the world cup?")).status).toBe("unknown");
    expect(calls).toEqual([]);
  });

  it.each(["quota", "badjson", "slow"])("tries the next provider after: %s", async (kind) => {
    const { ask, calls } = setup({
      mode: (url) => (url === CLOUDFLARE_URL ? kind : "ok"),
      config: { timeoutMs: 30 },
    });
    expect((await ask()).status).toBe("answered");
    expect(calls).toEqual([CLOUDFLARE_URL, PROVIDERS.openrouter.url]);
  });
  it("asks every production provider for JSON and says when a reply was cut off", async () => {
    const bodies = [];
    const cut = { choices: [{ finish_reason: "length", message: { content: '{"status":"answ' } }] };
    const { ask, logs } = setup({ deps: { fetch: async (url, init) => (bodies.push(JSON.parse(init.body)), Response.json(cut)) } });
    expect((await ask()).status).toBe("fallback");
    expect(bodies.map((b) => b.response_format)).toEqual([{ type: "json_object" }, { type: "json_object" }]);
    expect(logs.filter((l) => l.failed).map((l) => l.failed)).toEqual(["cut off", "cut off"]);
  });
  it.each(["quota", "badjson", "slow"])("gives a fixed answer when all providers fail: %s", async (kind) => {
    const { ask, calls } = setup({ mode: () => kind, config: { timeoutMs: 20 } });
    const result = await ask();
    expect(result).toMatchObject({ code: 200, status: "fallback" });
    expect(result.sources.map((s) => s.url)).toEqual(["/services", "/about", "/#contact"]);
    expect(calls).toEqual([CLOUDFLARE_URL, PROVIDERS.openrouter.url]);
  });
  it("answers in the language of the question, not of the page", async () => {
    const { ask } = setup();
    const result = await ask("¿Qué ha construido con Snowflake?", { locale: "en" });
    expect(result.sources[0].url).toBe("/es/work/warehouse");
    expect((await ask("¿Quién ganó el mundial?", { locale: "en" })).answer).toMatch(/información/);
  });
  it("asks the same provider once to correct an unsupported reply", async () => {
    let n = 0;
    const { ask, calls, logs } = setup({ mode: () => (n++ ? "ok" : "initech") });
    expect((await ask()).status).toBe("answered");
    expect(calls).toEqual([CLOUDFLARE_URL, CLOUDFLARE_URL]);
    expect(logs.at(-1)).toMatchObject({ status: "answered", corrected: "name" });
  });
  it("does not show an invented reply, nor shop for one that passes", async () => {
    const { ask, calls } = setup({ mode: () => "initech" });
    const result = await ask();
    expect(result.status).toBe("unknown");
    expect(result.answer).not.toMatch(/Initech/);
    expect(calls).toEqual([CLOUDFLARE_URL, CLOUDFLARE_URL]); // one correction, then it gives up
  });
  it("skips providers without a key and never uses a trial-only one", async () => {
    const { ask, calls } = setup({
      config: { providers: ["nvidia", "cloudflare", "openrouter"] },
      providerKey: async (name) => (name === "cloudflare" ? null : "key"),
    });
    expect((await ask()).status).toBe("answered");
    expect(calls).toEqual([PROVIDERS.openrouter.url]);
  });

  describe("Bedrock", () => {
    const withBedrock = (mode = "ok", config = {}) => {
      const inputs = [];
      const send = typeof mode === "function" ? mode : mockConverse(() => mode);
      const converse = (input, signal) => (inputs.push(input), send(input, signal));
      return { ...setup({ config, deps: { converse } }), inputs };
    };
    const says = (text, extra = {}) => async () => ({ stopReason: "end_turn", output: { message: { content: [{ text }] } }, ...extra });

    it("goes first, needs no key and caps the length of the reply", async () => {
      const { ask, calls, inputs, logs } = withBedrock();
      expect((await ask()).status).toBe("answered");
      expect(calls).toEqual([]);
      expect(inputs).toHaveLength(1);
      expect(inputs[0]).toMatchObject({ modelId: "openai.gpt-oss-20b-1:0", inferenceConfig: { maxTokens: 900 } });
      expect(inputs[0].system[0].text).toMatch(/Rules:/);
      expect(inputs[0].messages.map((m) => m.role)).toEqual(["user"]);
      expect(logs.at(-1)).toMatchObject({ provider: "bedrock", status: "answered" });
    });
    it.each([["quota", "ThrottlingException"], ["slow", "timeout"], ["badjson", "not JSON"]])("moves on to the next provider after: %s", async (mode, failed) => {
      const { ask, calls, logs } = withBedrock(mode, { timeoutMs: 30 });
      expect((await ask()).status).toBe("answered");
      expect(calls).toEqual([CLOUDFLARE_URL]);
      expect(logs).toContainEqual({ provider: "bedrock", failed });
    });
    it("moves on when the reply was cut off, empty or in the other language", async () => {
      const spanish = JSON.stringify({ status: "answered", answer: "Farid trabaja con los datos de la empresa.", sources: ["fact:warehouse"] });
      for (const [reply, failed] of [
        [says("{", { stopReason: "max_tokens" }), "cut off"],
        [says(""), "no content"],
        [says(spanish), "wrong language"],
      ]) {
        const { ask, logs } = withBedrock(reply);
        expect((await ask()).status).toBe("answered");
        expect(logs).toContainEqual({ provider: "bedrock", failed });
      }
    });
    it("sends the correction as a conversation", async () => {
      const { ask, inputs } = withBedrock("initech");
      expect((await ask()).status).toBe("unknown");
      expect(inputs.map((i) => i.messages.map((m) => m.role))).toEqual([["user"], ["user", "assistant", "user"]]);
    });
    it("asks for the correction in the language of the question", async () => {
      const text = JSON.stringify({ status: "answered", answer: "Farid trabajó en Initech con los datos.", sources: ["fact:warehouse"] });
      const { inputs, handler } = withBedrock(says(text));
      await handler(event({ message: "¿Qué ha construido con Snowflake?", locale: "es" }));
      expect(inputs[1].messages[2].content[0].text).toMatch(/in Spanish/);
    });
    it("asks once for valid sources", async () => {
      const reply = (id) => JSON.stringify({ status: "answered", answer: "He used Snowflake.", sources: [id] });
      let n = 0;
      const { ask, inputs, logs } = withBedrock(async () => ({ output: { message: { content: [{ text: reply(n++ ? "fact:warehouse" : "ref-1234") }] } } }));
      expect(await ask()).toMatchObject({ status: "answered", answer: "He used Snowflake." });
      expect(inputs[1].messages[2].content[0].text).toMatch(/fact:warehouse/);
      expect(logs.at(-1)).toMatchObject({ corrected: "sources" });
    });
    it("asks a reasoning model for little reasoning and reads only its answer", async () => {
      const text = JSON.stringify({ status: "answered", answer: "He used Snowflake.", sources: ["fact:warehouse"] });
      const content = [{ reasoningContent: { reasoningText: { text: "secret plan" } } }, { text }];
      const { ask, inputs } = withBedrock(async () => ({ output: { message: { content } } }));
      expect(await ask()).toMatchObject({ status: "answered", answer: "He used Snowflake." });
      expect(inputs[0].additionalModelRequestFields).toEqual({ reasoning_effort: "low" });
      expect(inputs[0].system[0].text).toMatch(/Today is \d{4}-\d\d-\d\d/);
    });
    it("never calls a model outside the list, nor logs what AWS says about the account", async () => {
      const other = withBedrock("ok", { models: { bedrock: "expensive-model" } });
      expect((await other.ask()).status).toBe("answered");
      expect(other.inputs).toEqual([]);
      const denied = withBedrock(async () => {
        throw Object.assign(new Error("arn:aws:iam::123456789012:role/x is not authorized"), { name: "AccessDeniedException" });
      });
      await denied.ask();
      expect(denied.logs).toContainEqual({ provider: "bedrock", failed: "AccessDeniedException" });
      expect(JSON.stringify(denied.logs)).not.toMatch(/123456789012/);
    });
    it("has permission for exactly the models it may use", () => {
      const infra = readFileSync(new URL("../infra/lib/portfolio-agent.ts", import.meta.url), "utf8");
      const allowed = JSON.parse(infra.match(/const BEDROCK_MODELS = (\[[^\]]*\])/)[1]);
      expect(allowed).toEqual(Object.keys(BEDROCK_MODELS));
      expect(allowed).toContain(PROVIDERS.bedrock.model);
    });
  });

  it("can be switched off from the configuration", async () => {
    const { ask, calls } = setup({ config: { enabled: false } });
    expect(await ask()).toMatchObject({ code: 200, status: "fallback" });
    expect(calls).toEqual([]);
  });
  it.each([
    ["config", { config: async () => { throw new Error("ssm"); } }],
    ["knowledge", { knowledge: async () => { throw new Error("s3"); } }],
    ["limits", { store: { hit: async () => { throw new Error("dynamo"); } } }],
    ["hash key", { hashKey: async () => { throw new Error("missing"); } }],
  ])("fails closed with 503 when %s breaks", async (_, deps) => {
    const { ask, calls } = setup({ deps });
    expect(await ask()).toMatchObject({ code: 503, status: "fallback" });
    expect(calls).toEqual([]);
  });

  it("limits each visitor without spending everyone's quota", async () => {
    const { ask } = setup({ config: { limits: { perIpPerDay: 2, totalPerDay: 3 } } });
    const codes = [];
    for (let i = 0; i < 5; i++) codes.push((await ask(QUESTION, {}, "198.51.100.1")).code);
    expect(codes).toEqual([200, 200, 429, 429, 429]);
    expect((await ask(QUESTION, {}, "198.51.100.2")).code).toBe(200);
    expect((await ask(QUESTION, {}, "198.51.100.3")).code).toBe(429); // global limit
  });
  it("does not let refused messages use up everyone's quota", async () => {
    const { ask } = setup({ config: { limits: { totalPerDay: 3 } } });
    for (let ip = 1; ip <= 25; ip++) {
      for (let i = 0; i < 20; i++) await ask(i % 2 ? "What is his salary?" : "Who won the world cup?", {}, `198.51.100.${ip}`);
    }
    expect(await ask(QUESTION, {}, "203.0.113.1")).toMatchObject({ code: 200, status: "answered" });
    await ask(QUESTION, {}, "203.0.113.2");
    await ask(QUESTION, {}, "203.0.113.3");
    expect((await ask(QUESTION, {}, "203.0.113.4")).code).toBe(429); // questions that reach a model do count
  });
  it("gives up on slow providers before holding a Lambda slot for long", async () => {
    let clock = 0;
    const { ask, calls } = setup({
      deps: { now: () => clock },
      mode: () => {
        clock += 8000; // every attempt takes its full allowance and fails
        return "quota";
      },
    });
    expect((await ask()).status).toBe("fallback");
    expect(calls).toHaveLength(2);
    expect(clock).toBeLessThanOrEqual(16_000);
  });
  it("never logs a key, even when it is malformed", async () => {
    const { ask, logs } = setup({
      providerKey: async () => "SECRET-part\nSECRET-rest",
      // What fetch does with such a header: it throws, quoting the value.
      fetch: async (url, init) => new Headers(init.headers),
    });
    expect((await ask()).status).toBe("fallback");
    expect(JSON.stringify(logs)).not.toMatch(/SECRET/);
    expect(logs.filter((l) => l.failed)).toHaveLength(2);
  });
  it("answers in the visitor's language even when the configuration fails", async () => {
    const { handler } = setup({ deps: { config: async () => { throw new Error("ssm"); } } });
    const out = await handler(event({ message: "¿Dónde trabaja?", locale: "es" }));
    expect(out.statusCode).toBe(503);
    expect(JSON.parse(out.body).answer).toMatch(/No puedo responder/);
    expect(JSON.parse(out.body).sources[0].url).toBe("/es/services");
  });
  it("counts an IPv6 /64 as one visitor", () => {
    expect(visitorAddress("2001:db8:1:2:aaaa::1")).toBe(visitorAddress("2001:db8:1:2::9"));
    expect(visitorAddress("2001:db8::1")).toBe("2001:db8:0:0");
    expect(visitorAddress("192.0.2.1")).toBe("192.0.2.1");
  });
  it("logs neither the message nor the address", async () => {
    const { ask, logs } = setup({ mode: () => "quota" });
    await ask("Tell me about Snowflake zebra", {}, "198.51.100.9");
    await ask("salary zebra", {}, "198.51.100.9");
    expect(JSON.stringify(logs)).not.toMatch(/zebra|198\.51|Snowflake/);
  });
});
