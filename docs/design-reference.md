# Design reference

Inspiration: <https://lauren-waller.com/> (a Framer site, captured 2026-12 with `scripts/capture_screenshot.py`; screenshots in `screenshots/reference/`, gitignored). This is a record of what was taken as a *principle* and what was deliberately not copied.

## What the reference does

- Warm off-white page (`#ece7e1`), near-black ink (`#1a1818`, `#242424`). No accent color; links are underlined.
- Huge uppercase display type for the navigation/section names (a wide, high-contrast serif, "GrandSlang Roman", commercial), against tiny Montserrat body text with loose tracking (`letter-spacing` ~1px, 12–16px).
- A fixed left rail: social icons, a thin vertical rule, the copyright set vertically.
- Short left text column (name, bio with underlined links) next to the large right-hand column. Lots of empty space.
- Motion is quiet: underline and opacity changes on hover.

## Taken (as principles)

- Narrow label column on the left, content on the right (`.split`). Projects, stack and services use the full width instead, to give their drawings room.
- Display-serif headings in uppercase over small, tracked sans body text.
- Fixed left rail with icons and a vertical rule (`LocaleLayout`).
- Hairline rules between sections and rows instead of cards and shadows.
- Underlined inline links; hover fades or removes the underline.
- Restraint: monochrome palette, no gradients, no stock or generated imagery.

## Not copied

- Text, images, the Framer promo card, markup, class names and the proprietary display font.
- The nav-as-hero layout (our nav is a normal top bar).

## Our own direction

- **Two themes from the same hues.** Dark is the default (`--paper #1a1818`, `--ink #ece7e1`); light is the reference palette (`--paper #ece7e1`, `--ink #1a1818`). One restrained accent, `--signal` (sand `#d8b98c` dark, brown `#6b4a1f` light), kept for rare highlights. Tokens are CSS variables in `src/index.css`, mapped to Tailwind names (`bg-paper`, `text-ink`, `text-muted`, `border-line`).
- **Type** (self-hosted via `@fontsource-variable`): Bodoni Moda (display, the closest free match to the reference's high-contrast serif; weight 500 below 40px so hairlines survive) and Montserrat (text, same as the reference).
- **Drawings:** line art in SVG and CSS about pipelines, data engineering and AI, at 1.3 to 1.6px in theme tokens only. One icon set (`Icon`) serves the project pipelines, the stack line and the services; the content-to-icon map is `src/content/icons.js`. No logos, WebGL or canvas.
- **Hero:** headline and chat beside a four-layer plate (records, tables, warehouse, model; `Plate`, geometry in `src/lib/plate.js`). It assembles once on load, sends dots up while a question is being answered, and lights the model only for an answer. Without the chat it stays still beside the name.
- **Motion:** the scroll reveal (`useReveal`: IntersectionObserver + CSS opacity/translate, 600ms ease-out), link/button hover, the plate, and new chat answers fading in word by word (2.5s at most, then the sources). All CSS. Nothing keeps moving unless a question is pending. Reduced motion shows everything immediately.
- **Accessibility checklist:** AA contrast in both themes (muted on paper: dark ≈ 8:1, light ≈ 6:1), visible 2px focus ring in both, skip link, semantic lists/`dl`, real text for headings, reduced-motion respected, theme toggle with `aria-pressed`, language switch with `lang`/`hreflang`, image `width`/`height` set.
