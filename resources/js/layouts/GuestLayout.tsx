import type { ReactNode } from 'react';

import Logo from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';
import Toaster from '@/components/Toaster';

export default function GuestLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gray-50 p-6 text-gray-900">
            <Logo className="h-10" />
            <main className="w-full max-w-sm rounded-lg bg-surface p-6 shadow">{children}</main>
            <div className="absolute top-4 right-4">
                <ThemeToggle />
            </div>
            <Toaster />
        </div>
    );
}
