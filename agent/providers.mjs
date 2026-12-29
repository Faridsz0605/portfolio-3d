// One adapter for every OpenAI-compatible provider. `production` follows the terms
// review in docs/llm-providers.md: only those may serve the public chat.
export const PROVIDERS = {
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

export const MAX_TOKENS = 1500; // reasoning models spend part of this before answering

/** A failure described by this file, so its message is safe to log. */
export class ProviderError extends Error {}

/** -> the reply text. Throws on any HTTP error, timeout or unexpected body. */
export const complete = async ({ url, model, extra, key }, messages, { timeoutMs, fetch: send = fetch }) => {
  const response = await send(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...(key && { authorization: `Bearer ${key}` }) },
    body: JSON.stringify({ model, messages, temperature: 0.2, max_tokens: MAX_TOKENS, ...extra }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new ProviderError(`HTTP ${response.status}`);
  const choice = (await response.json())?.choices?.[0];
  if (choice?.finish_reason === "length") throw new ProviderError("cut off");
  const text = choice?.message?.content;
  if (typeof text !== "string") throw new ProviderError("no content");
  return text;
};
