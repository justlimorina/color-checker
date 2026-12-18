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
assert.ok(!css.includes("'Roboto'"), 'no hardcoded Roboto in styles.css');
assert.ok(!css.includes("'Roboto Mono'"), 'no hardcoded Roboto Mono in styles.css');
assert.ok(css.includes('--md-sys-motion-spring-fast-spatial:'), 'M3 Expressive spring tokens defined');
assert.ok(css.includes('.md-typescale-display-large-emphasized'), 'M3 Expressive emphasized type scale defined');

const landingHtml = readFileSync('index.html', 'utf8');
assert.ok(!/<style[\s>]/.test(landingHtml), 'index.html has no inline style');
assert.ok(landingHtml.includes('id="paletteSwatches"'));
assert.ok(!/class="palette-swatch"[^>]*>[0-9A-F]{6}</i.test(landingHtml), 'no hardcoded swatches');

for (const file of ['index.html','generator/index.html','contrast-checker/index.html','css-gradient-generator/index.html','image-extractor/index.html','matrix/index.html','md3-theme-creator/index.html']) {
  const html = readFileSync(file, 'utf8');
  assert.ok(!/<style[\s>]/.test(html), `${file} has inline style`);
  assert.ok(html.includes('Google+Sans+Flex'), `${file} loads Google Sans Flex`);
  assert.ok(html.includes('Google+Sans+Code'), `${file} loads Google Sans Code`);
  assert.ok(!html.includes('family=Roboto'), `${file} no longer loads Roboto`);
}
assert.ok(css.includes('--md-filled-button-container-shape: var(--md-sys-shape-corner-full);'));
assert.match(css, /\.tabs-header\s*\{/);

for (const key of ['image', 'contrast', 'gradient'])
  assert.ok(css.includes(`body[data-page-key="${key}"] .md-main > .card`));
assert.ok(css.includes('body[data-page-key="image"] .image-drop-zone'));

const sw = readFileSync('sw.js', 'utf8');
assert.ok(!sw.includes("'color-checker-v16'"));
assert.ok(!sw.includes('https://'), 'no cross-origin precache');
for (const f of ['assets/script/shared/m3-theme.js','assets/script/shared/nav-items.js','assets/script/shared/landing-palette.js','assets/script/shared/landing.js'])
  assert.ok(sw.includes(f), `sw precaches ${f}`);
