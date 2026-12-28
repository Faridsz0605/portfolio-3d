# Decisions

What was decided for turning `sayagos.tech` into an AI/Data Engineering services site, and why. Delivered in four PRs, in order: AWS foundation, SEO and services, portfolio agent, weekly blog. Farid merges each one.

## Scope

| Decision | Why |
| --- | --- |
| Services site with portfolio, an agent that answers about Farid, and a weekly blog he approves | The goal of the project |
| No prices, payments or booking | Out of scope |
| Keep the current typography, colors and rhythm | No redesign wanted |
| No per-topic landing pages | Out of scope |
| No paid LLM, vector database or stored conversations | The knowledge base is small, and message text should not be kept |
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

Open for later PRs:

- PR 3: an Amplify rewrite can proxy `/api/*` to API Gateway but cannot add a secret header, so direct access to the API needs a different protection.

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

## Planned (details land with each PR)

| Decision | Why |
| --- | --- |
| Agent knowledge lives outside git, and holds only facts that may be said in public | Guardrails lower risk but cannot guarantee zero leaks |
| Free LLM providers whose terms allow a public chat, with a visible data notice | No paid LLM; training on messages is accepted only if visitors are told |
| Weekly blog workflow runs in the private vault repo | The public site repo never gets access to the vault |
