import { buildShowcaseColors } from './landing-palette.js';

function isDarkMode() {
    return document.documentElement.classList.contains('dark-theme')
        || document.documentElement.classList.contains('dark-mode')
        || document.body.classList.contains('dark-theme')
        || document.body.classList.contains('dark-mode');
}

export function initLanding(seedHex = '624E9A') {
    const container = document.getElementById('paletteSwatches');
    if (!container) return;

    const render = () => {
        const colors = buildShowcaseColors(seedHex, { dark: isDarkMode() });
        container.innerHTML = '';
        for (const color of colors) {
            const swatch = document.createElement('div');
            swatch.className = 'palette-swatch';
            swatch.style.backgroundColor = color.hex;
            swatch.style.color = color.onHex;
            swatch.textContent = color.hex;
            container.appendChild(swatch);
        }
    };

    render();
    window.addEventListener('themechange', render);
}
