# Services

Two lines, shown on the home page and at `/services` (and `/es/…`). No prices.

| Line | Services (`id`) |
| --- | --- |
| AI Engineering | `ai-agents`, `llm-automation` |
| Data Engineering | `etl-elt`, `integrations`, `data-apis`, `auto-reports` |

## Model

`src/content/services.en.js` and `services.es.js` share `id`, `engagement` (`project` | `retainer` | `audit`), `topic` (preselects the contact form: `/?topic=services-data#contact`) and `cases` (ids from `work.projects`). Each service has `title`, `problem`, `deliverables[]` and `stack[]`.

Rules enforced by tests: `stack` entries must appear in the CV stack (`site.*.js` → `stack.layers`), and `cases` must exist. A blog post links to services with `services: ["etl-elt"]` in its frontmatter.

## Still to decide

- [ ] Terms: scope changes, IP ownership, data handling and confidentiality, payment, support window.
