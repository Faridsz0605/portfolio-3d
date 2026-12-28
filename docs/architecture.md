# Architecture

Single-page React 19 app (Vite 6, Tailwind 4), static output on S3 + CloudFront. Dark by default, with a light toggle.

## Source layout

```
src/
  content/        site.{en,es}.js, services.{en,es}.js, blog/*.md   ← all copy lives here
  i18n/           paths.js (pure locale/route helpers), content.js, context + useLocale
  config/         features.js (feature flags)
  lib/            blog (frontmatter + posts), contactHref, theme helper, useReveal hook
  components/     NavBar, Footer, LanguageSwitch, ThemeToggle, Social, LocaleLayout, Seo
  sections/       Hero, Metrics, Work, Experience, Stack, Certifications, Education, Approach, ServicesSection, BlogPreview, Contact
  pages/          Home, BlogIndex, BlogPost, Services, NotFound
public/          theme-init.js, cv/*.pdf, images, llms.txt
test/             Vitest: path helpers, content parity + CV facts, theme helper, blog parsing
infra/            AWS CDK (TypeScript)
```

## Home sections

Hero → Metrics → Work (`#work`) → Experience (`#experience`) → Stack (`#stack`) → Certifications (`#certifications`) → Education (`#education`, not in the nav) → Approach → Services (`#services`, flag) → Blog preview → Contact (`#contact`) → Footer.

Facts (roles, dates, certifications, metrics) come from the CV; the content tests guard the structure, not the wording.

## Theme

- Colors are CSS variables in `src/index.css`: `:root` is dark, `:root[data-theme="light"]` is light. Tailwind names (`bg-paper`, `text-ink`, …) resolve through them.
- `public/theme-init.js` is a blocking `<script src>` in `<head>` (the CSP has no inline scripts). It reads `localStorage.theme` and sets `data-theme` before first paint. Anything other than `"light"` is dark; the system preference is ignored.
- `ThemeToggle` (in `NavBar`) calls `applyTheme` from `src/lib/theme.js`: sets `data-theme`, stores the choice, updates `<meta name="theme-color">`.

## Routing and i18n

- `react-router` v7 (library mode). `/` is English, `/es/…` Spanish. Routes: `/`, `/blog`, `/blog/:slug`, `/services` (flag) and the same under `/es`. Unknown paths render `NotFound`.
- `LocaleLayout` provides `{ locale, t, services }` through context; components use `useLocale()` (`t`, `path()`).
- `site.en.js` and `site.es.js` must have the same shape; `test/content.test.js` checks it. Add copy to both.
- First visit to `/` with a Spanish browser and no stored choice redirects to `/es`. Clicking the language switch stores `localStorage.locale`, after which no auto-redirect happens.
- The switch keeps the equivalent page. On a blog post it follows `translationOf` to the translated post, or goes to the other blog index.
- SEO per route: `Seo` renders `<title>`, description, canonical, `hreflang` (en/es/x-default) and OG/Twitter tags (React 19 hoists them to `<head>`). The static tags in `index.html` (marked `data-static-seo`) exist for non-JS crawlers and are removed on mount.

## Blog

Markdown in `src/content/blog/`. Frontmatter: `title`, `description`, `date`, `tags`, `published`, `lang` (`en`|`es`, default `en`), `translationOf` (slug of the other language's post). Posts are filtered by locale. Publishing is opt-in: only `published: true` is listed, routed and added to the sitemap.

## Build

`pnpm build` = `scripts/generate-sitemap.js` (writes `public/sitemap.xml` from the posts and the flag) + `vite build`.

## CI/CD

- `ci.yml` (PRs, and called by `deploy.yml`): install (frozen lockfile), lint, test, build, `cdk synth`. Node version comes from `.nvmrc`.
- `deploy.yml` (push to `main`, manual): runs `ci.yml` first, then build → OIDC role → `s3 sync` (hashed assets `immutable`; HTML, sitemap, robots, llms `no-cache`; rest 1 day with `--delete`) → CloudFront invalidation `/*`. `concurrency: deploy-prod` queues deploys and never cancels a running one.
- Infrastructure is not deployed from CI. See `infra/README.md`.

## Infrastructure

Route 53 → CloudFront (OAC, security headers policy, viewer-request function for `www` redirect + SPA fallback) → private S3 bucket. GitHub Actions assumes a least-privilege role through OIDC, restricted to the `main` branch. The stack has termination protection and a 5 USD monthly budget alert.
