export const NAV_ITEMS = [
    { key: 'landing', href: 'index.html', icon: 'home', labelKey: 'nav_home', shortKey: 'nav_home' },
    { key: 'generator', href: 'generator/', icon: 'auto_awesome', labelKey: 'smart_palette', shortKey: 'nav_generator_short' },
    { key: 'image', href: 'image-extractor/', icon: 'image_search', labelKey: 'image_extractor', shortKey: 'nav_image_short' },
    { key: 'theme', href: 'md3-theme-creator/', icon: 'palette', labelKey: 'theme_builder', shortKey: 'nav_theme_short' },
    { key: 'contrast', href: 'contrast-checker/', icon: 'contrast', labelKey: 'custom_contrast', shortKey: 'custom_contrast' },
    { key: 'matrix', href: 'matrix/', icon: 'grid_on', labelKey: 'contrast_matrix', shortKey: 'contrast_matrix' },
    { key: 'gradient', href: 'css-gradient-generator/', icon: 'gradient', labelKey: 'gradient_generator', shortKey: 'gradient_generator' }
];

export const BOTTOM_NAV_KEYS = ['landing', 'generator', 'image', 'theme'];

export function navHref(item, prefix = '') {
    return `${prefix}${item.href}`;
}
