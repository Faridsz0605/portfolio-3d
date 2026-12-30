# Color por etapas y fondo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Color every drawing by data stage and run a blurred, animated pipeline behind the whole site.

**Architecture:** Three stage tokens; a `tone-raw | tone-refined | tone-ready` class sets `--tone`, which icons, faces and panels read. The background is a pure geometry module plus a small canvas component mounted once in the layout.

**Tech Stack:** React 19, Tailwind 4, Vite prerender, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-30-color-fondo-design.md`. Mockup to match: `/mnt/project-files/rediseno/color/` (open with `data-p="petroleo"`).

## Global Constraints

- Exact token values are in the spec table. `--signal` stays as an alias of `--ready`.
- No new dependencies, WebGL or `backdrop-filter`. No emojis. No copy changes.
- Canvas at 1/7 resolution, at most 30 fps, stopped while the tab is hidden, `aria-hidden`, no pointer events, never causes layout or overflow.
- `prefers-reduced-motion`: no packet movement; redraw only on scroll, resize or theme change.
- Prerendered and first client markup are identical.
- Normal text at least 4.5:1 against the worst background pixel behind it.
- Do not touch `agent/`, `infra/`, `package.json`, the lockfile or `scripts/`.

## Review Focus

- Theme switch recolors the canvas at once (Task 2).
- A short page (`/blog`) and a page whose height changes (opening a role, chat growing) keep the flow continuous (Task 2).
- Hover, focus and error states stay readable on the new colors, primary button included (Task 3).
- Drawings with more or fewer items than today still get sensible stages (Task 1).

---

### Task 1: Tokens and stages

**Files:** Create `src/lib/stages.js`, `test/stages.test.js`. Modify `src/index.css`, `src/content/icons.js`, `src/components/Icon.jsx`, `Pipeline.jsx`, `Plate.jsx`, `src/lib/scene3d.js`, `src/lib/scenes/*.js`, `src/sections/ServicesSection.jsx`.

**Produces:** `stages.js`: `STAGES = ["raw", "refined", "ready"]`; `stepStage(icons, i)`: first step is raw; steps whose icon is `wh`, `cube` or `net`, and the last step, are ready; the rest refined. `layerStage(i, n)`: first is raw, last quarter (at least one) is ready, the rest refined. `toneClass(stage) -> "tone-raw"` and so on. `box` accepts `tone` and adds its class.

| Drawing | Stages |
| --- | --- |
| Plate: records, tables, warehouse, model | raw, refined, refined, ready (the model keeps its idle, busy and on states) |
| Tower | `layerStage` |
| Timeline, oldest to newest | raw, refined, refined, ready through `layerStage` |
| Cloud nodes | cycle through the three |
| Sheets, bottom to top | `layerStage` |
| Contact parts: name, email, message | raw, refined, ready |
| Services: ai-agents, etl-elt, integrations, auto-reports | ready, refined, raw, ready (`serviceStages` in `icons.js`) |

- [ ] **Step 1: Failing tests** for `stepStage` on `crm-ingestion` (raw, refined, refined, ready, ready), `layerStage` for n = 1, 4, 8, every service id having a stage, and `box` with `tone: "raw"` containing `tone-raw`.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement; active or selected shapes stand out by stronger fill and stroke, not by changing stage. **Step 4:** `pnpm test && pnpm lint`, expect PASS. Commit.

### Task 2: Flow background

**Files:** Create `src/lib/flow.js`, `src/components/FlowBackground.jsx`, `test/flow.test.js`. Modify `src/components/LocaleLayout.jsx`, `src/index.css`.

**Produces:** `flow.js` (pure): `laneX(i, p) -> number` for stream `i` 0..4 at depth `p` 0..1, `stageMix(p, colors) -> [r, g, b]`, `thin(p) -> number`, `packets: { i, offset, speed }[]`. Math from the mockup.

- [ ] **Step 1: Failing tests:** at `p = 0.05` the five streams are at five distinct x; at `p = 0.55` exactly three distinct x; at `p = 0.97` all within 0.001; `laneX` is continuous (steps of 0.001 move less than 0.02); `stageMix` returns the raw color at 0 and the ready color at 1; importing `flow.js` touches no DOM.
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Implement; mount once in `LocaleLayout`, behind everything. It reads colors from the computed tokens and re-reads them when `data-theme` changes. `body` becomes transparent over `html`'s paper color; the header stays opaque enough to read.
- [ ] **Step 4:** Run, expect PASS. Commit.

### Task 3: Panels, buttons and contrast

**Files:** Modify `src/index.css` and the sections that need the class.

- [ ] **Step 1:** `.panel`: translucent `--surface`, 1px `--line` border. Use on pipelines, service items (3px top edge in their stage), the metrics band and the contact form. Metric numbers: raw, refined, refined, ready. Fields slightly more opaque than their panel.
- [ ] **Step 2:** `.btn-primary` filled with `--ready` and `--paper` text; hover and focus still visible.
- [ ] **Step 3:** Measure, per theme at 1440 and 390 px, the worst background pixel inside the text column over the whole page (hide the content, sample at least 12 scroll positions and several moments) and check `--muted`, `--ink` and `--ready` as text at 4.5:1. Lower the flow opacity if any fails. axe reports zero violations.
- [ ] **Step 4:** `pnpm test && pnpm lint`, expect PASS. Commit.

### Task 4: Docs and verification

- [ ] **Step 1:** Update `docs/design-reference.md` (palette, stages, background, what replaced the restraint rule) and `docs/decisions.md`.
- [ ] **Step 2:** `pnpm lint && pnpm test && pnpm build` with and without `VITE_CHAT_API_URL`, expect PASS.
- [ ] **Step 3:** Browser: home, `/es/services`, `/es/work/crm-ingestion`, `/es/blog`, `/es/about`; both themes; 360, 390, 1024, 1440 px; motion and reduced motion; chat and EmailJS stubbed. No overflow, console or hydration errors. With 4x CPU throttling, scrolling the home page has no long task over 100 ms; report average frame time before and after this plan.
- [ ] **Step 4:** Commit.
