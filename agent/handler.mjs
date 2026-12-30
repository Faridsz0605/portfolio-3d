// POST /api/chat. Everything outside the process arrives through `deps`, so the
// same code runs in Lambda, in tests and in the local dev server.
//   config()    -> overrides of DEFAULT_CONFIG
//   knowledge() -> { chunks, voice, guardrails }
//   store.hit(key) -> how many times `key` was hit, this one included
//   hashKey()   -> secret used to hash visitor IPs
//   providerKey(name) -> API key, or null when not configured
//   converse(input, signal) -> Bedrock's answer; without it Bedrock is skipped
import { createHmac, randomUUID } from "node:crypto";

import { ANSWERS, defaultSources } from "./answers.mjs";
import { BadReply, citedIds, parseReply, review } from "./hooks/after-model.mjs";
import { parseRequest, screenInput, withinTotalLimit, withinVisitorLimit } from "./hooks/before-input.mjs";
import { selectSources } from "./hooks/before-model.mjs";
import { correctionFor, instructionsFor, messagesFor } from "./prompt.mjs";
import { PROVIDERS, ProviderError, complete, converse } from "./providers.mjs";
import { languageOf } from "./text.mjs";

export const DEFAULT_CONFIG = {
  enabled: true,
  limits: { messageChars: 500, perIpPerDay: 20, totalPerDay: 300 },
  providers: ["bedrock", "cloudflare", "openrouter"], // tried in this order
  models: {}, // { providerName: modelId }
  accountId: "", // Cloudflare account id (not a secret)
  timeoutMs: 8000,
};

const MAX_BODY = 8000;
// The account runs at most 10 Lambdas at once, shared with everything else in it,
// so a request with slow providers must not hold its slot for long.
const DEADLINE_MS = 14000;
const MIN_ATTEMPT_MS = 2000; // not worth starting a call with less than this left

/** An IPv6 visitor owns a whole /64, so that is what gets counted. */
export const visitorAddress = (ip) => {
  if (!ip.includes(":")) return ip;
  const [head, tail = ""] = ip.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  return [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right].slice(0, 4).join(":");
};

const reply = (statusCode, status, answer, sources) => ({
  statusCode,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  body: JSON.stringify({ answer, sources, status }),
});

export const createHandler = (deps) => async (event) => {
  const { now = () => Date.now(), log = () => {}, fetch: send } = deps;
  const started = now();
  let locale = "en";
  let answers = ANSWERS;

  const done = (statusCode, status, kind, sources = defaultSources(locale), answer = answers[kind][locale], info = {}) => {
    log({ status, reason: kind, code: statusCode, ms: now() - started, ...info }); // never message text or IP
    return reply(statusCode, status, answer, sources);
  };

  try {
    // The language is read first, so that even a configuration failure is answered in it.
    const raw = event.isBase64Encoded ? Buffer.from(event.body ?? "", "base64").toString() : (event.body ?? "");
    let body = null;
    try {
      body = raw.length <= MAX_BODY ? JSON.parse(raw) : null;
    } catch {
      /* invalid JSON is an invalid request */
    }
    if (body?.locale === "es") locale = "es";

    const overrides = await deps.config();
    const config = { ...DEFAULT_CONFIG, ...overrides, limits: { ...DEFAULT_CONFIG.limits, ...overrides.limits } };
    const request = parseRequest(body, config.limits);
    if (!request) return done(400, "blocked", "invalid");

    // A question in Spanish on the English page is answered in Spanish, from the Spanish text.
    locale = languageOf(request.message, request.locale);
    request.locale = locale;

    if (config.enabled !== true) return done(200, "fallback", "fallback");

    const day = new Date(started).toISOString().slice(0, 10);
    const ip = event.requestContext?.http?.sourceIp;
    if (!ip) throw new Error("no source IP");
    const visitor = createHmac("sha256", await deps.hashKey()).update(`${day}|${visitorAddress(ip)}`).digest("hex");
    if (!(await withinVisitorLimit(deps.store, visitor, day, config.limits))) return done(429, "blocked", "limit");

    const { chunks, voice, guardrails } = await deps.knowledge();
    answers = { ...ANSWERS, ...guardrails.answers };

    const screened = screenInput([request.message, ...request.history], guardrails);
    if (screened) {
      const personal = screened.reason === "personal" || screened.reason === "secret";
      const fixed = screened.topic?.answer?.[locale];
      return done(200, "blocked", personal ? "personalData" : "blocked", defaultSources(locale), fixed, {
        reason: screened.reason,
      });
    }

    const sources = selectSources(chunks, request);
    if (!sources) return done(200, "unknown", "unknown");
    if (!(await withinTotalLimit(deps.store, day, config.limits))) return done(429, "blocked", "limit");

    const links = (ids) =>
      [...new Map(sources.filter((c) => ids.includes(c.id)).map((c) => [c.url, { title: c.title, url: c.url }])).values()];
    const related = links(sources.slice(0, 3).map((c) => c.id));

    const canary = `ref-${randomUUID().slice(0, 8)}`;
    const instructions = instructionsFor(locale, voice, canary, day);
    const messages = messagesFor(instructions, sources, request);

    const context = { chunks: sources, vocabulary: chunks, guardrails, instructions, voice, canary };
    const timeLeft = () => Math.min(config.timeoutMs, DEADLINE_MS - (now() - started));
    const tooLate = () => timeLeft() < Math.min(MIN_ATTEMPT_MS, config.timeoutMs);

    for (const name of config.providers) {
      const provider = PROVIDERS[name];
      if (!provider || tooLate() || !(provider.production || deps.allowTrialProviders)) continue;
      try {
        const model = config.models[name] ?? provider.model;
        let call;
        if (provider.converse) {
          if (!deps.converse) continue;
          call = (asked) => converse(model, asked, { timeoutMs: timeLeft(), send: deps.converse });
        } else {
          const key = await deps.providerKey(name);
          if (key === null) continue;
          const url = provider.url.replace("{accountId}", config.accountId);
          call = (asked) => complete({ ...provider, url, key, model }, asked, { timeoutMs: timeLeft(), ...(send && { fetch: send }) });
        }
        const askModel = async (extra = []) => {
          const output = parseReply(await call([...messages, ...extra]));
          if (output.status === "answered" && languageOf(output.answer, locale) !== locale) throw new BadReply("wrong language");
          return output.sources ? { ...output, sources: citedIds(output.sources, sources) } : output;
        };

        let output = await askModel();
        let result = output.status === "answered" ? review(output, context) : {};
        // One chance to correct a figure, name, claim or source, never more: a reply that invents
        // must not be asked for again until one slips through.
        const corrected = result.unsupported && !tooLate() ? result.fault : undefined;
        if (corrected) {
          output = await askModel(correctionFor(output, result.unsupported, sources.map((c) => c.id), locale));
          result = output.status === "answered" ? review(output, context) : {};
        }
        const info = { provider: name, ...(corrected && { corrected }), ...(result.trimmed && { trimmed: result.trimmed }) };
        if (!result.reply) return done(200, "unknown", "unknown", related, undefined, { ...info, ...(result.fault && { rejected: result.fault }) });
        return done(200, "answered", "answered", links(result.reply.sources), result.reply.answer, info);
      } catch (error) {
        // Other errors may quote their input (a malformed key, for one): log only their kind.
        const ours = error instanceof BadReply || error instanceof ProviderError;
        log({ provider: name, failed: error.name === "TimeoutError" ? "timeout" : ours ? error.message : error.name });
      }
    }
    return done(200, "fallback", "fallback");
  } catch (error) {
    log({ error: error.name, detail: error.message });
    return done(503, "fallback", "fallback");
  }
};
