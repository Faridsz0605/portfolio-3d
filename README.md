# Farid Sayago — Data Engineer portfolio

Bilingual (EN/ES) portfolio at **[sayagos.tech](https://sayagos.tech)**. Data engineering projects, experience, stack by pipeline layer, certifications, education, a markdown blog, a CV download and a contact form. Dark by default with a light toggle. Services (applications and process automation) are built but hidden behind a feature flag.

## Stack

React 19 · Vite 6 · Tailwind CSS 4 · react-router 7 · EmailJS · Vitest · pnpm.
Hosting: AWS Amplify Hosting + Route 53, defined with AWS CDK (`infra/`), published by GitHub Actions on every push to `main`.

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
| `pnpm build` | generate `sitemap.xml`, then production build in `dist/` |
| `pnpm preview` | serve `dist/` |
| `pnpm lint` | ESLint |
| `pnpm test` | Vitest |

## Environment variables

| Variable | Purpose |
| --- | --- |
| `VITE_APP_EMAILJS_SERVICE_ID` / `_TEMPLATE_ID` / `_PUBLIC_KEY` | contact form (EmailJS) |
| `VITE_FEATURE_SERVICES` | `true` shows Services; default `false` |

## Content and languages

- URLs: English at `/`, Spanish at `/es`. The language switch keeps the page; first visit from a Spanish browser redirects to `/es` once.
- All copy is in `src/content/site.en.js` and `site.es.js` (same shape, enforced by tests). Services copy: `services.{en,es}.js`.
- CV PDFs: `public/cv/farid-sayago-cv-{en,es}.pdf` (served `no-cache`).
- Theme: `public/theme-init.js` + `src/lib/theme.js`; see [docs/architecture.md](docs/architecture.md).
- Blog: add `src/content/blog/<slug>.md` with frontmatter `title`, `description`, `date`, `tags`, `published`, `lang: en|es`, and optional `translationOf: <other-language slug>`. A post is public **only** with `published: true`. The repo is public, so never commit private drafts.

## Feature flags

`VITE_FEATURE_SERVICES` controls the Services section and `/services` page. See [docs/services.md](docs/services.md).

## Deploy to AWS

1. One-time, manual: deploy the stack and move the domain. Follow [infra/README.md](infra/README.md) in order.
2. Push to `main`: `deploy.yml` runs lint, tests, build and `cdk synth`, and only then uploads `dist/` to Amplify (`scripts/deploy-amplify.sh`).

## Docs

- [docs/architecture.md](docs/architecture.md)
- [docs/decisions.md](docs/decisions.md)
- [docs/services.md](docs/services.md)
- [docs/design-reference.md](docs/design-reference.md)

## Credits

Forked from the original **3D Portfolio** by [Adrian Hajdin (JS Mastery)](https://github.com/adrianhajdin/3d-portfolio). The 3D room, the visual design and the content have since been replaced. The design language is inspired by [lauren-waller.com](https://lauren-waller.com/) (see [docs/design-reference.md](docs/design-reference.md)).
