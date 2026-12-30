// Amazon Bedrock through its Converse API, and one adapter for every OpenAI-compatible
// provider. `production` follows the terms review in docs/llm-providers.md: only those
// may serve the public chat.
export const PROVIDERS = {
  bedrock: {
    converse: true, // signed with the Lambda's role: there is no key to store
    model: "us.amazon.nova-micro-v1:0",
    production: true,
  },
  cloudflare: {
    url: "https://api.cloudflare.com/client/v4/accounts/{accountId}/ai/v1/chat/completions",
    model: "@cf/openai/gpt-oss-120b",
    // Low effort: long answers pass the 8 s limit without it. JSON mode: the model sometimes
    // breaks the format without it. Not json_schema, which can pad with spaces until cut off.
    extra: { reasoning_effort: "low", response_format: { type: "json_object" } },
    production: true,
  },
  openrouter: {
    url: "https://openrouter.ai/api/v1/chat/completions",
    model: "particle-ai/particle-1:free",
    // OpenRouter itself tries these when the model above fails.
    extra: { models: ["z-ai/glm-5.3:free"], reasoning: { effort: "low" }, response_format: { type: "json_object" } },
    production: true,
  },
  // Trial terms forbid production use: local development only.
  nvidia: {
    url: "https://integrate.api.nvidia.com/v1/chat/completions",
    model: "nvidia/nemotron-3.5-lightning-30b-a3b",
    production: false,
  },
};

// Enough to vary the wording. Higher makes small models invent, and the checks then refuse the reply.
export const TEMPERATURE = 0.5;
export const MAX_TOKENS = 1500; // reasoning models spend part of this before answering

// The models the Lambda's role may call (the same list is in infra/lib/portfolio-agent.ts).
// `maxTokens` caps what one reply can cost; an 80-word answer needs about 200.
export const BEDROCK_MODELS = {
  // "us." is AWS's cross-region profile: Virginia, Ohio or Oregon answers.
  "us.amazon.nova-micro-v1:0": { maxTokens: 500 },
  "amazon.nova-micro-v1:0": { maxTokens: 500 },
  // Reasoning spends tokens before the answer starts.
  "openai.gpt-oss-20b-1:0": { maxTokens: 1200, fields: { reasoning_effort: "low" } },
};

/** A failure described by this file, so its message is safe to log. */
export class ProviderError extends Error {}

/**
 * -> the reply text from Bedrock. `send(input, signal)` performs the Converse call.
 * Throws on any AWS error, timeout, cut or unexpected body.
 */
export const converse = async (model, messages, { timeoutMs, send }) => {
  const settings = BEDROCK_MODELS[model];
  if (!settings) throw new ProviderError("model not allowed");
  const signal = AbortSignal.timeout(timeoutMs);
  const input = {
    modelId: model,
    system: messages.filter((m) => m.role === "system").map((m) => ({ text: m.content })),
    messages: messages.filter((m) => m.role !== "system").map((m) => ({ role: m.role, content: [{ text: m.content }] })),
    inferenceConfig: { maxTokens: settings.maxTokens, temperature: TEMPERATURE },
    ...(settings.fields && { additionalModelRequestFields: settings.fields }),
  };
  let out;
  try {
    out = await send(input, signal);
  } catch (error) {
    // AWS messages can name the account and the role: keep only the kind of error.
    throw new ProviderError(signal.aborted ? "timeout" : error.name);
  }
  if (out?.stopReason === "max_tokens") throw new ProviderError("cut off");
  // Reasoning models also return a block with their reasoning, which has no `text`.
  const text = (out?.output?.message?.content ?? []).map((block) => block.text ?? "").join("");
  if (!text.trim()) throw new ProviderError("no content");
  return text;
};

/** -> the reply text. Throws on any HTTP error, timeout or unexpected body. */
export const complete = async ({ url, model, extra, key }, messages, { timeoutMs, fetch: send = fetch }) => {
  const response = await send(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...(key && { authorization: `Bearer ${key}` }) },
    body: JSON.stringify({ model, messages, temperature: TEMPERATURE, max_tokens: MAX_TOKENS, ...extra }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new ProviderError(`HTTP ${response.status}`);
  const choice = (await response.json())?.choices?.[0];
  if (choice?.finish_reason === "length") throw new ProviderError("cut off");
  const text = choice?.message?.content;
  if (typeof text !== "string") throw new ProviderError("no content");
  return text;
};
