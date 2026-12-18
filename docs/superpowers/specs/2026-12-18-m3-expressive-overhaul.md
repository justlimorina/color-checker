# M3 Expressive Overhaul — Design Spec

**Date:** 2026-12-18
**Repo:** `justlimorina/color-checker`
**Status:** Draft for review

## Context

Commits `2e34ef8` (landing refresh) and `a3abd11` (shared styling/mobile nav)
claim an "M3 Expressive" refresh, but the result is a veneer:

- `assets/styles.css` declares font tokens twice and ends with a 140-line
  `/* Limorina M3 Expressive layer */` block that restyles pages through broad
  `:has()` selectors and `!important`.
- `index.html` carries two competing inline `<style>` layers and a hardcoded
  five-color "palette showcase" (`#624E9A`, `#CDB6F2`, …) that ignores the
  dynamic theme engine, dark mode, and localization.
- The bottom navigation reuses unrelated translation keys (`smart_palette` for
  "Generator", `theme_builder` for "Theme") and hardcodes the "More" label.
- Real M3 Expressive traits are missing: no shape scale, motion tokens,
  typography scale, state layers, or consistent expressive components.

## Goals

1. One source of truth for design tokens and shared chrome in
   `assets/styles.css` and `assets/script/shared/nav-items.js`.
2. A genuine M3 Expressive foundation: Google Sans Flex display type, Roboto
   UI type, full shape scale, expressive motion tokens, tonal surfaces, pill
   buttons/tabs, and a clear focus treatment.
3. A landing page with a live palette showcase generated from the active seed
   color, reacting to light/dark mode, with every visible string localized.
4. All six tool pages inherit the system without changing color math, export
   formats, persistence, or tool behavior.
5. Keep accessibility and PWA guarantees: reduced motion, 48px targets,
   semantic nav state (`aria-current`), offline cache updated.

## Non-Goals

- No framework, build step, or new runtime dependencies.
- No redesign of tool logic or data models.
- No new pages, routes, or export targets.

## Design Foundation

### Typography
- Display/headline: `'Google Sans Flex', 'Roboto', sans-serif` (`--font-display`).
- UI/body: `'Roboto', Arial, Helvetica, sans-serif` (`--font-ui`).
- Mono: `'Roboto Mono', monospace` (`--font-mono`).
- Display headings use tight tracking (`-0.04em`) and weights 500–600.

### Shape scale
`4 / 8 / 12 / 16 / 20 / 28 / 32 / 999 px` exposed as
`--md-sys-shape-corner-extra-small` through
`--md-sys-shape-corner-extra-large-increased` and `--md-sys-shape-corner-full`.
Tool cards use extra-large (28px); landing showcase uses
extra-large-increased (32px); buttons/tabs use full (999px).

### Motion
- Durations: short 150ms, medium 300ms, long 500ms.
- Easings: standard `cubic-bezier(0.2, 0, 0, 1)`, expressive
  `cubic-bezier(0.18, 1.25, 0.4, 1)`.
- All animation/transition rules respect `prefers-reduced-motion: reduce`.

### Color & surfaces
- Continue using `applyColorTheme(hex)` runtime M3 tokens; do not hardcode
  showcase colors.
- Cards use `surface-container-low` with outline-variant borders and tokenized
  elevation; interaction uses state-layer color changes and modest elevation.
- Focus visible: `--md-sys-focus-ring` (3px primary-mix outline, 3px offset).

## Shell & Navigation

- `NAV_ITEMS` (7 entries) is the single source of truth for rail and drawer:
  key, href, icon, `labelKey`, `shortKey`.
- `BOTTOM_NAV_KEYS = ['landing', 'generator', 'image', 'theme']`; the fifth
  item is localized "More".
- Dedicated translation keys in all four languages: `nav_generator_short`,
  `nav_image_short`, `nav_theme_short`, `nav_more`.
- Active destination gets `aria-current="page"` in rail, drawer, and bottom nav.
- `initLayout(activePageKey)` sets `document.body.dataset.pageKey =
  activePageKey`; page-specific CSS targets `body[data-page-key="…"]` instead
  of `:has()`.
- Bottom nav labels are single-line ellipsized; items keep ≥48px touch targets.
- `setLanguage()` also translates `data-i18n-aria-label` and `data-i18n-title`.

## Landing Page

- No inline `<style>`; all landing styles live in `assets/styles.css`.
- Hero is a two-column grid on desktop (copy + showcase), single column ≤780px.
- Showcase markup:

```html
<div class="palette-showcase" id="paletteShowcase" role="group"
     data-i18n-aria-label="landing_palette_aria">
  <div class="palette-swatches" id="paletteSwatches"></div>
  <div class="palette-caption">
    <strong data-i18n="landing_palette_caption">Live tokens from your seed color</strong>
    <span class="material-symbols-rounded" aria-hidden="true">palette</span>
  </div>
</div>
```

- `assets/script/shared/landing-palette.js` exports
  `buildShowcaseColors(seedHex, { dark = false } = {})` returning five objects
  `{ role, hex, onHex }` for roles `primary`, `primaryContainer`, `tertiary`,
  `secondaryContainer`, `tertiaryContainer`, generated with
  `themeFromSourceColor` (light or dark scheme). Accepts `#abc`, lowercase, and
  leading `#`.
- `assets/script/shared/landing.js` exports `initLanding(seedHex = '624E9A')`,
  renders swatches, and re-renders on `themechange`.
- New translation keys: `landing_palette_caption`, `landing_palette_aria`,
  `landing_features_desc` in all four languages.

## Tool Pages

- Shared card, button, tab, field, and modal styling in `assets/styles.css`.
- Feature/shared fixes:
  - `generator/index.html` inline tab `<style>` moves into `assets/styles.css`.
  - Image, contrast, gradient, matrix, theme creator, and generator workspaces
    use `body[data-page-key="…"]` rules:
    max-width 1400px (image), 1120px (contrast), 1280px (gradient).
  - Existing class hooks stay: `.image-drop-zone`, `.sample-gallery-grid`,
    `.custom-contrast-results`, `.gradient-layout`, `.matrix-table`,
    `#theme-colors-grid`, `.code-preview-container`, `.generator-swatches-container`.
- README shell bullets updated to describe labeled bottom navigation and the
  live palette hero.

## PWA

- Bump cache name; precache the new shared JS modules.
- Remove cross-origin Google Fonts URLs from `ASSETS` pre-caching (keep runtime
  stale-while-revalidate caching), so install does not fail when the CDN is
  unreachable.

## Acceptance Checks

- No `:has()` selectors or appended "M3 Expressive layer" remain.
- No page HTML contains an inline `<style>` block.
- Existing `tests/color-utils.test.mjs` passes.
- New tests cover tokens, nav/i18n, landing palette math/contrast, and headless
  Chrome smoke checks for all routes including 320px viewport.
