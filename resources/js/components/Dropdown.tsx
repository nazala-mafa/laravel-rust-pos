import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';

interface Props {
    label: ReactNode;
    align?: 'left' | 'right';
    // Kelas lebar Tailwind untuk panel menu.
    width?: string;
    children: ReactNode | ((close: () => void) => ReactNode);
}

// Menu tarik-turun: menutup saat klik di luar atau tekan Esc. Dropdown lain otomatis
// menutup karena klik pada pemicunya berada di luar menu ini.
export default function Dropdown({ label, align = 'right', width = 'w-44', children }: Props) {
    const [open, setOpen] = useState(false);
    const root = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;

        const onPointerDown = (event: MouseEvent) => {
            if (!root.current?.contains(event.target as Node)) setOpen(false);
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setOpen(false);
        };

        document.addEventListener('mousedown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('mousedown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    return (
        <div ref={root} className="relative">
            <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
                className="control"
            >
                {label}
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="m6 9 6 6 6-6" />
                </svg>
            </button>

            {open && (
                <div
                    role="menu"
                    className={`absolute z-10 mt-1 ${align === 'right' ? 'right-0' : 'left-0'} ${width} rounded-md border border-gray-200 bg-white p-1 shadow-md`}
                >
                    {typeof children === 'function' ? children(() => setOpen(false)) : children}
                </div>
            )}
        </div>
    );
}

export function DropdownItem(props: ComponentProps<'button'>) {
    return (
        <button
            type="button"
            role="menuitem"
            {...props}
            className="hover-tint block w-full rounded px-3 py-1.5 text-left text-sm"
        />
    );
}

export function DropdownCheckbox({ label, ...props }: { label: string } & ComponentProps<'input'>) {
    return (
        <label className="hover-tint flex cursor-pointer items-center gap-2 rounded px-3 py-1.5 text-sm">
            <input type="checkbox" {...props} className="accent-teal-700" />
            {label}
        </label>
    );
}
