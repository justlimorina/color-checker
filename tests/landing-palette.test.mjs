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
