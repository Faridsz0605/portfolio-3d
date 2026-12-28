# Services (prepared, off by default)

A future offering of custom **applications** and **process automation**. The code, copy (EN/ES) and routes are ready; everything is hidden behind a feature flag until the business side is defined.

## Flag

`VITE_FEATURE_SERVICES` (default `false`), read in `src/config/features.js`.

| Flag off | Flag on |
| --- | --- |
| No nav link, no home section, no `/services` or `/es/services` route (404), not in `sitemap.xml`, no service topics in the contact form | Nav link, home teaser (`#services`), `/services` and `/es/services`, sitemap entries, topics `services-apps` / `services-automation` in the contact form |

Enable: set the GitHub **variable** `VITE_FEATURE_SERVICES=true` and push to `main` (or run the Deploy workflow). Locally: put it in `.env.local`.

## Model

Content lives in `src/content/services.en.js` and `services.es.js` (same shape; tests enforce it).

Each service has: `id`, `title`, `summary`, `deliverables[]`, `stack[]`, `engagement` (`project` | `retainer` | `audit`), `status` (`planned`), `topic` (preselects the contact form: `/?topic=services-apps#contact`).

### Line 1 — Applications
- **Internal apps and dashboards** (project)
- **Data APIs** (project)

### Line 2 — Process automation
- **ETL / ELT pipelines** (project)
- **Automated reporting** (retainer)
- **System integrations** (project)
- **AI agents** (audit)

## Engagement process (draft)

1. **Intro call** (free): goal, constraints, who uses the result.
2. **Scope**: written proposal with deliverables, timeline and acceptance criteria.
3. **Build**: weekly update, docs in Markdown next to the code.
4. **Handover**: runbook, walkthrough, support window.
5. **Retainer / follow-up** (optional).

## Roadmap to activate

- [ ] Decide pricing model per engagement type (fixed project, monthly retainer, audit day-rate).
- [ ] Write terms: scope changes, IP ownership, data handling and confidentiality, payment, support window.
- [ ] Prepare 1–2 case studies (can be adapted from current projects) and replace `status: "planned"` with real availability.
- [ ] Confirm the contact flow (EmailJS template includes the `topic` field).
- [ ] Review the copy in both languages, then flip the flag.
