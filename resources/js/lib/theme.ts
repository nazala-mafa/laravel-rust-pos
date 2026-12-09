import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';
export type Mode = Theme | 'system';

const KEY = 'theme';
const listeners = new Set<() => void>();

const read = (): Theme =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'dark' : 'light';

// Tema tersimpan; jika belum ada, ikuti preferensi sistem. Skrip di views/app.html menerapkannya sebelum render.
export function setTheme(theme: Theme) {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(KEY, theme);
    listeners.forEach((listener) => listener());
}

export const getMode = (): Mode => (localStorage.getItem(KEY) as Theme | null) ?? 'system';

// "Ikuti sistem" = hapus pilihan tersimpan, lalu ikuti prefers-color-scheme.
export function setMode(mode: Mode) {
    if (mode === 'system') {
        localStorage.removeItem(KEY);
        document.documentElement.classList.toggle('dark', matchMedia('(prefers-color-scheme: dark)').matches);
        listeners.forEach((listener) => listener());
    } else {
        setTheme(mode);
    }
}

export function useTheme() {
    const theme = useSyncExternalStore(
        (listener) => {
            listeners.add(listener);

            return () => listeners.delete(listener);
        },
        read,
        () => 'light' as Theme,
    );

    return { theme, toggle: () => setTheme(theme === 'dark' ? 'light' : 'dark') };
}
