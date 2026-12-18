import { Hct, hexFromArgb } from '../../vendor/material-color-utilities.js';
import { ColorUtils } from '../utils.js';
import { createExpressiveScheme, normalizeHex } from './m3-theme.js';

const ROLES = [
    ['primary', 'primary', 'onPrimary'],
    ['primaryContainer', 'primaryContainer', 'onPrimaryContainer'],
    ['tertiary', 'tertiary', 'onTertiary'],
    ['secondaryContainer', 'secondaryContainer', 'onSecondaryContainer'],
    ['tertiaryContainer', 'tertiaryContainer', 'onTertiaryContainer']
];

export const CURATED_PALETTES = [
    {
        id: 'electric-violet',
        name: 'Electric Violet',
        seed: '#624E9A',
        colors: ['#624E9A', '#CAB6FF', '#386B20', '#E8DEF8', '#C9F0B5']
    },
    {
        id: 'tokyo-sunset',
        name: 'Tokyo Sunset',
        seed: '#E63946',
        colors: ['#E63946', '#FFB4AB', '#457B9D', '#FFDAD6', '#A8DADC']
    },
    {
        id: 'matcha-studio',
        name: 'Matcha Studio',
        seed: '#2D6A4F',
        colors: ['#1B4332', '#2D6A4F', '#52B788', '#D8F3DC', '#E9C46A']
    },
    {
        id: 'nordic-fjord',
        name: 'Nordic Fjord',
        seed: '#1D3557',
        colors: ['#1D3557', '#457B9D', '#A8DADC', '#F1FAEE', '#E76F51']
    },
    {
        id: 'citrus-pop',
        name: 'Citrus Pop',
        seed: '#F77F00',
        colors: ['#D62828', '#F77F00', '#FCBF49', '#EAE2B7', '#003049']
    },
    {
        id: 'berry-velvet',
        name: 'Berry Velvet',
        seed: '#7B2CBF',
        colors: ['#3C096C', '#7B2CBF', '#C77DFF', '#F3D8FF', '#FF758F']
    }
];

export function getReadableOnColor(hex) {
    const clean = normalizeHex(hex);
    const rgb = ColorUtils.hexToRgb(clean);
    const dark = { r: 11, g: 9, b: 15 };
    const light = { r: 255, g: 255, b: 255 };
    const crDark = ColorUtils.getContrastRatio(rgb, dark);
    const crLight = ColorUtils.getContrastRatio(rgb, light);
    if (crLight >= crDark) return '#FFFFFF';
    if (crDark >= 4.5) return '#0B090F';
    return '#000000';
}

export function buildShowcaseColors(seedHex, { dark = false } = {}) {
    const scheme = createExpressiveScheme(seedHex, { dark });
    return ROLES.map(([role, hexKey, onKey]) => ({
        role,
        hex: hexFromArgb(scheme[hexKey]).toUpperCase(),
        onHex: hexFromArgb(scheme[onKey]).toUpperCase()
    }));
}

export function generateHarmoniousPalette(currentSlots = []) {
    const lockedSlot = currentSlots.find((slot) => slot?.locked && slot?.hex);
    let baseHue = Math.random() * 360;
    if (lockedSlot) {
        const clean = normalizeHex(lockedSlot.hex);
        const rgb = ColorUtils.hexToRgb(clean);
        baseHue = ColorUtils.rgbToHsl(rgb.r, rgb.g, rgb.b).h;
    }

    const hueOffsets = [0, 28, 152, 208, 322];
    const toneTargets = [42, 74, 52, 86, 62];
    const chromaTargets = [64, 48, 56, 36, 52];

    return ROLES.map(([role], idx) => {
        const existing = currentSlots[idx];
        if (existing?.locked && existing?.hex) {
            const hex = `#${normalizeHex(existing.hex)}`;
            return {
                role,
                hex,
                onHex: existing.onHex || getReadableOnColor(hex),
                locked: true
            };
        }

        const jitter = (Math.random() - 0.5) * 20;
        const hue = (baseHue + hueOffsets[idx] + jitter + 360) % 360;
        const tone = Math.max(22, Math.min(90, toneTargets[idx] + (Math.random() - 0.5) * 10));
        const chroma = Math.max(24, Math.min(84, chromaTargets[idx] + (Math.random() - 0.5) * 12));
        const hex = hexFromArgb(Hct.from(hue, chroma, tone).toInt()).toUpperCase();

        return {
            role,
            hex,
            onHex: getReadableOnColor(hex),
            locked: false
        };
    });
}
