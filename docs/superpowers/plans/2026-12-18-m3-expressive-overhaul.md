# M3 Expressive Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Replace the superficial "M3 Expressive" veneer with a coherent, token-driven Material 3 Expressive design system across the Limorina Color Checker landing page, shared shell, and six tool pages.

**Architecture:** Consolidate all design decisions into `assets/styles.css` (typography, shape, motion, components) and one shared nav module (`nav-items.js`) consumed by `layout.js`. The landing palette showcase is generated from the active seed color via a pure module (`landing-palette.js`) and a DOM binder (`landing.js`). Page-specific styling keys off `document.body.dataset.pageKey` set by `initLayout`, not `:has()`.

**Tech Stack:** Static HTML, CSS custom properties, native ES modules, vendored `material-color-utilities`; tests run with Bun; smoke tests use installed Google Chrome via CDP.

**Spec:** `docs/superpowers/specs/2026-12-18-m3-expressive-overhaul.md`

## Global Constraints

- No framework, build step, `package.json`, or new runtime dependency.
- `assets/styles.css` stays the single shared stylesheet; no page HTML may contain an inline `<style>` block.
- No `:has()` selectors, no appended `/* Limorina M3 Expressive layer */`, and no new `!important` declarations.
- Exact tokens: fonts `'Google Sans Flex', 'Roboto', sans-serif` / `'Roboto', Arial, Helvetica, sans-serif` / `'Roboto Mono', monospace`; shapes `4/8/12/16/20/28/32/999px`; motion durations `150ms/300ms/500ms`; easings `cubic-bezier(0.2, 0, 0, 1)` and `cubic-bezier(0.18, 1.25, 0.4, 1)`.
- Every user-facing string lives in all four `translations` blocks (`en`, `vi`, `ja`, `zh`) in `assets/script/config.js`.
- Preserve `applyColorTheme`, project/palette persistence, export formats, tool math, and existing public behavior.
- Tests run with `bun <file>` (`bun` is installable on PATH; `node` is not). Existing `tests/color-utils.test.mjs` must keep passing.

## Review Focus

- Malformed/short seed input (`#abc`, lowercase, extra whitespace) must not crash or produce invalid showcase colors — pinned by Task 3 `tests/landing-palette.test.mjs`.
- Dark-mode showcase swatches must stay legible (hex/onHex pair ≥4.5:1) — pinned by Task 3 `tests/landing-palette.test.mjs`.
- Any missing nav or landing translation in `vi`/`ja`/`zh` must fail — pinned by Task 2 `tests/navigation.test.mjs` and Task 3 `tests/landing-palette.test.mjs`.
- At 320px wide, bottom navigation must not overflow horizontally and every item must keep ≥48×48px targets — pinned by Task 6 `tests/smoke.test.mjs`.
- A returning PWA user must not stay on the old cache, and install must not depend on Google Fonts — pinned by Task 6 `tests/design-system.test.mjs`.

---

### Task 1: Token foundation and removal of the fake layer

**Files:**
- Modify: `assets/styles.css`
- Test: `tests/design-system.test.mjs` (create)

**Interfaces:**
- Produces CSS custom properties consumed by Tasks 2–5: `--font-display`, `--font-ui`, `--font-mono`, `--md-sys-shape-corner-{extra-small,small,medium,large,large-increased,extra-large,extra-large-increased,full}`, `--md-sys-motion-duration-{short,medium,long}`, `--md-sys-motion-easing-{standard,expressive}`, `--md-sys-focus-ring`.

- [x] **Step 1: Write the failing test**

```js
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync('assets/styles.css', 'utf8');
const once = (needle) => assert.equal(css.split(needle).length - 1, 1, `${needle} must appear once`);

for (const token of [
  '--font-display:', '--font-ui:', '--font-mono:',
  '--md-sys-shape-corner-extra-large-increased:',
  '--md-sys-motion-easing-expressive:', '--md-sys-focus-ring:'
]) once(token);

assert.ok(!css.includes(':has('), 'no :has() page overrides');
assert.ok(!css.includes('M3 Expressive layer'), 'appended layer removed');
```

- [x] **Step 2: Run test to verify it fails**

Run: `bun tests/design-system.test.mjs`
Expected: FAIL (duplicate `--font-mono`, missing `--md-sys-motion-easing-expressive:` / `--md-sys-focus-ring:`, or `:has()` still present).

- [x] **Step 3: Implement tokens and remove the appended layer**

In `:root` of `assets/styles.css`:
- Declare each of `--font-display`, `--font-ui`, `--font-mono` exactly once with the exact font stacks from Global Constraints.
- Replace the shape block with the full 4/8/12/16/20/28/32/999px scale.
- Add motion tokens (`--md-sys-motion-duration-short: 150ms`, `-medium: 300ms`, `-long: 500ms`; `--md-sys-motion-easing-standard: cubic-bezier(0.2, 0, 0, 1)`, `-expressive: cubic-bezier(0.18, 1.25, 0.4, 1)`).
- Add `--md-sys-focus-ring: 3px solid color-mix(in srgb, var(--md-sys-color-primary) 55%, transparent);`.

Then:
- Delete the entire block from `/* Limorina M3 Expressive layer: shared type, spacing, surfaces, and feedback. */` to EOF.
- Update the existing `h1, .headline-medium` font-family value to `var(--font-display)`; add `body { font-family: var(--font-ui); }` and display/headline selectors using `var(--font-display)` (no new `!important`).
- Add one global `:focus-visible` rule using `outline: var(--md-sys-focus-ring); outline-offset: 3px;`.
- Add a final `@media (prefers-reduced-motion: reduce)` reset that sets `scroll-behavior: auto`, near-zero animation/transition durations, and iteration count 1.

- [x] **Step 4: Run tests to verify they pass**

Run: `bun tests/design-system.test.mjs && bun tests/color-utils.test.mjs`
Expected: both PASS.

- [x] **Step 5: Commit**

```bash
git add assets/styles.css tests/design-system.test.mjs
git commit -m "refactor: establish M3 Expressive design tokens"
```

---

### Task 2: Data-driven navigation and localized labels

**Files:**
- Create: `assets/script/shared/nav-items.js`
- Modify: `assets/script/shared/layout.js`, `assets/script/config.js`, `assets/styles.css`
- Test: `tests/navigation.test.mjs` (create)

**Interfaces:**
- Produces: `NAV_ITEMS` (7 entries `{ key, href, icon, labelKey, shortKey }` in order: landing, generator, image, theme, contrast, matrix, gradient), `BOTTOM_NAV_KEYS = ['landing','generator','image','theme']`, and `navHref(item, prefix = '') => `${prefix}${item.href}``.
- `initLayout(activePageKey)` additionally sets `document.body.dataset.pageKey = activePageKey`.
- `setLanguage(lang)` additionally translates `[data-i18n-aria-label]` (sets `aria-label`) and `[data-i18n-title]` (sets `title`).

- [x] **Step 1: Write the failing test**

```js
import assert from 'node:assert/strict';
import { NAV_ITEMS, BOTTOM_NAV_KEYS, navHref } from '../assets/script/shared/nav-items.js';
import { translations } from '../assets/script/config.js';

assert.deepEqual(NAV_ITEMS.map(i => i.key), ['landing','generator','image','theme','contrast','matrix','gradient']);
assert.equal(new Set(NAV_ITEMS.map(i => i.href)).size, 7);
for (const lang of ['en', 'vi', 'ja', 'zh']) {
  for (const item of NAV_ITEMS) assert.ok(translations[lang][item.labelKey], `${lang}.${item.labelKey}`);
  for (const key of ['nav_generator_short', 'nav_image_short', 'nav_theme_short', 'nav_more'])
    assert.ok(translations[lang][key], `${lang}.${key}`);
}
assert.deepEqual(BOTTOM_NAV_KEYS, ['landing', 'generator', 'image', 'theme']);
assert.equal(navHref(NAV_ITEMS[1], '../'), '../generator/');
```

- [x] **Step 2: Run test to verify it fails**

Run: `bun tests/navigation.test.mjs`
Expected: FAIL (`Cannot find module .../nav-items.js`).

- [x] **Step 3: Implement nav module, layout wiring, translations, and CSS**

Create `nav-items.js` with this exact data:

| key | href | icon | labelKey | shortKey |
|---|---|---|---|---|
| landing | `index.html` | `home` | `nav_home` | `nav_home` |
| generator | `generator/` | `auto_awesome` | `smart_palette` | `nav_generator_short` |
| image | `image-extractor/` | `image_search` | `image_extractor` | `nav_image_short` |
| theme | `md3-theme-creator/` | `palette` | `theme_builder` | `nav_theme_short` |
| contrast | `contrast-checker/` | `contrast` | `custom_contrast` | `custom_contrast` |
| matrix | `matrix/` | `grid_on` | `contrast_matrix` | `contrast_matrix` |
| gradient | `css-gradient-generator/` | `gradient` | `gradient_generator` | `gradient_generator` |

Add these translations to all four blocks in `config.js`:

| key | en | vi | ja | zh |
|---|---|---|---|---|
| `nav_generator_short` | `Generator` | `Tạo màu` | `生成` | `生成` |
| `nav_image_short` | `Image` | `Ảnh` | `画像` | `图片` |
| `nav_theme_short` | `Theme` | `Giao diện` | `テーマ` | `主题` |
| `nav_more` | `More` | `Thêm` | `その他` | `更多` |

In `layout.js`:
- Import `NAV_ITEMS`, `BOTTOM_NAV_KEYS`, `navHref`.
- Replace hardcoded rail and drawer innerHTML loops with mapping over `NAV_ITEMS`; href via `navHref(item, prefix)`; icon via `item.icon`; text via `data-i18n="${item.labelKey}"`; active link gets `aria-current="page"`; links also carry `data-i18n-aria-label` and `data-i18n-title` with `item.labelKey`.
- Build bottom nav from `BOTTOM_NAV_KEYS` (`NAV_ITEMS.find(i => i.key === key)`), labels use `data-i18n="${item.shortKey}"`, active link gets `aria-current="page"`; the fifth `#bottomNavMoreBtn` label uses `data-i18n="nav_more"`.
- Set `document.body.dataset.pageKey = activePageKey;` in `initLayout`.
- Extend `setLanguage` with the two attribute loops from Interfaces.

In `assets/styles.css` navigation sections:
- Active rail/bottom icon containers use `background: var(--md-sys-color-primary-container); color: var(--md-sys-color-on-primary-container);` and no box-shadow.
- `.md-bottom-nav__item { min-height: 48px; min-width: 0; }`; `.md-bottom-nav__label` uses single-line `overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%;`.

- [x] **Step 4: Run tests to verify they pass**

Run: `bun tests/navigation.test.mjs && bun tests/design-system.test.mjs && bun tests/color-utils.test.mjs`
Expected: all PASS.

- [x] **Step 5: Commit**

```bash
git add assets/script/shared/nav-items.js assets/script/shared/layout.js assets/script/config.js assets/styles.css tests/navigation.test.mjs
git commit -m "feat: drive shared navigation from localized nav data"
```

---

### Task 3: Landing page with live theme palette

**Files:**
- Create: `assets/script/shared/landing-palette.js`, `assets/script/shared/landing.js`, `tests/landing-palette.test.mjs`
- Modify: `index.html`, `assets/script/config.js`, `assets/styles.css`, `tests/design-system.test.mjs`

**Interfaces:**
- `buildShowcaseColors(seedHex, { dark = false } = {})` returns five `{ role, hex, onHex }` items for roles `primary`, `primaryContainer`, `tertiary`, `secondaryContainer`, `tertiaryContainer`; accepts `#abc`, lowercase, whitespace, optional `#`.
- `initLanding(seedHex = '624E9A')` renders swatches into `#paletteSwatches` and re-renders on window `themechange`.

- [x] **Step 1: Write the failing test**

```js
import assert from 'node:assert/strict';
import { buildShowcaseColors } from '../assets/script/shared/landing-palette.js';
import { translations } from '../assets/script/config.js';
import { ColorUtils } from '../assets/script/utils.js';
import { themeFromSourceColor, argbFromHex, hexFromArgb } from '../assets/vendor/material-color-utilities.js';

const light = buildShowcaseColors('624E9A');
assert.deepEqual(light.map(s => s.role), ['primary','primaryContainer','tertiary','secondaryContainer','tertiaryContainer']);
for (const s of light) assert.match(s.hex, /^#[0-9A-F]{6}$/i);
assert.equal(light[0].hex, hexFromArgb(themeFromSourceColor(argbFromHex('#624E9A')).schemes.light.primary));
assert.equal(buildShowcaseColors('#abc').length, 5);
for (const dark of [false, true]) {
  for (const s of buildShowcaseColors('624E9A', { dark })) {
    const a = ColorUtils.hexToRgb(s.hex.slice(1));
    const b = ColorUtils.hexToRgb(s.onHex.slice(1));
    assert.ok(ColorUtils.getContrastRatio(a, b) >= 4.5, `${s.role} contrast`);
  }
}
for (const lang of ['en', 'vi', 'ja', 'zh'])
  for (const key of ['landing_palette_caption', 'landing_palette_aria', 'landing_features_desc'])
    assert.ok(translations[lang][key], `${lang}.${key}`);
```

- [x] **Step 2: Run test to verify it fails**

Run: `bun tests/landing-palette.test.mjs`
Expected: FAIL (`Cannot find module .../landing-palette.js`).

- [x] **Step 3: Implement palette builder, DOM binder, markup, translations, and landing CSS**

`landing-palette.js`: import `themeFromSourceColor`, `argbFromHex`, `hexFromArgb` from `../../vendor/material-color-utilities.js`; normalize seed (trim, strip leading `#`, expand 3-digit pairs); select `theme.schemes[dark ? 'dark' : 'light']`; return the five role objects with matching `on*` fields (`onPrimary`, `onPrimaryContainer`, `onTertiary`, `onSecondaryContainer`, `onTertiaryContainer`) via `hexFromArgb`.

`landing.js`: export `initLanding(seedHex = '624E9A')`; render a `<div class="palette-swatch">` per item with `style.background = hex`, `style.color = onHex`, `textContent = hex`; call render immediately and on `themechange` using `document.documentElement.classList.contains('dark-theme')` for `dark`.

Add translations to all four `config.js` blocks:

| key | en | vi | ja | zh |
|---|---|---|---|---|
| `landing_palette_caption` | `Live tokens from your seed color` | `Token trực tiếp từ màu gốc của bạn` | `シードカラーから生成したライブトークン` | `由种子色实时生成的令牌` |
| `landing_palette_aria` | `Palette generated from the active seed color` | `Bảng màu được tạo từ màu gốc đang hoạt động` | `現在のシードカラーから生成されたパレット` | `由当前种子色生成的调色板` |
| `landing_features_desc` | `Tools designed for designers and developers who care about color.` | `Bộ công cụ dành cho nhà thiết kế và lập trình viên quan tâm đến màu sắc.` | `色を大切にするデザイナーと開発者のためのツール。` | `为关注色彩的设计师与开发者打造的工具。` |

`index.html`:
- Delete the entire inline `<style>…</style>` block.
- Add `md-main--landing` to `<main class="md-main">`.
- Add `data-i18n="landing_features_desc"` to the features subtitle.
- Replace the static showcase with the exact markup from the spec (`#paletteShowcase`, `#paletteSwatches`, caption with `data-i18n="landing_palette_caption"` and `data-i18n-aria-label="landing_palette_aria"`).
- In the module script import `initLanding` and call it inside `DOMContentLoaded` after `initLayout('landing')`.

`assets/styles.css` add one `/* Landing */` section (no duplicate hero definitions):
- `.md-main--landing { max-width: 1600px; }`
- `.landing-hero`: 2-column grid `minmax(0, 1.05fr) minmax(320px, 0.95fr)`, centered items, `max-width: 1440px`, `padding: clamp(40px, 6vw, 88px) clamp(20px, 5vw, 64px) 56px`, `gap: clamp(32px, 6vw, 80px)`.
- `.landing-title`: `font: 600 clamp(2.75rem, 6.5vw, 5rem)/0.98 var(--font-display); letter-spacing: -0.04em;` and span in primary color.
- `.palette-showcase`: `border-radius: var(--md-sys-shape-corner-extra-large-increased)`, `background: var(--md-sys-color-surface-container-low)`, `padding: 20px`, tokenized border/shadow, no rotation.
- `.palette-swatches`: 5 equal columns, `gap: 10px`, `height: 280px`; `.palette-swatch`: `border-radius: 20px; padding: 12px 8px; align-items: flex-end; font: 500 0.68rem var(--font-mono);`.
- `.features-section`: `max-width: 1440px`; `.features-grid`: 3 columns, `gap: 14px`; `.feature-card`: column layout, `padding: 24px`, `min-height: 208px`, `border-radius: 24px`, hover `translateY(-3px)` using motion tokens; icon 56px rounded with primary-container.
- Breakpoints: ≤900px 2 feature columns, ≤780px single-column hero, ≤640px single-column features and tighter hero padding.

- [x] **Step 4: Extend the design-system test and run all tests**

Add to `tests/design-system.test.mjs`:
```js
const landingHtml = readFileSync('index.html', 'utf8');
assert.ok(!/<style[\s>]/.test(landingHtml), 'index.html has no inline style');
assert.ok(landingHtml.includes('id="paletteSwatches"'));
assert.ok(!/class="palette-swatch"[^>]*>[0-9A-F]{6}</i.test(landingHtml), 'no hardcoded swatches');
```
Run: `bun tests/landing-palette.test.mjs && bun tests/design-system.test.mjs && bun tests/navigation.test.mjs && bun tests/color-utils.test.mjs`
Expected: all PASS.

- [x] **Step 5: Commit**

```bash
git add index.html assets/styles.css assets/script/config.js assets/script/shared/landing-palette.js assets/script/shared/landing.js tests/landing-palette.test.mjs tests/design-system.test.mjs
git commit -m "feat: add live theme-driven landing palette showcase"
```

---

### Task 4: Shared component styling

**Files:**
- Modify: `assets/styles.css`, `generator/index.html`, `tests/design-system.test.mjs`

**Interfaces:** none.

- [x] **Step 1: Extend the failing test**

Add to `tests/design-system.test.mjs`:
```js
for (const file of ['index.html','generator/index.html','contrast-checker/index.html','css-gradient-generator/index.html','image-extractor/index.html','matrix/index.html','md3-theme-creator/index.html']) {
  assert.ok(!/<style[\s>]/.test(readFileSync(file, 'utf8')), `${file} has inline style`);
}
assert.ok(css.includes('--md-filled-button-container-shape: var(--md-sys-shape-corner-full);'));
assert.match(css, /\.tabs-header\s*\{/);
```

- [x] **Step 2: Run test to verify it fails**

Run: `bun tests/design-system.test.mjs`
Expected: FAIL (generator inline style, missing pill-button token, missing shared tabs rule).

- [x] **Step 3: Implement shared components**

Delete the `<style>…</style>` block from `generator/index.html`. In `assets/styles.css` under a shared components section:
- Material Web controls: set container-shape custom properties to `var(--md-sys-shape-corner-full)` for `md-filled-button`, `md-filled-tonal-button`, `md-outlined-button`, `md-text-button`, `md-elevated-button`; label font `var(--font-ui)`; text fields/select container shape `var(--md-sys-shape-corner-large)`.
- Tabs: move `.tabs-header`, `.tab-trigger`, `.tab-trigger:hover`, `.tab-trigger.active`, `.tab-panel`, `.tab-panel.active`, and the fade-in keyframes from generator inline CSS into the shared stylesheet; pill shape full; active uses `primary-container` / `on-primary-container`; transitions use motion tokens.
- `.card`: `border-radius: var(--md-sys-shape-corner-extra-large)`, outline-variant border, tokenized hover elevation and `translateY(-2px)` with motion tokens; keep `.card:hover` consistent; no `!important`.
- Keep the global focus-visible and reduced-motion rules from Task 1 as the single source for those behaviors.

- [x] **Step 4: Run tests to verify they pass**

Run: `bun tests/design-system.test.mjs && bun tests/navigation.test.mjs && bun tests/landing-palette.test.mjs && bun tests/color-utils.test.mjs`
Expected: all PASS.

- [x] **Step 5: Commit**

```bash
git add assets/styles.css generator/index.html tests/design-system.test.mjs
git commit -m "feat: centralize expressive buttons, tabs, and cards"
```

---

### Task 5: Tool workspace styling via explicit page keys

**Files:**
- Modify: `assets/styles.css`, `tests/design-system.test.mjs`

**Interfaces:** consumes `body[data-page-key]` set by `initLayout` in Task 2.

- [x] **Step 1: Extend the failing test**

Add to `tests/design-system.test.mjs`:
```js
for (const key of ['image', 'contrast', 'gradient'])
  assert.ok(css.includes(`body[data-page-key="${key}"] .md-main > .card`));
assert.ok(css.includes('body[data-page-key="image"] .image-drop-zone'));
```

- [x] **Step 2: Run test to verify it fails**

Run: `bun tests/design-system.test.mjs`
Expected: FAIL (workspace rules missing).

- [x] **Step 3: Implement workspace rules**

In `assets/styles.css`, add a `/* Tool workspaces */` section using page-key selectors (no `:has()`):
- Shared tool frame: `body:not([data-page-key="landing"]) .md-main { max-width: 1480px; padding: clamp(20px, 3vw, 40px) clamp(18px, 3.4vw, 48px) 56px; }`.
- Per-page max widths: `body[data-page-key="image"] .md-main > .card { max-width: 1400px; }`, `contrast` 1120px, `gradient` 1280px.
- Image: `body[data-page-key="image"] .image-drop-zone { border-radius: var(--md-sys-shape-corner-extra-large); min-height: 220px; }`; hover/dragover uses primary-container mix; `.sample-gallery-grid` 3 columns gap 14; `.sample-img-btn` radius 18px; `.image-workspace-box` radius 24px with overflow hidden.
- Contrast: `.custom-contrast-results` radius 24px; `.contrast-result-col .headline-large` uses `var(--font-display)` and `font-variant-numeric: tabular-nums`.
- Gradient: `.gradient-layout` gap `clamp(20px, 3vw, 40px)`; `.gradient-preview-area #gradient-preview` min-height 280px and radius 24px.
- Matrix: `.matrix-table` border-spacing 4px; th/td radius 12px, tabular-nums, padding 10px 8px.
- Theme/export: `#theme-colors-grid > *` radius 18px; `.code-preview-container`, `.code-preview-body`, `.gradient-code-box` radius 18px; `.code-preview-header` min-height 56px.
- Generator: `.main-preview` min-height 220px radius 24px; `.generator-swatches-container` min-height 350px gap 12px; `.generator-swatch` radius 24px and hover `translateY(-3px)`; `.palette-grid > *` radius 16px.
- Mobile (`max-width: 760px`): tool main padding `16px 14px 32px`, tool card padding 18px radius 22px; gradient layout 1 column; preview min-height 220px; sample gallery 3 columns at 760 and 2 at 480; generator swatches min-height 260px.

- [x] **Step 4: Run tests to verify they pass**

Run: `bun tests/design-system.test.mjs && bun tests/navigation.test.mjs && bun tests/landing-palette.test.mjs && bun tests/color-utils.test.mjs`
Expected: all PASS.

- [x] **Step 5: Commit**

```bash
git add assets/styles.css tests/design-system.test.mjs
git commit -m "feat: style tool workspaces with page-key rules"
```

---

### Task 6: PWA cache, docs, and browser smoke tests

**Files:**
- Modify: `sw.js`, `README.md`, `README_vi.md`, `tests/design-system.test.mjs`
- Create: `tests/helpers/cdp.mjs`, `tests/smoke.test.mjs`

**Interfaces:**
- `withPage({ path = '/index.html', width = 1280, height = 900 }, fn)` starts `python3 -m http.server 8123` in the repo root and headless `google-chrome` with remote debugging; waits until `.md-rail-item` count is 7; passes `{ evaluate }` where `evaluate(expression)` returns the JSON value (`Runtime.evaluate` with `returnByValue: true, awaitPromise: true`); always cleans up Chrome and the server.

- [x] **Step 1: Add failing PWA assertions**

Add to `tests/design-system.test.mjs`:
```js
const sw = readFileSync('sw.js', 'utf8');
assert.ok(!sw.includes("'color-checker-v14'"));
assert.ok(!sw.includes('https://'), 'no cross-origin precache');
for (const f of ['assets/script/shared/nav-items.js','assets/script/shared/landing-palette.js','assets/script/shared/landing.js'])
  assert.ok(sw.includes(f), `sw precaches ${f}`);
```

- [x] **Step 2: Write the failing smoke test**

Create `tests/smoke.test.mjs`:
```js
import assert from 'node:assert/strict';
import { withPage } from './helpers/cdp.mjs';

const routes = ['/index.html','/generator/','/image-extractor/','/md3-theme-creator/','/contrast-checker/','/matrix/','/css-gradient-generator/'];
for (const path of routes) {
  await withPage({ path }, async ({ evaluate }) => {
    assert.equal(await evaluate(`document.querySelectorAll('.md-nav-rail .md-rail-item').length`), 7);
    assert.equal(await evaluate(`document.querySelectorAll('.md-bottom-nav__item').length`), 5);
    assert.equal(await evaluate(`document.body.dataset.pageKey !== undefined`), true);
    assert.equal(await evaluate(`document.querySelectorAll('[aria-current="page"]').length >= 1`), true);
  });
}
await withPage({ path: '/index.html', width: 320, height: 700 }, async ({ evaluate }) => {
  assert.equal(await evaluate(`document.documentElement.scrollWidth <= window.innerWidth`), true);
  assert.equal(await evaluate(`[...document.querySelectorAll('.md-bottom-nav__item')].every(el => { const r = el.getBoundingClientRect(); return r.width >= 48 && r.height >= 48; })`), true);
  assert.equal(await evaluate(`document.querySelectorAll('.palette-swatch').length`), 5);
  assert.equal(await evaluate(`[...document.querySelectorAll('.palette-swatch')].every(el => el.style.backgroundColor && el.style.color)`), true);
});
```

- [x] **Step 3: Implement cache bump, docs, and CDP helper**

- `sw.js`: set `CACHE_NAME = 'color-checker-v15'`; remove the two `https://fonts.googleapis.com...` entries from `ASSETS`; append `assets/script/shared/nav-items.js`, `assets/script/shared/landing-palette.js`, `assets/script/shared/landing.js` to `ASSETS`.
- `README.md`: replace the Mobile Bottom Navigation Bar bullet with `- **Mobile Bottom Navigation Bar:** Compact labeled bottom navigation (Home, Generator, Image, Theme, More) with localized labels and 48px touch targets.`
- `README_vi.md`: replace the Bottom Nav bullet with `- **Thanh điều hướng chân trang Mobile (Bottom Nav):** Thanh điều hướng gọn gàng có nhãn (Trang chủ, Tạo màu, Ảnh, Giao diện, Thêm), nhãn đã bản địa hóa và vùng chạm tối thiểu 48px.`
- `tests/helpers/cdp.mjs`: implement `withPage` per Interfaces using `Bun.spawn` or `node:child_process`, fixed port 9223 + temp user-data-dir, and a polling `evaluate` helper; close Chrome/server in `finally`.

- [x] **Step 4: Run the full suite**

Run:
```bash
bun tests/color-utils.test.mjs && bun tests/design-system.test.mjs && bun tests/navigation.test.mjs && bun tests/landing-palette.test.mjs && bun tests/smoke.test.mjs
```
Expected: all PASS; smoke test completes and prints no timeout.

- [x] **Step 5: Commit**

```bash
git add sw.js README.md README_vi.md tests/design-system.test.mjs tests/helpers/cdp.mjs tests/smoke.test.mjs
git commit -m "chore: refresh PWA cache, docs, and browser smoke checks"
```
