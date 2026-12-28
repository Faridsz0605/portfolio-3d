# Architecture

React 19 app (Vite 6, Tailwind 4), prerendered to static HTML and hydrated in the browser, on AWS Amplify Hosting. Dark by default, with a light toggle.

## Source layout

```
src/
  content/        site.{en,es}.js, services.{en,es}.js, blog/*.md   ← all copy lives here
  i18n/           paths.js (pure locale/route helpers), content.js, context + useLocale
  seo/            meta.js (routes, head tags, JSON-LD), feeds.js (sitemap, RSS, llms*.txt)
  lib/            posts, post bodies, services lookups, contactHref, theme, useReveal, useHydrated
  components/     NavBar, Footer, LanguageSwitch, ThemeToggle, Social, LocaleLayout, Markdown
  sections/       home sections (ServicesSection is also the /services page)
  pages/          Home, About, Services, CaseStudy, BlogIndex, BlogPost, NotFound
  main.jsx        browser entry (hydrate) · entry-server.jsx: build-time render
  routes.js       lazy pages, preloaded before render
scripts/          vite-posts.js, prerender.js, deploy-amplify.sh
public/           theme-init.js, robots.txt, cv/*.pdf, images
test/             Vitest
infra/            AWS CDK (TypeScript)
```

## Home sections

Hero → Services (`#services`) → Metrics → Work (`#work`) → Experience (`#experience`) → Stack (`#stack`) → Certifications → Education → Approach → Blog preview → Contact (`#contact`) → Footer.

Facts (roles, dates, certifications, metrics) come from the CV; service stacks may only name technologies in the CV stack (tested).

## Theme

- Colors are CSS variables in `src/index.css`: `:root` is dark, `:root[data-theme="light"]` is light. Tailwind names (`bg-paper`, `text-ink`, …) resolve through them.
- `public/theme-init.js` is a blocking `<script src>` in `<head>` (the CSP has no inline scripts). It reads `localStorage.theme` and sets `data-theme` before first paint. Anything other than `"light"` is dark; the system preference is ignored.
- `ThemeToggle` (in `NavBar`) calls `applyTheme` from `src/lib/theme.js`: sets `data-theme`, stores the choice, updates `<meta name="theme-color">`.

## Routing and i18n

- `react-router` v7. `/` is English, `/es/…` Spanish. Routes: `/`, `/about`, `/services`, `/blog`, `/blog/:slug`, `/work/:id` and the same under `/es`.
- `LocaleLayout` provides `{ locale, t, services }` through context; components use `useLocale()` (`t`, `path()`).
- `site.en.js` and `site.es.js` must have the same shape; `test/content.test.js` checks it. Add copy to both.
- First visit to `/` with a Spanish browser and no stored choice redirects to `/es`. Clicking the language switch stores `localStorage.locale`, after which no auto-redirect happens.
- The switch keeps the equivalent page. On a blog post it follows `translationOf` to the translated post, or goes to the other blog index.

## Prerender and SEO

- `pnpm build`: client build → server build of `entry-server.jsx` → `scripts/prerender.js`.
- Each URL becomes `<path>.html`; `<path>/index.html` is an instant-refresh redirect for the trailing slash. `404.html` and `es/404.html` are prerendered too.
- `src/seo/meta.js` is the only source of title, description, canonical, `hreflang` (only real translations), Open Graph and JSON-LD (`Person`, `Service`, `BlogPosting`, `BreadcrumbList`). The same function updates the head on client navigation.
- The build fails if a page lacks exactly one `<h1>`, repeats a title, has a broken or one-way `hreflang`, or contains an inline script (the CSP would block it).
- `main.jsx` hydrates only when the HTML was rendered for the current URL; otherwise it renders from scratch (404 page served on another path).
- Anything that differs between server and browser (theme, query string) is read through `useSyncExternalStore`.

## Blog

Markdown in `src/content/blog/`. Frontmatter: `title`, `description`, `date`, `tags`, `published`, `lang` (`en`|`es`, default `en`), `translationOf`, `services`. Publishing is opt-in: only `published: true` is bundled, routed and listed. `scripts/vite-posts.js` exposes the list without bodies (`virtual:posts`); each body and the Markdown renderer load only on post pages. A leading `# Title` is dropped because the page renders the title.

## Performance

Fonts are self-hosted (`@fontsource-variable`) and preloaded; secondary pages, post bodies and EmailJS load on demand.

## CI/CD

- `ci.yml` (PRs, and called by `deploy.yml`): install (frozen lockfile), lint, test, build, `cdk synth`. Node version comes from `.nvmrc`.
- `deploy.yml` (push to `main`, manual): runs `ci.yml` first, then build → OIDC role → `scripts/deploy-amplify.sh` (zip `dist/`, Amplify deployment without Git, wait for the result). Amplify clears its own cache on each deployment. `concurrency: deploy-prod` queues deploys and never cancels a running one.
- Infrastructure is not deployed from CI. See `infra/README.md`.

## Infrastructure

Route 53 → Amplify Hosting app, branch `main`, custom domain with our own ACM certificate. Amplify serves `/about` from `about.html`; its rules handle the `www` redirect and the two 404 pages; security and cache headers are set on the app. GitHub Actions assumes a role through OIDC that can only create deployments on that branch. The stack has termination protection and a 5 USD monthly budget alert.
