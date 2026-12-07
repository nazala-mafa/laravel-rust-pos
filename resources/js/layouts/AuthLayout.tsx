import { Link, usePage } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';

import Logo from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';
import Toaster from '@/components/Toaster';

type SharedProps = {
    name: string;
    user: { name: string; email: string };
};

import { findCurrent, isActive, modules } from '@/lib/navigation';

// Lima tingkat lebar konten; rata kiri. Kelas ditulis utuh agar terdeteksi Tailwind.
const widths = {
    sm: 'max-w-xl', // 576px — form
    md: 'max-w-3xl', // 768px — detail
    lg: 'max-w-5xl', // 1024px
    xl: 'max-w-7xl', // 1280px
    '2xl': 'max-w-screen-2xl', // 1536px — default, tabel data
} as const;

export type ContentWidth = keyof typeof widths;

export default function AuthLayout({ children, width = '2xl' }: { children: ReactNode; width?: ContentWidth }) {
    const { props, url } = usePage<SharedProps>();
    const { name, user } = props;
    const [collapsed, setCollapsed] = useState(false);

    const { module: current, group: currentGroup } = findCurrent(url);

    return (
        <div className="flex min-h-screen flex-col bg-gray-50 text-gray-900">
            <header className="grid h-14 grid-cols-[1fr_auto_1fr] items-center border-b bg-surface px-4">
                <nav className="flex items-center gap-1">
                    {modules.map((module) => (
                        <Link
                            key={module.label}
                            href={module.href}
                            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                                module === current ? 'bg-teal-50 text-teal-800' : 'hover-tint text-gray-500'
                            }`}
                        >
                            {module.label}
                        </Link>
                    ))}
                </nav>

                <Link href="/app/dashboard" aria-label={name} className="justify-self-center">
                    <Logo className="h-8" />
                </Link>

                <div className="flex items-center justify-end gap-3">
                    <ThemeToggle />
                    <span className="hidden text-sm text-gray-600 sm:inline">{user.name}</span>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="hover-tint rounded px-2 py-1 text-sm text-gray-500"
                    >
                        Log out
                    </Link>
                    <span
                        aria-hidden
                        className="flex size-8 items-center justify-center rounded-full bg-teal-700 text-sm font-medium text-white"
                    >
                        {user.name.charAt(0).toUpperCase()}
                    </span>
                </div>
            </header>

            <div className="flex flex-1">
                {!collapsed && (
                    <aside className="w-60 shrink-0 overflow-y-auto border-r bg-surface p-3">
                        {current.groups.map((group) => (
                            <div key={group.title} className="mb-4">
                                <p className="px-3 py-1 text-xs font-medium text-gray-400">{group.title}</p>
                                {group.menus.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`block rounded-md px-3 py-2 text-sm ${
                                            isActive(url, item.href)
                                                ? 'bg-teal-50 font-medium text-teal-800'
                                                : 'hover-tint text-gray-600'
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                ))}
                            </div>
                        ))}
                    </aside>
                )}

                <div className="min-w-0 flex-1">
                    <div className="flex h-12 items-center gap-3 border-b bg-surface px-4">
                        <button
                            type="button"
                            onClick={() => setCollapsed((value) => !value)}
                            aria-label="Toggle sidebar"
                            className="hover-tint rounded p-1 text-gray-500"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                className="size-5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <rect x="3" y="4" width="18" height="16" rx="2" />
                                <path d="M9 4v16" />
                            </svg>
                        </button>
                        <p className="text-sm text-gray-500">
                            {current.label} / {currentGroup.title}
                        </p>
                    </div>
                    <main className={`w-full ${widths[width]}`}>{children}</main>
                </div>
            </div>
            <Toaster />
        </div>
    );
}
