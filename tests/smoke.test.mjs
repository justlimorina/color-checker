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

await withPage({ path: '/index.html', width: 1280, height: 900 }, async ({ evaluate }) => {
  assert.equal(await evaluate(`document.documentElement.scrollWidth <= window.innerWidth`), true);
  assert.equal(await evaluate(`document.querySelectorAll('.trending-card').length`), 6);
  const before = await evaluate(`[...document.querySelectorAll('.palette-swatch')].map(el => el.style.backgroundColor)`);
  assert.equal(before.length, 5);
  await evaluate(`document.getElementById('heroShuffleBtn').click()`);
  const after = await evaluate(`[...document.querySelectorAll('.palette-swatch')].map(el => el.style.backgroundColor)`);
  assert.equal(after.length, 5);
  assert.notDeepEqual(after, before);
  assert.equal(await evaluate(`[...document.querySelectorAll('.palette-swatch')].every(el => el.style.backgroundColor && el.style.color)`), true);
});

await withPage({ path: '/index.html', width: 320, height: 700 }, async ({ evaluate }) => {
  assert.equal(await evaluate(`document.documentElement.scrollWidth <= window.innerWidth`), true);
  assert.equal(await evaluate(`[...document.querySelectorAll('.md-bottom-nav__item')].every(el => { const r = el.getBoundingClientRect(); return r.width >= 48 && r.height >= 48; })`), true);
  assert.equal(await evaluate(`document.querySelectorAll('.palette-swatch').length`), 5);
  assert.equal(await evaluate(`[...document.querySelectorAll('.palette-swatch')].every(el => el.style.backgroundColor && el.style.color)`), true);
});
