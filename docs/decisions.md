# Decisions

What was decided for turning `sayagos.tech` into an AI/Data Engineering services site, and why. Delivered in four PRs, in order: AWS foundation, SEO and services, portfolio agent, weekly blog. Farid merges each one.

## Scope

| Decision | Why |
| --- | --- |
| Services site with portfolio, an agent that answers about Farid, and a weekly blog he approves | The goal of the project |
| No prices, payments or booking | Out of scope |
| Keep the current typography, colors and rhythm | No redesign wanted |
| No per-topic landing pages | Out of scope |
| No vector database or stored conversations | The knowledge base is small, and message text should not be kept |
| ~~No paid LLM~~ Amazon Bedrock since 2026-12-30, see below | Free quotas left the chat without a model for a day |
| Nothing is published without Farid's merge | He stays in control of what goes public |

## Foundation (PR 1)

| Decision | Why |
| --- | --- |
| A post is public only with `published: true` | A forgotten field must not publish a note |
| Obsidian copy script removed | It published every `.md`; the weekly blog flow (PR 4) replaces it |
| Deploy depends on CI; deploys queue | A broken build must not ship, and a half-finished sync is worse than a slow one |
| Infrastructure deployed by hand, files published through OIDC | It rarely changes, and GitHub holds no AWS keys |
| Termination protection and a 5 USD budget alert | Guard against accidental deletion and surprise cost |
| HSTS starts at one day without subdomains | Keeps the cutover reversible; raised once verified |
| Certificate validated through Hostinger DNS before moving nameservers | Switching first would point the domain at a zone with no site |

## Hosting moved to Amplify (after PR 1)

Farid chose AWS Amplify Hosting instead of S3 + CloudFront. The rest of the foundation is unchanged.

| Decision | Why |
| --- | --- |
| Deploy without a Git connection; GitHub Actions uploads the build | CI stays the gate, and no GitHub app or AWS key is needed |
| Keep CDK, Route 53 and the OIDC role | Infrastructure stays as code |
| Own ACM certificate instead of the Amplify-managed one | It validates through Hostinger before the cutover, so the domain serves at once |
| Stay on the AWS Free plan for now | Farid upgrades before it expires; an expired Free plan closes the account |

## Services and SEO (PR 2)

| Decision | Why |
| --- | --- |
| Keep Vite and React Router, prerender HTML per route and language | Crawlers and AI agents read pages without running JavaScript |
| Files are `about.html`, not `about/index.html` | Amplify serves `/about` from it with no per-page rule, so new posts need no infrastructure change |
| Trailing slash is an instant meta refresh, not a 301 rule | A 301 rule loops with Amplify's own slash redirect on unknown paths |
| Visible role becomes "AI & Data Engineer"; past job titles stay | Positioning without rewriting history |
| Service stacks only name technologies from the CV | Nothing claimed that cannot be backed |
| Case studies use only published facts; missing detail is left out | Nothing invented |
| Services are always visible; the feature flag is gone | The offer is now part of the site |
| EmailJS stays for the contact form | It works today |

## Content review (after PR 2)

| Decision | Why |
| --- | --- |
| AI agents, LLM automation and data APIs removed from services | No case study backs them yet; AI engineering can return once the portfolio agent is one |
| PostgreSQL, Flask, Django, REST APIs, Anthropic and MCP added to the stack | Farid uses them |
| Next phase also redesigns the user experience | Farid's request; this replaces the "no redesign" scope limit |

## Portfolio agent (PR 3)

| Decision | Why |
| --- | --- |
| The browser calls API Gateway directly; no Amplify rewrite, no secret header | Tested on a throwaway Amplify app: the rewrite keeps POST and every status code (403 and 404 included), but the visitor's IP is then third from the right in `X-Forwarded-For`, which anyone calling the API directly can forge. Called directly, `sourceIp` cannot be forged |
| Protection is gateway throttling (5 req/s, burst 10) plus limits in the Lambda, and CORS for one origin | A rewrite cannot add a secret header. CSP `connect-src` names the API |
| The public index is a file of the site (`agent-index.json`) that the Lambda fetches, not a second upload | Same content as the pages, no extra deploy permission |
| Lambda is plain ES modules with no dependencies | Nothing to bundle; the runtime ships the AWS SDK |
| Keyword search in memory | A few dozen short chunks |
| A rejected reply gets a fixed answer; only HTTP errors, timeouts and bad JSON try the next provider | Retrying until something passes the checks would defeat them |
| The daily total counts only questions that reach a model | Refused messages from a few addresses could close the chat for everyone |
| 14 s per request, 8 s per attempt | The account has 10 concurrent Lambdas and none can be reserved until the quota is raised |
| Text in other alphabets never reaches a model and is never shown | The checks read Latin letters only; the chat speaks English and Spanish |
| The budget alert excludes credits | With credits included the cost reads 0 until they are gone, and an empty Free plan closes the account |
| Providers: Kilo, Groq, Cloudflare. Not OpenCode Zen (free models only work inside OpenCode) nor NVIDIA (trial only) | Published terms, see [llm-providers.md](llm-providers.md) |
| Later changed to Cloudflare, then OpenRouter; Groq and Kilo removed | Farid could not sign in to Groq and Kilo asked him to pay. Both new choices need no card. Cloudflare does not train on messages; free OpenRouter models may, so the visitor notice stays |
| Chat, agent case study and AI service exist only when the build has the API URL | Merging before the backend is deployed changes nothing false or broken on the site |
| Knowledge needs `approved: true` before upload | Farid approves what the agent may say |
| Home reordered around the chat; "How I work" stays on `/about`; experience is collapsible; certifications and education share a section | Redesign asked for by Farid: ask first, then proof, then offer |
| Display type pins a sturdier optical size | Hairlines vanished: the headline and "+" were unreadable |

## Amazon Bedrock (2026-12-30)

| Decision | Why |
| --- | --- |
| Bedrock first, Cloudflare and OpenRouter as backup | Farid accepts paying cents for a chat that answers |
| gpt-oss-20b; Nova Micro allowed as the alternative | 49 to 51 of 52 facts right against 48, for 0.17 USD more per 1,000 questions |
| 300 questions a day in total, down from 500 | Keeps the worst case under 10 USD a month |
| Called with the Lambda's role, for two models only | No key to store or leak, and no expensive model can be used by mistake |
| No Bedrock Guardrails | It would cost several times the model; the local checks are free |
| Orders to write, repeat, translate or complete text are refused before the model | They would put a stranger's words in the agent's mouth |
| Temperature 0.3 and a warm tone, the same checks | Farid wants personality, but not facts mixed between projects |
| Tools, figures and projects must appear together in a source | The model put the university's 100 GB project in Snowflake |
| Leadership, praise and accusations need support in the sources | The name and figure checks let "he led the migration" and "he was fired" through |

## Visual refresh

Farid asked for a fresher look with the same style and palette, alluding to pipelines, data engineering and AI. Design: [specs/2026-12-30-rediseno-visual-design.md](superpowers/specs/2026-12-30-rediseno-visual-design.md).

| Decision | Why |
| --- | --- |
| A layered plate on the home page, pipeline diagrams everywhere else | One strong image, and diagrams that grow out of the content; chosen over plates per project or a canvas animation |
| The plate reads the chat's turns and changes nothing in the chat | The drawing reacts without competing with or delaying an answer |
| Only an `answered` turn lights the model | A refusal or a failure must not look like a result |
| Icons are declared per project id, once for both languages; a test requires one per step | A project added without icons fails instead of rendering blank |
| Azure Data Factory comes before Python in CRM ingestion | It orchestrates the code |
| The answer is faded in word by word in the browser; the API still returns it whole | The checks read the whole reply, and screen readers get it at once |
| Profile and links moved from the hero to the metrics band | They leave the first view to the question and the plate |
| The hero no longer fills the whole screen | The band below shows that the page goes on |

### Second half in 3D, and a UX audit

Replaces the choice to leave experience, certifications, blog and contact plain. Design: [specs/2026-12-30-segunda-mitad-3d-design.md](superpowers/specs/2026-12-30-segunda-mitad-3d-design.md).

| Decision | Why |
| --- | --- |
| SVG with our own orthographic projection, not Three.js or CSS 3D | Same line as the plate, no dependency, a few KB; only simple shapes are needed |
| Each piece is prerendered finished and animated by writing into the SVG | Complete without JavaScript; React never redraws a frame |
| Role dates are declared once in `src/content/timeline.js`; "present" is the month of the build | Both languages share them, and server and browser draw the same thing |
| The package leaves only after EmailJS accepts the message | A failed send must not look like a delivery |
| The stack tower replaces the line of icons | One drawing per section |
| Stack and certifications are in the drop-down menu only (with the chat on) | The bar has no room for them in one line |
| On small screens a project's problem and result show only on its case page | Projects took almost a third of the page |

### Stage colors and the flow background

Replaces the limits "existing tokens only" and "no canvas". Design: [specs/2026-12-30-color-fondo-design.md](superpowers/specs/2026-12-30-color-fondo-design.md).

| Decision | Why |
| --- | --- |
| Three colors (coral, teal, gold), one per data stage | A richer page where color still says something |
| One canvas at 1/7 resolution, no WebGL or library | Soft by nature and cheap |
| The canvas is softened with a box blur of its own, not `filter: blur()` | The CSS filter doubled frame time under software rendering with 4x CPU throttling |
| Behind the text column the flow drops to 36% (dark) or 18% (light), not the mockup's 50% | At 50% muted and accent text fell under 4.5:1 over the brightest pipes |
| Panels are translucent without `backdrop-filter`, and the header lost its own | Filtering something animated on every frame is costly |

## Agent rules kept from the plan

| Decision | Why |
| --- | --- |
| Agent knowledge lives outside git, and holds only facts that may be said in public | Guardrails lower risk but cannot guarantee zero leaks |
| Only providers whose terms allow a public chat, with a visible data notice | OpenRouter, the last backup, may train on messages: accepted only if visitors are told |
| The chat neither takes in, writes nor runs code; the word "code" itself is allowed | A recruiter may ask whether he codes. Refusing by pattern on both sides is stricter than a blocked word |

## Weekly blog (PR 4)

The flow lives in a private repo (an Obsidian vault). This repo only receives finished posts as pull requests.

| Decision | Why |
| --- | --- |
| Weekly blog workflow runs in the private vault repo | The public site repo never gets access to the vault |
| Two merges: the draft in the vault, then the post here | This repo is public, so an unapproved draft must not appear in its pull requests |
| Drafts come only from one folder, `blog/ideas/` | Nothing else in the vault can end up published |
| The same free providers as the chat write the drafts | No paid LLM |
| The review lists figures and links missing from the idea | The model can invent; Farid decides what stays |
| No pending idea, no post | Nothing is written just to fill a week |
