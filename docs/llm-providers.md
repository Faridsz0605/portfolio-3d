# LLM providers

## Amazon Bedrock (first choice)

Chosen by Farid on 2026-12-30: free quotas ran out or were saturated too often. Farid confirmed that day that the account can call Bedrock; answer quality is still to be measured with the evals in [agent.md](agent.md#turn-bedrock-on).

Price in us-east-1, from the AWS price list of 2026-12-29. A question is about 2,500 tokens in and 500 out.

| Model | USD per 1M tokens (in / out) | USD per 1,000 questions | Notes |
| --- | --- | --- | --- |
| `us.amazon.nova-micro-v1:0` (default) | 0.035 / 0.14 | 0.16 | cheapest of those compared that writes both languages; no JSON mode, so the parser reads the object out of the reply |
| `openai.gpt-oss-20b-1:0` (allowed, off) | 0.07 / 0.30 | 0.33 | use it if Nova Micro fails the evals: change `models.bedrock` in the config, no deploy |
| Gemma 3 4B | 0.04 / 0.08 | 0.14 | hardly cheaper and a smaller model; not tried |
| Claude Haiku 5.5 (global) | 0.10 / 0.50 | 0.50 | sold through AWS Marketplace; not needed for this task |

- **Worst case**: the daily limit is 500 questions, each at most two calls. With Nova Micro and replies capped at 500 tokens that is under 0.20 USD a day (about 6 USD a month) if someone used up the limit every day. AWS Budgets only sends an email; the daily limit is what stops the spending.
- **Bedrock Guardrails is not used**: charged per check and per 1,000 characters, it would cost several times the model. The hooks in `agent/hooks/` cost nothing.
- Neither model needs an AWS Marketplace subscription ([model access](https://docs.aws.amazon.com/bedrock/latest/userguide/model-access.html)). Some new accounts have an applied quota of 0 tokens and get `ThrottlingException` on the first call; AWS has to raise it. Farid's account started at 0: the on-demand Nova Micro quota is not adjustable there, the cross-region one is, which is why the default model is the `us.` profile. It may answer from Virginia, Ohio or Oregon.
- [Nova Micro](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-nova-micro.html) dates from December 2024 and can be retired with six months of notice.

## Free providers (backup)

Review of the free providers for the public chat. **Checked on 2026-12-28; OpenRouter on 2026-12-29.** Terms and free tiers change: read the linked page again before adding or relying on one. This is a reading of the published terms by an AI coding agent, not legal advice.

Source list: [open-free-llm-api/awesome-freellm-apis](https://github.com/open-free-llm-api/awesome-freellm-apis) (20 providers).

Requirement for production: the terms allow serving a public chat. Training on messages is accepted only because the chat says so next to the input.

## Used by the agent as backup

Order of attempts: Bedrock, Cloudflare, OpenRouter. The last two need no card. A provider without a stored key is skipped.

| | Cloudflare Workers AI | OpenRouter |
| --- | --- | --- |
| Public use | Allowed under the standard terms | Allowed inside your product (not reselling API access), subject to each model's terms; you answer for your end users |
| Trains on messages | No training, no retention for standard inference | Depends on who serves the free model: **assume yes** |
| Free quota | 10,000 neurons a day: roughly 80 questions at about 2,500 tokens in and 500 out | 50 requests a day and 20 a minute, shared by all free models |
| OpenAI-compatible | Yes (needs the account id) | Yes |
| Default model | `@cf/openai/gpt-oss-120b` | `particle-ai/particle-1:free` |
| ES/EN quality | Good: 20 real questions on 2026-12-29, 16 answered, 4 rightly "unknown" or missing from the site, median 1.5 s | Good when it answers (25 of 26 fact evals through another gateway), but often busy: 4 of 10 real questions answered on 2026-12-29 |
| Terms | [developer platform terms](https://www.cloudflare.com/service-specific-terms-developer-platform/), [data usage](https://developers.cloudflare.com/workers-ai/platform/data-usage/), [pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) | [terms](https://openrouter.ai/terms), [free limits](https://openrouter.ai/pricing) |

Notes on OpenRouter (checked on 2026-12-29):

- It is a backup, not a main provider: the free capacity is shared with everyone, so 429s and replies over 8 s are common whatever the key.
- If the default model fails, OpenRouter tries `z-ai/glm-5.3:free` (`extra.models` in `agent/providers.mjs`).
- Free models change often: [current list](https://openrouter.ai/collections/free-models). Avoid the ones served by NVIDIA (trial terms) or Google AI Studio (terms below), the "stealth" ones, and `openrouter/free`, which may route to any of them.
- The terms of Particle AI and Decart, which serve the two models, were **not verified**.

## Not usable in production

| Provider | Why | Terms |
| --- | --- | --- |
| OpenCode Zen (free models) | "Free-tier chat models require OpenCode": they cannot be called from another client. Paid models are out of scope | [docs](https://opencode.ai/docs/zen/) |
| NVIDIA NIM | §1.2: trial purposes only, not in production. Kept in the registry for local development | [API Trial Terms](https://assets.ngc.nvidia.com/products/api-catalog/legal/NVIDIA%20API%20Trial%20Terms%20of%20Service.pdf) |
| Google Gemini (free) | Apps available to users in the EEA, Switzerland or the UK may only use paid services; this site is public | [API terms](https://ai.google.dev/gemini-api/terms) |
| Cohere (trial keys) | "Not permitted to be used for production or commercial purposes" | [docs](https://docs.cohere.com/docs/rate-limits) |

## Not adopted

| Provider | Status |
| --- | --- |
| Groq | Terms allow it (§3.1) and it does not train on messages. Removed: Farid could not sign in |
| Kilo Gateway | Terms allow it, but its free models train on messages and it asked Farid to pay. Removed |
| Mistral AI | Credit-based free use; whether it covers a public chat was not verified |
| ModelScope, OVHcloud, LLM7.io, Ollama Cloud, AMD, Agnes AI, Aion Labs, Gonka, Z AI, Chutes, Glhf, SiliconFlow | Terms not verified |

## Changing providers or models

No deploy needed: set the `/sayagos/agent/config` parameter (see [agent.md](agent.md)). A provider that is not in `agent/providers.mjs` needs a code change. After any change run the private evals against it:

```bash
pnpm build
LLM_PROVIDER=openrouter LLM_KEY=... pnpm kb:eval --print
```
