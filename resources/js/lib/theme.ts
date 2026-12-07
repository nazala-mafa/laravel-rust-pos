import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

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
