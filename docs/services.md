# Services

Shown on the home page and at `/services` (and `/es/…`). No prices. A service is listed only when a case study backs it.

| Line | Services (`id`) |
| --- | --- |
| AI Engineering | `ai-agents` (only when the build has the chat) |
| Data Engineering | `etl-elt`, `integrations`, `auto-reports` |

## Model

`src/content/services.en.js` and `services.es.js` share `id`, `engagement` (`project` | `retainer`), `topic` (preselects the contact form: `/?topic=services-data#contact`) and `cases` (ids from `work.projects`). Each service has `title`, `problem`, `deliverables[]` and `stack[]`.

Rules enforced by tests: `stack` entries must appear in the CV stack (`site.*.js` → `stack.layers`), and `cases` must exist. A blog post links to services with `services: ["etl-elt"]` in its frontmatter.

## Still to decide

- [ ] Terms: scope changes, IP ownership, data handling and confidentiality, payment, support window.
