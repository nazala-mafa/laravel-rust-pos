import type { ReactNode } from 'react';

import Logo from '@/components/Logo';
import Toaster from '@/components/Toaster';

export default function GuestLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gray-50 p-6">
            <Logo className="h-10" />
            <main className="w-full max-w-sm rounded-lg bg-white p-6 shadow">{children}</main>
            <Toaster />
        </div>
    );
}
