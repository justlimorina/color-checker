import {
    Hct,
    SchemeExpressive,
    SchemeTonalSpot,
    SchemeVibrant,
    DynamicScheme,
    TonalPalette,
    Variant,
    argbFromHex,
    hexFromArgb
} from '../../vendor/material-color-utilities.js';

const SCHEME_MAP = {
    expressive: SchemeExpressive,
    tonal_spot: SchemeTonalSpot,
    vibrant: SchemeVibrant
};

const COLOR_TOKEN_KEYS = [
    ['primary', 'primary'],
    ['on-primary', 'onPrimary'],
    ['primary-container', 'primaryContainer'],
    ['on-primary-container', 'onPrimaryContainer'],
    ['primary-fixed', 'primaryFixed'],
    ['primary-fixed-dim', 'primaryFixedDim'],
    ['on-primary-fixed', 'onPrimaryFixed'],
    ['on-primary-fixed-variant', 'onPrimaryFixedVariant'],
    ['inverse-primary', 'inversePrimary'],
    ['secondary', 'secondary'],
    ['on-secondary', 'onSecondary'],
    ['secondary-container', 'secondaryContainer'],
    ['on-secondary-container', 'onSecondaryContainer'],
    ['secondary-fixed', 'secondaryFixed'],
    ['secondary-fixed-dim', 'secondaryFixedDim'],
    ['on-secondary-fixed', 'onSecondaryFixed'],
    ['on-secondary-fixed-variant', 'onSecondaryFixedVariant'],
    ['tertiary', 'tertiary'],
    ['on-tertiary', 'onTertiary'],
    ['tertiary-container', 'tertiaryContainer'],
    ['on-tertiary-container', 'onTertiaryContainer'],
    ['tertiary-fixed', 'tertiaryFixed'],
    ['tertiary-fixed-dim', 'tertiaryFixedDim'],
    ['on-tertiary-fixed', 'onTertiaryFixed'],
    ['on-tertiary-fixed-variant', 'onTertiaryFixedVariant'],
    ['error', 'error'],
    ['on-error', 'onError'],
    ['error-container', 'errorContainer'],
    ['on-error-container', 'onErrorContainer'],
    ['background', 'background'],
    ['on-background', 'onBackground'],
    ['surface', 'surface'],
    ['on-surface', 'onSurface'],
    ['surface-variant', 'surfaceVariant'],
    ['on-surface-variant', 'onSurfaceVariant'],
    ['surface-dim', 'surfaceDim'],
    ['surface-bright', 'surfaceBright'],
    ['surface-container-lowest', 'surfaceContainerLowest'],
    ['surface-container-low', 'surfaceContainerLow'],
    ['surface-container', 'surfaceContainer'],
    ['surface-container-high', 'surfaceContainerHigh'],
    ['surface-container-highest', 'surfaceContainerHighest'],
    ['outline', 'outline'],
    ['outline-variant', 'outlineVariant'],
    ['inverse-surface', 'inverseSurface'],
    ['inverse-on-surface', 'inverseOnSurface']
];

export function normalizeHex(seedHex) {
    let hex = String(seedHex ?? '').trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(hex)) {
        hex = hex.split('').map(c => c + c).join('');
    }
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
        throw new Error(`Invalid seed color: ${seedHex}`);
    }
    return hex.toUpperCase();
}

export function createExpressiveScheme(
    seedHex,
    { dark = false, contrastLevel = 0.0, variant = 'expressive', specVersion = '2025' } = {}
) {
    const hct = Hct.fromInt(argbFromHex('#' + normalizeHex(seedHex)));
    const SchemeClass = SCHEME_MAP[variant] || SchemeExpressive;
    return new SchemeClass(hct, dark, contrastLevel, specVersion, 'phone');
}

export function createCustomExpressiveScheme(
    primaryHex,
    { secondaryHex, tertiaryHex, dark = false, contrastLevel = 0.0, specVersion = '2025' } = {}
) {
    const base = createExpressiveScheme(primaryHex, { dark, contrastLevel, specVersion });
    if (!secondaryHex && !tertiaryHex) return base;

    return new DynamicScheme({
        sourceColorHct: base.sourceColorHct,
        variant: Variant.EXPRESSIVE,
        contrastLevel,
        isDark: dark,
        platform: 'phone',
        specVersion,
        primaryPalette: base.primaryPalette,
        secondaryPalette: secondaryHex
            ? TonalPalette.fromInt(argbFromHex('#' + normalizeHex(secondaryHex)))
            : base.secondaryPalette,
        tertiaryPalette: tertiaryHex
            ? TonalPalette.fromInt(argbFromHex('#' + normalizeHex(tertiaryHex)))
            : base.tertiaryPalette,
        neutralPalette: base.neutralPalette,
        neutralVariantPalette: base.neutralVariantPalette,
        errorPalette: base.errorPalette
    });
}

export function extractColorTokens(scheme) {
    const tokens = {};
    for (const [cssName, getterName] of COLOR_TOKEN_KEYS) {
        tokens[`--md-sys-color-${cssName}`] = hexFromArgb(scheme[getterName]);
    }
    return tokens;
}
