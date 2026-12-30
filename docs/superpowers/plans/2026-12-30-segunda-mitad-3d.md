# Segunda mitad en 3D Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fill the desktop page from Experience to Contact with five line-drawn 3D pieces that react to the visitor, and fix the UX audit findings.

**Architecture:** A pure projection module turns boxes and lines into SVG strings. Each piece is a pure `draw(params) -> string` module, prerendered in its finished state. One hook runs a shared animation loop for the pieces on screen and writes into the SVG.

**Tech Stack:** React 19, React Router 7, Tailwind 4, Vite prerender, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-30-segunda-mitad-3d-design.md`. Approved mockup (geometry, angles, easing and layout to match): `/mnt/project-files/rediseno/segunda-mitad/index.html`.

## Global Constraints

- No new dependencies, WebGL or canvas. Existing color tokens only. No emojis.
- `prefers-reduced-motion`: pieces are still and complete, state changes are immediate, no loop runs.
- Nothing is drawn for a piece that is off screen or while the tab is hidden.
- Prerendered HTML holds every piece in its finished state; server and first client render are identical (no `Date`, `window` or randomness during render).
- Everything a piece shows is also in text, and everything it does can be done from the list next to it with a keyboard. The SVG itself is never a tab stop.
- All existing copy stays. New copy is limited to the captions below. All text from content that enters an SVG string is escaped.
- Do not touch `agent/`, `infra/`, `package.json` or the lockfile.
- Section ids `experience`, `stack`, `certifications`, `education`, `contact` keep working as anchors; heading levels stay in order.
- No horizontal overflow at 360 px.

## Review Focus

- The email fails to send: the package must stay, with the error visible (Task 4).
- A role without an end date reaches the present and never renders with a negative or zero length (Task 2).
- A new certification, issuer or role appears in its piece with no code change (Tasks 2, 3).
- Vertical touch scroll starting on the cloud still scrolls the page (Task 3).
- Language or theme switch while a piece is on screen updates labels and colors (Task 1).

---

### Task 1: Projection, loop hook and Scene component

**Files:** Create `src/lib/scene3d.js`, `src/lib/useScene.js`, `src/components/Scene.jsx`, `test/scene3d.test.js`.

**Produces:**
- `scene3d.js`: `view(cx, cy, scale)` -> `{ set(yaw, pitch), p([x,y,z]) -> [sx, sy, depth] }`; `box(v, origin, size, { on, dim, top }) -> { z, s }`; `line(v, a, b, stroke, width) -> string`; `esc(text) -> string`; `ease(from, to, k) -> number`, which snaps to `to` within 0.001.
- `Scene({ draw, params, label, viewBox, className, interactive })`: `<svg role="img" aria-label>` whose initial markup is `draw(finalState(params))`; it owns the loop through `useScene`.
- `useScene`: one shared `requestAnimationFrame` loop; IntersectionObserver and `visibilitychange` start and stop it; it also stops once every visible piece has settled and wakes on scroll, pointer or changed params (the certification cloud never settles while visible).

- [ ] **Step 1: Failing tests:** projecting with yaw 0 and pitch 0 keeps x and flips y; a box seen from yaw -0.6, pitch 0.5 yields exactly 3 faces; `esc('<a & "b">')` has no raw `<`, `&` or quotes; `ease` converges in under 200 steps.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement. **Step 4:** Run, expect PASS. Commit.

### Task 2: Experience timeline and stack tower

**Files:** Create `src/lib/scenes/timeline.js`, `src/lib/scenes/tower.js`, `src/content/timeline.js`, `test/scenes.test.js`. Modify `vite.config.js`, `src/sections/Experience.jsx`, `src/sections/Stack.jsx`, `src/index.css`, both `site.*.js` (captions).

**Produces:** `timeline.js` content: `roleDates: Record<roleId, [start: "YYYY-MM", end: "YYYY-MM" | null]>`: arbex 2026-07 to null, kimberly-clark 2026-05 to 2026-07, intcomex 2025-07 to 2026-02, usta 2025-02 to 2026-07. "Present" is `__BUILD_MONTH__`, defined in `vite.config.js` at build time (set for tests too). `roleSpans(roles, now) -> [{ id, from, to }]` in months from January of the first year; minimum length 1.

- [ ] **Step 1: Failing tests:** every role id in both locales has dates; spans for `now = "2026-12"` are arbex 18 to 23, kimberly-clark 16 to 18, intcomex 6 to 13, usta 1 to 18; a role that starts in the current month has length 1; the tower draws one slab per layer with the first layer on top.
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Experience: piece left and sticky, roles right. Keep native `<details>`, now with a shared `name` so one is open at a time, and sync the piece from `onToggle`. Clicking a block opens its role. All existing points, logos and places stay. Caption ES "Cada bloque es un trabajo; su largo es el tiempo.", EN "Each block is a job; its length is the time."
- [ ] **Step 4:** Stack: list left, tower right and sticky; the active layer follows scroll, or the row under the pointer. Remove the `.spine` styles; `layerIcons` stays only if still used.
- [ ] **Step 5:** `pnpm test && pnpm lint`, expect PASS. Commit.

### Task 3: Certification cloud and blog sheets

**Files:** Create `src/lib/scenes/cloud.js`, `src/lib/scenes/sheets.js`. Modify `src/sections/Credentials.jsx`, `src/sections/BlogPreview.jsx`, `src/index.css`, both `site.*.js`, `test/scenes.test.js`.

- [ ] **Step 1: Failing tests:** the cloud draws one node per certification item and one labeled hub per issuer; adding a fifth issuer in a fixture yields five hubs at distinct positions.
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Credentials: cloud left, issuers right (every item still listed), education and languages in a three-column row below, `#education` kept. Hovering an issuer lights its cluster. Horizontal drag rotates; `touch-action: pan-y`. Caption ES "Cada punto es una certificación, agrupada por quien la emite. Arrástrala para girarla.", EN "Each dot is a certification, grouped by issuer. Drag to turn it."
- [ ] **Step 4:** Blog preview: posts left, sheets right. Still returns `null` with no posts, and still works with three.
- [ ] **Step 5:** `pnpm test && pnpm lint`, expect PASS. Commit.

### Task 4: Contact package

**Files:** Create `src/lib/scenes/packet.js`, `src/lib/contactParts.js`, `test/contact.test.js`. Modify `src/sections/Contact.jsx`, both `site.*.js`.

**Produces:** `contactParts({ name, email, message }) -> [boolean, boolean, boolean]`: trimmed name present; email matches `/.+@.+\..+/`; trimmed message present.

- [ ] **Step 1: Failing tests** for `contactParts`: empty, spaces only, partial email, all valid.
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Piece under the intro and links. Pieces lock as fields become valid. On EmailJS success the package leaves; on error it stays. Submission, validation, topic select and status messages stay as they are. Part labels reuse the form labels. Caption ES "Tu mensaje se arma con cada campo.", EN "Your message comes together with each field."
- [ ] **Step 4:** `pnpm test && pnpm lint`, expect PASS. Commit.

### Task 5: UX audit fixes

**Files:** Create `src/lib/useActiveSection.js`, `src/components/AskButton.jsx`. Modify `src/components/NavBar.jsx`, `src/pages/Home.jsx`, `src/sections/Work.jsx`, `src/index.css`.

- [ ] **Step 1:** Remaining sections drop the left kicker column. `.section` padding becomes `py-14 md:py-20`; anchors land with the title 24 to 100 px below the bar.
- [ ] **Step 2:** Work: below `md` the problem and result are hidden with CSS (they stay in the HTML and on the case page).
- [ ] **Step 3:** Nav: active section marked with `aria-current="true"` and a `--signal` underline on the home page, `aria-current="page"` on `/blog` and `/about`. Links at least 44 px tall. Stack and certifications join the drop-down menu; they join the bar only if it still fits on one line at 1280 px in both languages.
- [ ] **Step 4:** `AskButton`: only on the home page with the chat enabled; appears when the hero leaves the view, hides while contact is in view, scrolls to the chat and focuses `#ask` without opening a second conversation. Not focusable while hidden. It never covers the footer or form.
- [ ] **Step 5:** Every standalone link is at least 24 px tall.
- [ ] **Step 6:** `pnpm test && pnpm lint`, expect PASS. Commit.

### Task 6: Docs and verification

- [ ] **Step 1:** Update `docs/design-reference.md` and the "Visual refresh" table in `docs/decisions.md`.
- [ ] **Step 2:** `pnpm lint && pnpm test && pnpm build` with and without `VITE_CHAT_API_URL`, expect PASS.
- [ ] **Step 3:** Browser: `/`, `/es`; both themes; 360, 390, 768, 1024, 1280, 1440 px; motion and reduced motion; EmailJS and chat stubbed. No overflow, console or hydration errors. axe (at `/tmp/ax/node_modules/axe-core/axe.min.js`) reports zero violations. With 4x CPU throttling, scrolling the page produces no long task over 100 ms. Report page height in screens at 1440x900 and 390x844 (before: 11.1 and 18.6).
- [ ] **Step 4:** Commit.
