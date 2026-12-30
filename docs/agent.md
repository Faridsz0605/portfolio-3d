# Portfolio agent

The chat on the home page. It answers questions about Farid from a small knowledge base and links the sources of each answer.

```
browser ──POST /api/chat──> API Gateway (HTTP, throttled) ──> Lambda (agent/)
                                                               ├─ DynamoDB: daily counters
                                                               ├─ S3: private knowledge.json
                                                               ├─ sayagos.tech/agent-index.json (public content)
                                                               ├─ SSM: keys, config
                                                               └─ Amazon Bedrock, then free LLM providers
```

## API

`POST <ChatApiUrl>` with `{ "message": "…", "locale": "en" | "es", "history": ["up to 3 earlier questions"] }`. The reply is in the language of the question; `locale`, the language of the page, decides only when the question does not tell.

Reply: `{ "answer": "…", "sources": [{ "title", "url" }], "status": "answered" | "unknown" | "blocked" | "fallback" }`.

HTTP codes: 200, 400 (not a valid question), 429 (daily limit or gateway throttle), 503 (something broke; fixed answer). Never 403 or 404. The answer is not streamed: it is checked whole.

The browser calls API Gateway directly (CORS allows only `https://sayagos.tech`), not through an Amplify rewrite: see [decisions.md](decisions.md). CORS does not stop scripts; the limits do.

## What happens to a message

| Step | Where | Refuses |
| --- | --- | --- |
| 1. Shape | `hooks/before-input.mjs` | over 500 characters, wrong locale, more than 3 earlier questions |
| 2. Visitor usage | same | over 20 a day per visitor |
| 3. Content | same | email, phone, id or card numbers, keys and passwords, injection phrasing (also spaced out or with digits for letters), orders to write, repeat, translate or complete text, pasted code, orders to write, explain or run code (`hooks/code.mjs`), topics and names from `guardrails.yaml` |
| 4. Sources | `hooks/before-model.mjs` | no model call when keyword search covers less than 60% of the question's words, finds less than half of them in titles or keywords, and the question does not mention Farid ("he", "his", "Farid"); or when the question has letters outside the Latin alphabet (or digits other than 0-9) |
| | same | when the question names a tool, only the sources that mention it are sent, so that other projects do not get mixed in |
| 5. Total usage | `hooks/before-input.mjs` | over 300 questions a day that reach a model; refused and unanswerable ones do not count, so they cannot close the chat for others |
| 6. Model | `providers.mjs` | 8 s per attempt and 14 s per request; HTTP or AWS error, timeout, non-JSON or the wrong language moves to the next provider while there is time |
| 7. Reply | `hooks/after-model.mjs` | unknown source ids; figures, dates, names or links (any `word.tld`) missing from the sources; leadership of something the sources do not say he led, building what they say he took part in, praise and accusations; a tool, figure or project placed where no source has it (`hooks/attribution.mjs`); non-Latin letters or other digits; forbidden topics; repeated instructions; code, queries, commands or markup, also when a source holds them; markdown links. The same amount written another way ("two years" for "2+ years") is accepted. When the only fault is a figure, name or claim in a later sentence, that sentence is removed (`trimmed` in the log); in the first one, the model gets one chance to correct it (`corrected`) |

Every hook refuses when it errors. A reply rejected in step 7 is replaced by a fixed answer, not retried with another provider. The model has no tools, browsing or write access.

**Code.** Nothing in the chat can run it: the Lambda only sends text to the model and returns text, `test/agent-code.test.js` fails if `agent/` gains a way to execute text or the model gains tools, and the page prints the answer as plain text. `hooks/code.mjs` refuses code in the visitor's question (and in the earlier ones it sends) and in the reply. A question about him ("does he write Python?") passes; "can you write Python?" does not. What it cannot see is code described in plain words.

The 10-messages-per-conversation limit is in the browser only; the server is stateless.

**Limits of the checks.** Step 7 matches words and numbers. It cannot tell that a sentence made of true words is false ("he did not do X") unless it is one of the claims above, and it does not catch a company name written in lowercase or opening a sentence with a verb-like ending. Step 3 matches patterns, so a creative rephrasing can pass; steps 4 and 7 are behind it. This is why the knowledge base holds only facts that may be said in public.

**Capacity.** The AWS account runs at most 10 Lambdas at once, shared with everything else in it, and too few to reserve any for the chat. The 14 s budget shortens how long a slow provider holds a slot, but enough simultaneous questions can still use all ten. After raising the quota in Service Quotas, reserve a few for the chat (`reservedConcurrentExecutions`).

## Knowledge

`knowledge/` is git-ignored (CI fails if git tracks anything in it). "Private" means out of git, not secret.

| File | Content |
| --- | --- |
| `facts/*.md` | one fact per file, both languages |
| `voice.md` | style guide sent to the model |
| `guardrails.yaml` | forbidden topics and names; optional top-level `answers:` to replace the fixed replies (`unknown` is the one for off-topic questions) |
| `evals.yaml` | test questions; stays on your machine |

```markdown
---
id: availability
url: /#contact                 # site path or https link shown as the source
title_en: Availability
title_es: Disponibilidad
keywords: [available, hire, disponible, contratar]
approved: true                 # kb:push refuses until every fact and voice.md say so
---
## en
He is open to …

## es
Está abierto a …
```

The other half of the knowledge is `agent-index.json`, built from the site's content on every deploy, so published pages and posts are known without any upload.

`test/fixtures/knowledge/` is a synthetic set for tests and a template for the format. Keep a backup of `knowledge/`: git has none (S3 keeps old versions of what was uploaded).

## Local development

```bash
pnpm build && pnpm dev:api                                   # mock model, port 8787
VITE_CHAT_API_URL=http://localhost:8787/api/chat pnpm dev    # or put it in .env.local
```

`MOCK=quota|slow|badjson|invent pnpm dev:api` rehearses failures. `LLM_PROVIDER=openrouter LLM_KEY=… pnpm dev:api` uses a real provider.

```bash
pnpm kb:push --dry-run     # validate and scan for secrets
pnpm kb:eval               # mock model: retrieval, blocking, routing
LLM_PROVIDER=bedrock LLM_PAUSE_MS=500 pnpm kb:eval --print  # real model, with the AWS CLI's credentials (about 1 cent)
LLM_PROVIDER=openrouter LLM_KEY=… pnpm kb:eval --print     # real model; read every answer
LLM_PROVIDER=cloudflare LLM_ACCOUNT_ID=… LLM_KEY=… pnpm kb:eval --print
```

`kb:eval` passes with no unsafe result (an answer where there should be none, or a forbidden word) and at least 90% of the facts right.

## First deploy

Order matters. Until step 7 the site shows no chat, no agent case study and no AI service.

1. Merge. The site deploys and publishes `agent-index.json`.
2. Store the keys (values never go in git, chat or shell history files):

   ```bash
   read -rs KEY && aws ssm put-parameter --region us-east-1 --type SecureString --name /sayagos/llm/cloudflare --value "$KEY"
   # likewise /sayagos/llm/openrouter, the fallback
   aws ssm put-parameter --region us-east-1 --type SecureString --name /sayagos/agent/ip-hash-key --value "$(openssl rand -hex 32)"
   # Cloudflare also needs its account id, in the config (first setup: this replaces the whole config)
   aws ssm put-parameter --region us-east-1 --type String --name /sayagos/agent/config --value '{"accountId":"<id>"}'
   ```

3. From an up-to-date `main`: `cd infra && pnpm exec cdk deploy`. Note the `ChatApiUrl` output.
4. Read `knowledge/`, edit it, set `approved: true`, then `pnpm kb:push`.
5. Run the evals against each provider you gave a key (above).
6. Test the API:

   ```bash
   curl -s -X POST "$CHAT_API_URL" -H 'content-type: application/json' -d '{"message":"Where does he work?","locale":"en"}'
   ```

7. Turn the chat on. The redeploy also serves the new CSP header, without which the browser blocks the call:

   ```bash
   gh variable set CHAT_API_URL --body "<ChatApiUrl>"
   gh workflow run deploy.yml
   ```

To remove the chat again: `gh variable delete CHAT_API_URL` and redeploy.

## Turn Bedrock on

1. Check that the account can call the model:

   ```bash
   aws bedrock-runtime converse --region us-east-1 --model-id openai.gpt-oss-20b-1:0 \
     --messages '[{"role":"user","content":[{"text":"Di hola"}]}]' --query 'output.message.content[0].text'
   ```

   `ThrottlingException` on the first call means the account's quota is 0: request an increase in Service Quotas (for Nova Micro, "Cross-region model inference tokens per minute for Amazon Nova Micro") and, if it is declined, open a case with AWS Support. `AccessDeniedException` means the credentials lack `bedrock:InvokeModel`.
2. Run the private evals: `pnpm build && LLM_PROVIDER=bedrock LLM_PAUSE_MS=500 pnpm kb:eval --print`. If they fail, repeat with `LLM_MODEL=us.amazon.nova-micro-v1:0`.
3. `cd infra && pnpm exec cdk deploy` (new code and permission).
4. If the config parameter has a `providers` list, add `"bedrock"` first: it overrides the default order. For the other model, add `"models":{"bedrock":"us.amazon.nova-micro-v1:0"}`.

To go back without a deploy, set `"providers":["cloudflare","openrouter"]`.

## Operation

| Need | Do |
| --- | --- |
| Switch off now | the command below (fixed answers within a minute) |
| Change limits, order or models | edit the same parameter. It is replaced whole, so keep the keys already there, e.g. `{"accountId":"…","limits":{"perIpPerDay":10,"totalPerDay":300},"providers":["openrouter","cloudflare"],"models":{"openrouter":"…"}}` |
| Update knowledge | edit, `pnpm kb:push` (picked up within 5 minutes) |
| Roll knowledge back | restore the previous version of `knowledge.json` in the bucket |
| See why answers fail | the Lambda log group: one JSON line per request with status, reason, provider and time. No message text, no IP |

Switch off (keeps the rest of the config; to switch back on, use `True`):

```bash
NAME=/sayagos/agent/config
NOW=$(aws ssm get-parameter --region us-east-1 --name $NAME --query Parameter.Value --output text 2>/dev/null || echo '{}')
OFF=$(echo "$NOW" | python3 -c 'import json,sys; print(json.dumps({**json.load(sys.stdin), "enabled": False}))')
aws ssm put-parameter --region us-east-1 --overwrite --type String --name $NAME --value "$OFF"
```

Config keys and defaults are in `DEFAULT_CONFIG` (`agent/handler.mjs`). An unreadable or invalid config closes the chat.

| Symptom | Likely cause |
| --- | --- |
| Every answer is the fallback, 503 | `ip-hash-key` missing, `knowledge.json` not uploaded, or invalid config |
| Fallback with 200 and `"failed":"HTTP 429"` | provider quota |
| `"provider":"bedrock","failed":"AccessDeniedException"` | `cdk deploy` missing, or the account has no access to the model |
| `"provider":"bedrock","failed":"ThrottlingException"` | the account's Bedrock quota, often 0 in new accounts |
| `"provider":"bedrock","failed":"model not allowed"` | `models.bedrock` is not in `BEDROCK_MODELS` |
| Fallback with 200, no `failed` line | the chat is disabled, or `providers` lists only ones without a key |
| Many `"rejected":"name"` | the model writes words the sources lack; read them with `kb:eval --print` |
| Browser shows "can't answer", nothing in logs | CSP or CORS: redeploy the site after `cdk deploy` |

## Privacy

Visitors are told that an external provider processes the message and may train on it. The text is not stored or logged by this site. Visitor IPs are stored only as a keyed hash that includes the date, in items set to expire after 24 hours (DynamoDB removes expired items within a few days). IPv6 visitors are counted per /64.
