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

## Planned (details land with each PR)

| Decision | Why |
| --- | --- |
| Keep Vite and React Router, prerender HTML per route and language | Crawlers and AI agents read pages without running JavaScript |
| Visible role becomes "AI & Data Engineer"; past job titles stay | Positioning without rewriting history |
| EmailJS stays for the contact form | It works today |
| Agent knowledge lives outside git, and holds only facts that may be said in public | Guardrails lower risk but cannot guarantee zero leaks |
| Free LLM providers whose terms allow a public chat, with a visible data notice | No paid LLM; training on messages is accepted only if visitors are told |
| Weekly blog workflow runs in the private vault repo | The public site repo never gets access to the vault |
