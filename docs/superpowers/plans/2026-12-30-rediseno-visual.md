# Rediseño visual Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the home page a layered plate that reacts to the chat, draw every project pipeline, and fade chat answers in word by word.

**Architecture:** Presentational React components fed by existing content. Icon names live in one locale-free map; plate geometry is a pure module; plate state is derived from the chat turns. All motion is CSS.

**Tech Stack:** React 19, React Router 7, Tailwind 4, Vite prerender, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-30-rediseno-visual-design.md`. Visual reference (approved mockup, same geometry and icon paths): `/mnt/project-files/rediseno/portada/index.html`.

## Global Constraints

- No new dependencies. No WebGL or canvas. No brand logos. No emojis.
- Colors only through existing tokens (`--paper`, `--ink`, `--muted`, `--line`, `--signal`). Strokes 1.3 to 1.6 px.
- No copy, metric, CV, font or color changes, except the pipeline order in Task 1.
- No inline scripts (CSP). Server and client markup must be identical: no `Math.random`, no `window` during render.
- `prefers-reduced-motion`: no assembly, no moving dots, no word fade; states change at once.
- No horizontal overflow at 360 px. Both languages, both themes.
- Do not touch `agent/`, `infra/`, `src/lib/useReveal.js`, `package.json` or the lockfile: other branches are changing them.
- The chat's requests, limits, focus handling and `role="log"` behavior stay as they are.

## Review Focus

- A refused or failed question must not light the model (Task 3).
- Returning to the home page with an old conversation must not replay the fade (Task 4).
- Switching language mid-conversation must show that language's plate state and must not animate old answers (Tasks 3, 4).
- A project added without icons must fail a test, not render blank (Task 1).
- Line breaks and long URLs or words in an answer must survive the word split (Task 4).

---

### Task 1: Icons and flow map

**Files:** Create `src/components/Icon.jsx`, `src/content/icons.js`, `test/icons.test.js`. Modify `src/content/site.en.js`, `src/content/site.es.js`.

**Produces:**
- `icons.js`: `ICON_NAMES: string[]`, `projectIcons: Record<projectId, string[]>`, `layerIcons: Record<layerId, string>`, `serviceIcons: Record<serviceId, string>`.
- `Icon({ name, className })`: decorative 56x56 SVG, `aria-hidden="true"`, paths from the mockup's `K` map.

| Key | Icons |
| --- | --- |
| `sqlserver-snowflake` | db, flow, wh |
| `crm-ingestion` | app, flow, api, wh, bi |
| `hr-olap` | db, flow, cube, bi |
| `foreign-trade` | file, flow, wh |
| `portfolio-agent` | say, gate, find, net, gate, file |
| layers ingest, process, backend, store, quality, cloud, bi, ai | api, flow, app, wh, gate, cloud, bi, net |
| services `ai-agents`, `etl-elt`, `integrations`, `auto-reports` | net, flow, api, bi |

- [ ] **Step 1: Failing tests** in `test/icons.test.js`: for both locales `projectIcons[p.id].length === p.pipeline.length` for every project; every layer id and `flatServices` id has an icon; every icon used is in `ICON_NAMES`; `crm-ingestion` pipeline has "Azure Data Factory" at index 1 and "Python" at index 2; `renderToStaticMarkup` of `Icon` is non-empty for every name and has `aria-hidden`.
- [ ] **Step 2:** `pnpm test test/icons.test.js`, expect FAIL (module missing).
- [ ] **Step 3:** Implement, and swap the two CRM steps in both content files.
- [ ] **Step 4:** Same command, expect PASS. Commit.

### Task 2: Pipeline diagrams, stack line, service icons

**Files:** Create `src/components/Pipeline.jsx`. Modify `src/sections/Work.jsx`, `src/pages/CaseStudy.jsx`, `src/sections/Stack.jsx`, `src/sections/ServicesSection.jsx`, `src/index.css`. Test `test/pipeline.test.js`.

**Produces:** `Pipeline({ id, steps, label })`: an `<ol aria-label={label}>`, one `<li>` per step with `Icon` and the step text; connectors are CSS. Horizontal from `md`, vertical below.

- [ ] **Step 1: Failing test:** rendering `crm-ingestion` gives 5 `<li>`, the texts in order, and no "→".
- [ ] **Step 2:** Run it, expect FAIL.
- [ ] **Step 3:** Implement and use it in Work (title and case link left; problem and result right; diagram across the full width below) and CaseStudy (the pipeline block uses the whole content width, not `max-w-3xl`).
- [ ] **Step 4:** Stack: vertical line through the eight icons, no numbers, tools as comma-separated text in a list that still reads as a list. The line must not extend past the first and last icon.
- [ ] **Step 5:** Services: icon above each service name, home and `/services`.
- [ ] **Step 6:** Work, Stack and ServicesSection drop the left kicker column (`split`). Keep section ids, heading levels and `data-reveal`.
- [ ] **Step 7:** `pnpm test && pnpm lint`, expect PASS. Commit.

### Task 3: Plate and hero

**Files:** Create `src/lib/plate.js`, `src/components/Plate.jsx`, `test/plate.test.js`. Modify `src/sections/Hero.jsx`, `src/sections/Metrics.jsx`, `src/sections/Ask.jsx` (spacing only), both `site.*.js` (add `hero.plate`), `src/index.css`.

**Produces:**
- `plateState(turns): "idle" | "busy" | "on"`: last turn pending is busy; last turn `status === "answered"` is on; anything else, or no turns, is idle.
- `plate.js` also exports the precomputed geometry (seeded generator from the mockup).
- `Plate({ state, copy })`: SVG with `role="img"`, `aria-label={copy.label}`, `data-state={state}`.
- `hero.plate`: `{ label, layers: [records, tables, warehouse, model] }`. ES: "Cuatro capas: registros, tablas, warehouse y modelo"; Registros, Tablas, Warehouse, Modelo. EN: "Four layers: records, tables, warehouse and model"; Records, Tables, Warehouse, Model.

- [ ] **Step 1: Failing tests:** `plateState` for `[]`, pending, answered, unknown, blocked, fallback, and answered followed by pending; `Plate` markup is identical across two renders, contains the four layer names and the state.
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Implement. The assembly is a CSS animation that runs once on load; the finished state is the default, so the plate is complete without JavaScript.
- [ ] **Step 4:** Hero: from `lg`, headline and chat left (about 60 %), plate right; below `lg`, plate after the chat. With the chat disabled the plate is idle and the headline stays the name. The question, the button and the suggestions stay in the first view at 1440x900 and 390x844.
- [ ] **Step 5:** Metrics becomes the band: `hero.profile[0]` and the three links (CV, work, contact) on the left, metrics on the right.
- [ ] **Step 6:** `pnpm test && pnpm lint`, expect PASS. Commit.

### Task 4: Answer fade-in

**Files:** Create `src/lib/words.js`, `test/words.test.js`. Modify `src/sections/Conversation.jsx`, `src/sections/Ask.jsx` (only `key={locale}` on `Conversation`), `src/index.css`.

**Produces:** `splitWords(text): string[]` where `join("") === text` and each item is a word with its trailing whitespace; `wordDelay(count): number` in ms, `Math.min(35, 2500 / count)`.

- [ ] **Step 1: Failing tests:** `splitWords` round-trips text with double spaces, newlines, leading spaces, a URL and an empty string; `wordDelay(10) === 35`; `wordDelay(200) * 200 <= 2500`; rendering `Conversation` with an already answered turn has no `word` spans.
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Implement. Turns already settled when `Conversation` mounts render as plain text; turns that settle later render each word as `<span class="word">` with its delay, 400 ms ease-out, opacity only. Sources fade in after the last word and are not focusable while invisible. Remove the whole-answer `.chat-answer` fade for these.
- [ ] **Step 4:** Run, expect PASS. Commit.

### Task 5: Docs and full verification

**Files:** Modify `docs/design-reference.md`, `docs/decisions.md`, `README.md` only where it describes the look.

- [ ] **Step 1:** Update the lines that say there is no decorative imagery, one reveal only, and a text-led hero. Add a "Visual refresh" table to decisions.
- [ ] **Step 2:** `pnpm lint && pnpm test && pnpm build` with and without `VITE_CHAT_API_URL`, expect PASS.
- [ ] **Step 3:** Browser check with Playwright against `vite preview`, chat API stubbed with `page.route` (never the real API): `/` and `/es`, `/es/work/crm-ingestion`, `/es/services`; both themes; 360, 390, 1024 and 1440 px; reduced motion. No horizontal overflow, no console or hydration errors, plate goes busy, then on for `answered` and idle for `unknown`.
- [ ] **Step 4:** Commit.
