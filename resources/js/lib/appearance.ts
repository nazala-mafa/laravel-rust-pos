// Personalisasi tampilan: menimpa token di app.css lewat satu <style>. Tersimpan di localStorage;
// skrip di views/app.html menerapkan CSS tersimpan sebelum render agar tidak berkedip.

export interface Appearance {
    font: string;
    palette: string;
    custom: string;
    size: 'small' | 'normal' | 'large';
    density: 'compact' | 'normal' | 'roomy';
}

export const defaults: Appearance = {
    font: 'instrument',
    palette: 'teal',
    custom: '#0f766e',
    size: 'normal',
    density: 'normal',
};

export const fonts: Record<string, { label: string; stack: string | null }> = {
    instrument: { label: 'Instrument Sans', stack: null },
    inter: { label: 'Inter', stack: "'Inter', ui-sans-serif, system-ui, sans-serif" },
    jakarta: { label: 'Plus Jakarta Sans', stack: "'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif" },
    plex: { label: 'IBM Plex Sans', stack: "'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif" },
    system: { label: 'Font sistem', stack: 'ui-sans-serif, system-ui, sans-serif' },
};

// Warna dasar (langkah 700); `null` = palet bawaan dari app.css.
export const palettes: Record<string, { label: string; base: string | null }> = {
    teal: { label: 'Teal', base: null },
    blue: { label: 'Biru', base: '#1d4ed8' },
    violet: { label: 'Ungu', base: '#6d28d9' },
    rose: { label: 'Mawar', base: '#be123c' },
    orange: { label: 'Jingga', base: '#c2410c' },
    slate: { label: 'Abu', base: '#334155' },
};

export const sizes = { small: 0.92, normal: 1, large: 1.1 } as const;
export const densities = { compact: 0.22, normal: 0.25, roomy: 0.28 } as const;

const KEY = 'appearance';
const CSS_KEY = 'appearance-css';
const textSizes = { xs: 0.75, sm: 0.875, base: 1, lg: 1.125, xl: 1.25, '2xl': 1.5 };
const radii = { sm: 0.25, md: 0.375, lg: 0.5 };
const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
const lightness: Record<number, number> = { 50: 97, 100: 94, 200: 86, 300: 76, 400: 64, 500: 52, 600: 42 };

type Rgb = [number, number, number];

const toRgb = (hex: string): Rgb => {
    const value = parseInt(hex.slice(1), 16);

    return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

const toHsl = ([r, g, b]: Rgb): [number, number, number] => {
    const [x, y, z] = [r / 255, g / 255, b / 255];
    const max = Math.max(x, y, z);
    const min = Math.min(x, y, z);
    const l = (max + min) / 2;
    const d = max - min;
    if (d === 0) return [0, 0, l * 100];
    const s = d / (1 - Math.abs(2 * l - 1));
    const h = max === x ? ((y - z) / d) % 6 : max === y ? (z - x) / d + 2 : (x - y) / d + 4;

    return [(h * 60 + 360) % 360, s * 100, l * 100];
};

const fromHsl = (h: number, s: number, l: number): string => {
    const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
    const f = (n: number) => {
        const k = (n + h / 30) % 12;
        const c = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));

        return Math.round(c * 255)
            .toString(16)
            .padStart(2, '0');
    };

    return `#${f(0)}${f(8)}${f(4)}`;
};

export function contrast(a: string, b: string): number {
    const luminance = (hex: string) => {
        const [r, g, b] = toRgb(hex).map((channel) => {
            const c = channel / 255;

            return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });

        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);

    return (hi + 0.05) / (lo + 0.05);
}

// Langkah 50-950 dari satu warna dasar. Penjaga kontras (WCAG AA): teks putih di atas 700 dan 800 di atas 50
// harus >= 4,5; bila tidak, warna dasar digelapkan sampai lolos.
export function buildPalette(base: string): Record<number, string> {
    const [h, s, l0] = toHsl(toRgb(base));
    let l = Math.min(l0, 45);
    while (l > 10 && contrast(fromHsl(h, s, l), '#ffffff') < 4.5) l -= 1;

    const scale: Record<number, string> = {};
    for (const step of steps) {
        const lightnessAt =
            lightness[step] ?? (step === 700 ? l : step === 800 ? l - 7 : step === 900 ? l - 13 : l - 20);
        const saturation = step <= 100 ? Math.min(s, 85) : s;
        scale[step] = fromHsl(h, saturation, Math.max(lightnessAt, 4));
    }
    while (scale[800] && contrast(scale[800], scale[50]) < 4.5 && l > 5) {
        l -= 1;
        scale[800] = fromHsl(h, s, l - 7);
    }

    return scale;
}

export function buildCss(prefs: Appearance): string {
    const vars: string[] = [];
    const stack = fonts[prefs.font]?.stack;
    if (stack) vars.push(`--font-sans:${stack}`);

    const base = prefs.palette === 'custom' ? prefs.custom : palettes[prefs.palette]?.base;
    if (base) {
        const scale = buildPalette(base);
        steps.forEach((step) => vars.push(`--palette-primary-${step}:${scale[step]}`));
    }

    const factor = sizes[prefs.size];
    if (factor !== 1) {
        Object.entries(textSizes).forEach(([name, rem]) => vars.push(`--text-${name}:${(rem * factor).toFixed(4)}rem`));
        Object.entries(radii).forEach(([name, rem]) => vars.push(`--radius-${name}:${(rem * factor).toFixed(4)}rem`));
    }
    if (prefs.density !== 'normal') vars.push(`--space-unit:${densities[prefs.density]}rem`);

    return vars.length ? `:root{${vars.join(';')}}` : '';
}

export function loadAppearance(): Appearance {
    try {
        return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
    } catch {
        return defaults;
    }
}

export function applyAppearance(prefs: Appearance) {
    const css = buildCss(prefs);
    let style = document.getElementById('appearance-style');
    if (!style) {
        style = document.createElement('style');
        style.id = 'appearance-style';
        document.head.appendChild(style);
    }
    style.textContent = css;
    localStorage.setItem(KEY, JSON.stringify(prefs));
    localStorage.setItem(CSS_KEY, css);
}

export function resetAppearance() {
    document.getElementById('appearance-style')?.remove();
    localStorage.removeItem(KEY);
    localStorage.removeItem(CSS_KEY);
}
