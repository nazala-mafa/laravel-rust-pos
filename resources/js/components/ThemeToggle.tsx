import { useTheme } from '@/lib/theme';

export default function ThemeToggle() {
    const { theme, toggle } = useTheme();
    const dark = theme === 'dark';

    return (
        <button
            type="button"
            onClick={toggle}
            aria-label={dark ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
            title={dark ? 'Mode terang' : 'Mode gelap'}
            className="hover-tint rounded p-1.5 text-gray-500"
        >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
                {dark ? (
                    <>
                        <circle cx="12" cy="12" r="4" />
                        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                    </>
                ) : (
                    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
                )}
            </svg>
        </button>
    );
}
