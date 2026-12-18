import { themeFromSourceColor, argbFromHex, hexFromArgb } from '../../vendor/material-color-utilities.js';

const ROLES = [
    ['primary', 'primary', 'onPrimary'],
    ['primaryContainer', 'primaryContainer', 'onPrimaryContainer'],
    ['tertiary', 'tertiary', 'onTertiary'],
    ['secondaryContainer', 'secondaryContainer', 'onSecondaryContainer'],
    ['tertiaryContainer', 'tertiaryContainer', 'onTertiaryContainer']
];

function normalizeSeed(seedHex) {
    let hex = String(seedHex ?? '').trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(hex)) {
        hex = hex.split('').map(c => c + c).join('');
    }
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
        throw new Error(`Invalid seed color: ${seedHex}`);
    }
    return `#${hex.toUpperCase()}`;
}

export function buildShowcaseColors(seedHex, { dark = false } = {}) {
    const theme = themeFromSourceColor(argbFromHex(normalizeSeed(seedHex)));
    const scheme = dark ? theme.schemes.dark : theme.schemes.light;
    return ROLES.map(([role, hexKey, onKey]) => ({
        role,
        hex: hexFromArgb(scheme[hexKey]),
        onHex: hexFromArgb(scheme[onKey])
    }));
}
