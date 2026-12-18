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
