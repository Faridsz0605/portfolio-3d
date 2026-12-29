# LLM providers

Review of the free providers for the public chat. **Checked on 2026-12-28.** Terms and free tiers change: read the linked page again before adding or relying on one. This is a reading of the published terms by an AI coding agent, not legal advice.

Source list: [open-free-llm-api/awesome-freellm-apis](https://github.com/open-free-llm-api/awesome-freellm-apis) (21 providers).

Requirement for production: the terms allow serving a public chat. Training on messages is accepted only because the chat says so next to the input.

## Used by the agent

Order of attempts: Groq, Cloudflare, Kilo. The first two do not train on messages; Kilo does, so it is only the last resort. A provider without a stored key is skipped.

| | Groq | Cloudflare Workers AI | Kilo Gateway |
| --- | --- | --- | --- |
| Public use | Allowed: §3.1 grants use in a Customer Application with End Users (preview and beta models excluded) | Allowed under the standard terms; 10,000 free neurons a day | Allowed: §2.A covers making the service available through your application; you answer for your end users |
| Trains on messages | No: inputs are not used beyond providing the service (§4.2) | No training, no retention for standard inference | **Yes** on every free model in the catalog (`mayTrainOnYourPrompts`); Kilo also takes a perpetual licence on submitted data (§7.A) |
| Free quota | Limits page lists 10 RPM, 100 RPD, 8K TPM, 200K TPD for `openai/gpt-oss-120b`; confirm on your account | 10,000 neurons a day | Free models "subject to rate limits" (per account with a key, per IP without); numbers not published |
| OpenAI-compatible | Yes | Yes (needs the account id) | Yes |
| Default model | `openai/gpt-oss-120b` | `@cf/openai/gpt-oss-120b` | `particle-ai/particle-1:free` |
| ES/EN quality | Not verified | Not verified | Tested: 25 of 26 fact evals (the miss was a 429) |
| Terms | [services agreement](https://console.groq.com/docs/legal/services-agreement), [rate limits](https://console.groq.com/docs/rate-limits) | [developer platform terms](https://www.cloudflare.com/service-specific-terms-developer-platform/), [data usage](https://developers.cloudflare.com/workers-ai/platform/data-usage/), [pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) | [kilo.ai/terms](https://kilo.ai/terms), [free models](https://kilo.ai/docs/gateway/models-and-providers) |

Notes on Kilo:

- Without a key the limit is per IP, and Lambda shares its outgoing IPs: every anonymous call from AWS returned 429 in testing. **A Kilo account key is required.**
- Free models change often. Avoid NVIDIA-served free models (trial terms, below) and `kilo-auto/free`, which may route to them.
- Each model's upstream provider has its own terms. Those of Particle AI were **not verified**.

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
| OpenRouter | Terms allow use inside your product, subject to each model's terms; 50 free requests a day without credits. Reasonable fourth choice |
| Mistral AI | Credit-based free use; whether it covers a public chat was not verified |
| ModelScope, OVHcloud, LLM7.io, Ollama Cloud, AMD, Agnes AI, Aion Labs, Gonka, Z AI, Chutes, Glhf, SiliconFlow | Terms not verified |

## Changing providers or models

No deploy needed: set the `/sayagos/agent/config` parameter (see [agent.md](agent.md)). A provider that is not in `agent/providers.mjs` needs a code change. After any change run the private evals against it:

```bash
pnpm build
LLM_PROVIDER=groq LLM_KEY=... pnpm kb:eval --print
```
