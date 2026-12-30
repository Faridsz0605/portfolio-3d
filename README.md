[![Farid Sayago, AI & Data Engineer. Why browse it when you can ask it?](docs/brand.svg)](https://sayagos.tech)

# Farid Sayago — AI & Data Engineer

[![Deploy](https://img.shields.io/github/actions/workflow/status/Faridsz0605/portfolio-3d/deploy.yml?branch=main&label=deploy&style=flat-square&labelColor=1a1818)](https://github.com/Faridsz0605/portfolio-3d/actions/workflows/deploy.yml)
[![Website](https://img.shields.io/website?url=https%3A%2F%2Fsayagos.tech&label=sayagos.tech&style=flat-square&labelColor=1a1818)](https://sayagos.tech)
[![React 19](https://img.shields.io/badge/React-19-d8b98c?logo=react&style=flat-square&labelColor=1a1818)](https://react.dev)
[![Vite 6](https://img.shields.io/badge/Vite-6-d8b98c?logo=vite&style=flat-square&labelColor=1a1818)](https://vite.dev)
[![Node 22+](https://img.shields.io/badge/Node-22%2B-d8b98c?logo=nodedotjs&style=flat-square&labelColor=1a1818)](https://nodejs.org)
[![AWS CDK](https://img.shields.io/badge/AWS-CDK-d8b98c?style=flat-square&labelColor=1a1818)](infra/README.md)
[![LLM: Amazon Bedrock](https://img.shields.io/badge/LLM-Amazon%20Bedrock-d8b98c?style=flat-square&labelColor=1a1818)](docs/llm-providers.md)

Bilingual (EN/ES) services site and portfolio at **[sayagos.tech](https://sayagos.tech)**: AI and data engineering services, case studies, an about page, a markdown blog, a CV download, a contact form and a chat that answers from the portfolio and cites its sources. Every URL is prerendered to HTML. Dark by default with a light toggle.

## How it works

The site presents Farid's work and lets visitors ask about it. A small AI agent answers in English or Spanish, using only facts Farid has published or approved, and links the pages each answer comes from.

![AWS architecture: how the site is published, how the agent's knowledge is loaded, and how a question is answered](docs/diagrams/architecture.svg)

1. **Publish the site.** A push to `main` runs lint, tests and builds in GitHub Actions. If they pass, the static site goes to AWS Amplify Hosting through a short-lived IAM role, so GitHub stores no AWS keys.
2. **Load what the agent knows.** Each deploy turns the site's own content into `agent-index.json`. Extra facts live in a private folder outside git, and Farid uploads them to S3 after approving them.
3. **Answer a question.** The browser calls API Gateway, which runs a Lambda. It checks the question and the daily limits, finds the matching facts, and sends them to Amazon Bedrock, or to Cloudflare Workers AI or OpenRouter if that fails. The reply is checked against those facts before the visitor sees it.

The diagram's source is [architecture.excalidraw](docs/diagrams/architecture.excalidraw); open it at [excalidraw.com](https://excalidraw.com) and export the SVG again after editing. Details: [docs/agent.md](docs/agent.md), [docs/architecture.md](docs/architecture.md).

## Status

| Part | State |
| --- | --- |
| Site, services, case studies, deploys | live |
| Chat agent | live since 2026-12-29, in English and Spanish |
| Weekly blog, approved by Farid | set up in a private repo; no post published through it yet |

## Stack

React 19 · Vite 6 · Tailwind CSS 4 · react-router 7 · EmailJS · Vitest · pnpm.
Hosting: AWS Amplify Hosting + Route 53. Chat: API Gateway, Lambda, DynamoDB, S3 and Amazon Bedrock, with free LLM providers as backup. All defined with AWS CDK (`infra/`); the site is published by GitHub Actions on every push to `main`.

## Setup

Requires Node ≥ 22 (CI uses the version in `.nvmrc`) and pnpm (`npm i -g pnpm`).

```bash
pnpm install
cp .env.example .env.local   # fill in EmailJS values
pnpm dev                     # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `pnpm dev` | dev server |
| `pnpm build` | client and server builds, then prerender every URL, sitemap, RSS and `llms*.txt` into `dist/` |
| `pnpm preview` | serve `dist/` |
| `pnpm lint` | ESLint |
| `pnpm test` | Vitest |
| `pnpm dev:api` | chat API on localhost with a mock model |
| `pnpm kb:eval` | run the private evals in `knowledge/` |
| `pnpm kb:push` | validate and upload `knowledge/` (needs approval flags) |

## Environment variables

| Variable | Purpose |
| --- | --- |
| `VITE_APP_EMAILJS_SERVICE_ID` / `_TEMPLATE_ID` / `_PUBLIC_KEY` | contact form (EmailJS) |
| `VITE_CHAT_API_URL` | chat endpoint; empty builds the site without the chat. In CI it comes from the GitHub variable `CHAT_API_URL` |

## Content and languages

- URLs: English at `/`, Spanish at `/es`. The language switch keeps the page; first visit from a Spanish browser redirects to `/es` once.
- All copy is in `src/content/site.en.js` and `site.es.js` (same shape, enforced by tests), including case studies (`work.projects`). Services: `services.{en,es}.js`, see [docs/services.md](docs/services.md).
- CV PDFs: `public/cv/farid-sayago-cv-{en,es}.pdf` (served `no-cache`).
- Theme: `public/theme-init.js` + `src/lib/theme.js`; see [docs/architecture.md](docs/architecture.md).
- Blog: add `src/content/blog/<slug>.md` with frontmatter `title`, `description`, `date`, `tags`, `published`, `lang: en|es`, and optional `translationOf: <other-language slug>` and `services: ["etl-elt"]` (links the post to services and their case studies). A post is public **only** with `published: true`. The repo is public, so never commit private drafts.

## Deploy to AWS

1. One-time, manual: deploy the stack and move the domain. Follow [infra/README.md](infra/README.md) in order.
2. Push to `main`: `deploy.yml` runs lint, tests, build and `cdk synth`, and only then uploads `dist/` to Amplify (`scripts/deploy-amplify.sh`).
3. Chat agent, first time: follow [docs/agent.md](docs/agent.md#first-deploy).

## Docs

- [docs/architecture.md](docs/architecture.md)
- [docs/agent.md](docs/agent.md)
- [docs/llm-providers.md](docs/llm-providers.md)
- [docs/decisions.md](docs/decisions.md)
- [docs/services.md](docs/services.md)
- [docs/design-reference.md](docs/design-reference.md)

## Credits

Forked from the original **3D Portfolio** by [Adrian Hajdin (JS Mastery)](https://github.com/adrianhajdin/3d-portfolio). The 3D room, the visual design and the content have since been replaced. The design language is inspired by [lauren-waller.com](https://lauren-waller.com/) (see [docs/design-reference.md](docs/design-reference.md)).
