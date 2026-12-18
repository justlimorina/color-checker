import assert from 'node:assert/strict';
import {
  buildShowcaseColors,
  CURATED_PALETTES,
  generateHarmoniousPalette,
  getReadableOnColor
} from '../assets/script/shared/landing-palette.js';
import { createExpressiveScheme } from '../assets/script/shared/m3-theme.js';
import { translations } from '../assets/script/config.js';
import { ColorUtils } from '../assets/script/utils.js';
import { hexFromArgb } from '../assets/vendor/material-color-utilities.js';

const light = buildShowcaseColors('624E9A');
assert.deepEqual(light.map(s => s.role), ['primary','primaryContainer','tertiary','secondaryContainer','tertiaryContainer']);
for (const s of light) assert.match(s.hex, /^#[0-9A-F]{6}$/i);
assert.equal(light[0].hex, hexFromArgb(createExpressiveScheme('624E9A', { dark: false }).primary).toUpperCase());
assert.equal(buildShowcaseColors('#abc').length, 5);

for (const dark of [false, true]) {
  for (const s of buildShowcaseColors('624E9A', { dark })) {
    const a = ColorUtils.hexToRgb(s.hex.slice(1));
    const b = ColorUtils.hexToRgb(s.onHex.slice(1));
    assert.ok(ColorUtils.getContrastRatio(a, b) >= 4.5, `${s.role} contrast`);
  }
}

assert.equal(CURATED_PALETTES.length, 6);
for (const p of CURATED_PALETTES) {
  assert.equal(p.colors.length, 5, `${p.id} has 5 colors`);
  for (const hex of p.colors) {
    assert.match(hex, /^#[0-9A-F]{6}$/i);
    const onHex = getReadableOnColor(hex);
    assert.ok(ColorUtils.getContrastRatio(ColorUtils.hexToRgb(hex.slice(1)), ColorUtils.hexToRgb(onHex.slice(1))) >= 4.5);
  }
}

const generated = generateHarmoniousPalette([
  { hex: '#624E9A', locked: true },
  { hex: '#FFFFFF', locked: false },
  { hex: '#000000', locked: false },
  { hex: '#E8DEF8', locked: true },
  { hex: '#123456', locked: false }
]);
assert.equal(generated.length, 5);
assert.equal(generated[0].hex, '#624E9A');
assert.equal(generated[0].locked, true);
assert.equal(generated[3].hex, '#E8DEF8');
assert.equal(generated[3].locked, true);
for (const s of generated) {
  assert.match(s.hex, /^#[0-9A-F]{6}$/i);
  assert.ok(ColorUtils.getContrastRatio(ColorUtils.hexToRgb(s.hex.slice(1)), ColorUtils.hexToRgb(s.onHex.slice(1))) >= 4.5);
}

for (const lang of ['en', 'vi', 'ja', 'zh']) {
  for (const key of [
    'landing_palette_caption',
    'landing_palette_aria',
    'landing_features_desc',
    'landing_eyebrow_badge',
    'landing_space_hint',
    'landing_shuffle_btn',
    'landing_open_generator',
    'landing_mode_tokens',
    'landing_trending_title',
    'landing_trending_desc',
    'landing_apply_palette'
  ]) {
    assert.ok(translations[lang][key], `${lang}.${key}`);
  }
}
