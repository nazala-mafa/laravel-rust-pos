import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import Avatar from '@/components/Avatar';
import Icon from '@/components/Icon';

interface Props {
    user: { name: string; email: string; avatar?: string | null };
}

// Avatar sebagai pemicu popup akun; menutup saat klik di luar atau tekan Esc.
export default function UserMenu({ user }: Props) {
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
                aria-label="Menu akun"
                onClick={() => setOpen((value) => !value)}
                className="block rounded-full focus-visible:ring-2 focus-visible:ring-teal-600/40 focus-visible:outline-none"
            >
                <Avatar user={user} />
            </button>

            {open && (
                <div
                    role="menu"
                    className="absolute right-0 z-20 mt-2 w-64 rounded-md border border-line bg-surface p-1 shadow-sm"
                >
                    <div className="flex items-center gap-3 px-3 py-2">
                        <Avatar user={user} className="size-9 text-sm" />
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-gray-900">{user.name}</p>
                            <p className="truncate text-xs text-gray-500">{user.email}</p>
                        </div>
                    </div>
                    <div className="my-1 border-t border-line" />
                    <Link
                        href="/app/pengaturan/profil"
                        role="menuitem"
                        onClick={() => setOpen(false)}
                        className="hover-tint flex items-center gap-2 rounded px-3 py-1.5 text-sm text-gray-700"
                    >
                        <Icon name="user" className="size-4 text-gray-500" />
                        Profil
                    </Link>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        role="menuitem"
                        className="hover-tint flex w-full items-center gap-2 rounded px-3 py-1.5 text-left text-sm text-gray-700"
                    >
                        <Icon name="logout" className="size-4 text-gray-500" />
                        Keluar
                    </Link>
                </div>
            )}
        </div>
    );
}
