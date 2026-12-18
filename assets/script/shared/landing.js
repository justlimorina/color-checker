import {
    buildShowcaseColors,
    CURATED_PALETTES,
    generateHarmoniousPalette,
    getReadableOnColor
} from './landing-palette.js';
import { applyColorTheme, layoutState } from './layout.js';
import { translations } from '../config.js';
import { ColorUtils } from '../utils.js';

function isDarkMode() {
    return document.documentElement.classList.contains('dark-theme')
        || document.documentElement.classList.contains('dark-mode')
        || document.body.classList.contains('dark-theme')
        || document.body.classList.contains('dark-mode');
}

function showLandingToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2000);
}

function copyHex(hex) {
    const formatted = hex.startsWith('#') ? hex : `#${hex}`;
    const fallbackMsg = translations[layoutState.currentLang]?.copied || 'Copied!';
    if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(formatted).then(() => {
            showLandingToast(`${formatted} — ${fallbackMsg}`);
        }).catch(() => {
            showLandingToast(`${formatted}`);
        });
    } else {
        showLandingToast(formatted);
    }
}

export function initLanding(seedHex = '624E9A') {
    const container = document.getElementById('paletteSwatches');
    if (!container) return;

    const shuffleBtn = document.getElementById('heroShuffleBtn');
    const tokensBtn = document.getElementById('heroM3TokensBtn');
    const spaceHintBtn = document.getElementById('heroSpaceHint');
    const openGenBtn = document.getElementById('heroOpenGenBtn');
    const trendingGrid = document.getElementById('trendingPalettesGrid');

    let mode = 'tokens';
    let activeSeed = seedHex;
    let activePresetId = 'electric-violet';
    let slots = buildShowcaseColors(activeSeed, { dark: isDarkMode() }).map(c => ({
        ...c,
        locked: false
    }));

    const updateToolbarState = () => {
        if (tokensBtn) {
            tokensBtn.classList.toggle('is-active', mode === 'tokens');
        }
        if (openGenBtn) {
            const hexList = slots.map(s => s.hex.replace(/^#/, '')).join(',');
            openGenBtn.href = `./generator/?palette=${hexList}`;
        }
    };

    const renderSwatches = () => {
        container.innerHTML = '';
        slots.forEach((slot, idx) => {
            const rawHex = slot.hex.replace(/^#/, '');
            const swatch = document.createElement('div');
            swatch.className = `palette-swatch${slot.locked ? ' is-locked' : ''}`;
            swatch.style.backgroundColor = slot.hex;
            swatch.style.color = slot.onHex;

            const actions = document.createElement('div');
            actions.className = 'palette-swatch-actions';

            const lockBtn = document.createElement('button');
            lockBtn.type = 'button';
            lockBtn.className = 'swatch-micro-btn';
            lockBtn.setAttribute('aria-pressed', String(Boolean(slot.locked)));
            lockBtn.title = slot.locked ? 'Unlock' : 'Lock';
            lockBtn.innerHTML = `<span class="material-symbols-rounded" aria-hidden="true">${slot.locked ? 'lock' : 'lock_open'}</span>`;
            lockBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                slots[idx] = { ...slots[idx], locked: !slots[idx].locked };
                renderSwatches();
            });

            const seedBtn = document.createElement('button');
            seedBtn.type = 'button';
            seedBtn.className = 'swatch-micro-btn';
            seedBtn.title = 'Apply as M3 Theme Seed';
            seedBtn.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">palette</span>';
            seedBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                activeSeed = rawHex;
                activePresetId = '';
                applyColorTheme(activeSeed);
                if (mode === 'tokens') {
                    slots = buildShowcaseColors(activeSeed, { dark: isDarkMode() }).map((c, i) => ({
                        ...c,
                        locked: slots[i]?.locked || false
                    }));
                    renderSwatches();
                }
                renderTrending();
                showLandingToast(`Theme seed: #${rawHex}`);
            });

            actions.appendChild(lockBtn);
            actions.appendChild(seedBtn);

            const meta = document.createElement('div');
            meta.className = 'palette-swatch-meta';

            const hexBtn = document.createElement('button');
            hexBtn.type = 'button';
            hexBtn.className = 'palette-swatch-hex';
            hexBtn.textContent = slot.hex;
            hexBtn.title = `Copy ${slot.hex}`;
            hexBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                copyHex(slot.hex);
            });

            const nameSpan = document.createElement('span');
            nameSpan.className = 'palette-swatch-name';
            nameSpan.textContent = ColorUtils.getColorName(rawHex);

            meta.appendChild(hexBtn);
            meta.appendChild(nameSpan);

            swatch.appendChild(actions);
            swatch.appendChild(meta);
            swatch.addEventListener('click', () => copyHex(slot.hex));

            container.appendChild(swatch);
        });

        updateToolbarState();
    };

    const renderTrending = () => {
        if (!trendingGrid) return;
        const previewLabel = translations[layoutState.currentLang]?.landing_apply_palette || 'Preview live';
        trendingGrid.innerHTML = '';

        for (const palette of CURATED_PALETTES) {
            const card = document.createElement('article');
            card.className = `trending-card${activePresetId === palette.id ? ' is-active' : ''}`;

            const stripes = document.createElement('div');
            stripes.className = 'trending-stripes';
            palette.colors.forEach((hex) => {
                const stripe = document.createElement('button');
                stripe.type = 'button';
                stripe.className = 'trending-stripe';
                stripe.style.backgroundColor = hex;
                stripe.style.color = getReadableOnColor(hex);
                stripe.title = `Copy ${hex}`;
                stripe.innerHTML = `<span>${hex}</span>`;
                stripe.addEventListener('click', (e) => {
                    e.stopPropagation();
                    copyHex(hex);
                });
                stripes.appendChild(stripe);
            });

            const footer = document.createElement('div');
            footer.className = 'trending-card-footer';

            const title = document.createElement('span');
            title.className = 'trending-card-name';
            title.textContent = palette.name;

            const applyBtn = document.createElement('button');
            applyBtn.type = 'button';
            applyBtn.className = 'trending-apply-btn';
            applyBtn.textContent = previewLabel;

            const applyPreset = () => {
                mode = 'explore';
                activePresetId = palette.id;
                activeSeed = palette.seed.replace(/^#/, '');
                slots = palette.colors.map((hex, i) => ({
                    role: `swatch-${i}`,
                    hex,
                    onHex: getReadableOnColor(hex),
                    locked: false
                }));
                applyColorTheme(activeSeed);
                renderSwatches();
                renderTrending();
                showLandingToast(`${palette.name} (#${activeSeed})`);
            };

            applyBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                applyPreset();
            });
            card.addEventListener('click', applyPreset);

            footer.appendChild(title);
            footer.appendChild(applyBtn);
            card.appendChild(stripes);
            card.appendChild(footer);
            trendingGrid.appendChild(card);
        }
    };

    const shufflePalette = () => {
        mode = 'explore';
        activePresetId = '';
        slots = generateHarmoniousPalette(slots);
        activeSeed = slots[0].hex.replace(/^#/, '');
        applyColorTheme(activeSeed);
        renderSwatches();
        renderTrending();
    };

    const switchToM3Tokens = () => {
        mode = 'tokens';
        slots = buildShowcaseColors(activeSeed, { dark: isDarkMode() }).map((c, i) => ({
            ...c,
            locked: slots[i]?.locked || false
        }));
        applyColorTheme(activeSeed);
        renderSwatches();
    };

    if (shuffleBtn) shuffleBtn.addEventListener('click', shufflePalette);
    if (spaceHintBtn) spaceHintBtn.addEventListener('click', shufflePalette);
    if (tokensBtn) tokensBtn.addEventListener('click', switchToM3Tokens);

    document.addEventListener('keydown', (e) => {
        if (e.code !== 'Space' || e.metaKey || e.ctrlKey || e.altKey) return;
        const active = document.activeElement;
        if (active && (
            active.tagName === 'INPUT'
            || active.tagName === 'TEXTAREA'
            || active.tagName === 'SELECT'
            || active.tagName === 'BUTTON'
            || active.tagName === 'A'
            || active.isContentEditable
        )) {
            return;
        }
        e.preventDefault();
        shufflePalette();
    });

    window.addEventListener('themechange', () => {
        if (mode === 'tokens') {
            slots = buildShowcaseColors(activeSeed, { dark: isDarkMode() }).map((c, i) => ({
                ...c,
                locked: slots[i]?.locked || false
            }));
            renderSwatches();
        }
    });

    window.addEventListener('langchange', () => {
        renderTrending();
    });

    renderSwatches();
    renderTrending();
}
