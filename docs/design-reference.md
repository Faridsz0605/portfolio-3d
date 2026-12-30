# Design reference

Inspiration: <https://lauren-waller.com/> (a Framer site, captured 2026-12 with `scripts/capture_screenshot.py`; screenshots in `screenshots/reference/`, gitignored). This is a record of what was taken as a *principle* and what was deliberately not copied.

## What the reference does

- Warm off-white page (`#ece7e1`), near-black ink (`#1a1818`, `#242424`). No accent color; links are underlined.
- Huge uppercase display type for the navigation/section names (a wide, high-contrast serif, "GrandSlang Roman", commercial), against tiny Montserrat body text with loose tracking (`letter-spacing` ~1px, 12–16px).
- A fixed left rail: social icons, a thin vertical rule, the copyright set vertically.
- Short left text column (name, bio with underlined links) next to the large right-hand column. Lots of empty space.
- Motion is quiet: underline and opacity changes on hover.

## Taken (as principles)

- Narrow label column on the left, content on the right (`.split`), now only on `/about` and the case studies. On the home page it repeated each title, and the drawings need the width.
- Display-serif headings in uppercase over small, tracked sans body text.
- Fixed left rail with icons and a vertical rule (`LocaleLayout`).
- Hairline rules between sections and rows instead of cards and shadows.
- Underlined inline links; hover fades or removes the underline.
- Restraint in type and layout; no stock or generated imagery. The monochrome palette was taken at first and later replaced by color with a meaning (see below).

## Not copied

- Text, images, the Framer promo card, markup, class names and the proprietary display font.
- The nav-as-hero layout (our nav is a normal top bar).

## Our own direction

- **Two themes from the same hues.** Dark is the default (`--paper #1a1818`, `--ink #ece7e1`); light is the reference palette (`--paper #ece7e1`, `--ink #1a1818`). `--muted` is `#cfc8bf` dark and `#45403a` light, so it reads over the background. Tokens are CSS variables in `src/index.css`, mapped to Tailwind names (`bg-paper`, `text-ink`, `text-muted`, `border-line`).
- **Color is the stage of the data**, never decoration. It replaces the earlier rule of a monochrome page with one rare accent.

  | Stage | Token | Dark | Light |
  | --- | --- | --- | --- |
  | Raw data | `--raw` | `#d9896a` | `#9c4426` |
  | Processed | `--refined` | `#4fb0a5` | `#12665d` |
  | Ready to use | `--ready` (also `--signal`) | `#e6bd74` | `#7a5210` |

  A `tone-raw`, `tone-refined` or `tone-ready` class sets `--tone`; icons, 3D faces, connectors and panel edges read it. `src/lib/stages.js` decides the stage of each shape. The active shape keeps its stage and stands out by fill and stroke weight. The main button is filled with `--ready`.
- **Background:** one fixed canvas behind every page. Five streams go down with the page, join into three processes and end in one output, changing stage with depth; brighter packets travel along them. `src/lib/flow.js` is the pure geometry and drawing, `FlowBackground` the lifecycle: 1/7 of the screen resolution, at most 30 frames per second, stopped in a hidden tab, still under reduced motion (it only follows scroll, size and theme). A short page gets longer stretches so the pipes stay gentle. It is softened on the small canvas, not with a CSS blur, and shows in full in the margins; behind the text column it drops to 36% (dark) or 18% (light), which keeps normal text at 4.5:1 or more over the worst pixel.
- **Panels:** pipelines, service items, the metrics band and the contact form sit on translucent `--surface` with a hairline border (`.panel`). No `backdrop-filter`: the background is already soft.
- **Type** (self-hosted via `@fontsource-variable`): Bodoni Moda (display, the closest free match to the reference's high-contrast serif; weight 500 below 40px so hairlines survive) and Montserrat (text, same as the reference).
- **Drawings:** line art in SVG and CSS about pipelines, data engineering and AI, at 1.3 to 1.6px in theme tokens only, tinted by stage. One icon set (`Icon`) serves the project pipelines and the services; the content-to-icon map is `src/content/icons.js`. No logos or WebGL; the only canvas is the background.
- **3D pieces:** from Experience to Contact each section pairs its list with a line drawing in projected SVG: a timeline of role blocks, a tower of stack layers, a cloud of certifications, a fan of notes and a package that assembles from the form. `src/lib/scene3d.js` projects, each module in `src/lib/scenes/` is a pure `draw(values) -> string` with its targets, `useScene` runs one loop for the pieces on screen and `Scene` puts the finished drawing in the prerendered HTML. Everything drawn is also in the text beside it, and the pieces never take focus. Only the cloud can be dragged (horizontally; vertical swipes scroll).
- **Finding your way:** the menu marks the section being read, and a floating button leads back to the chat between the hero and the contact form.
- **Hero:** headline and chat beside a four-layer plate (records, tables, warehouse, model; `Plate`, geometry in `src/lib/plate.js`). It assembles once on load, sends dots up while a question is being answered, and lights the model only for an answer. Without the chat it stays still beside the name.
- **Motion:** the scroll reveal (`useReveal`: IntersectionObserver + CSS opacity/translate, 600ms ease-out), link/button hover, the plate, and new chat answers fading in word by word (2.5s at most, then the sources), all CSS. The 3D pieces ease towards where the scroll, the pointer and the lists send them, from one animation loop that stops when they settle; nothing is drawn off screen or in a hidden tab. Only a pending question and the certification cloud, while visible, keep moving. Reduced motion shows everything immediately and runs no loop.
- **Accessibility checklist:** AA contrast in both themes, measured over the background and not only over the flat paper, visible 2px focus ring in both, skip link, semantic lists/`dl`, real text for headings, reduced-motion respected, theme toggle with `aria-pressed`, language switch with `lang`/`hreflang`, image `width`/`height` set.
