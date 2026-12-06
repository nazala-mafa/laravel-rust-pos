import type { ReactNode } from 'react';

import Toaster from '@/components/Toaster';

export default function GuestLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
            <main className="w-full max-w-sm rounded-lg bg-white p-6 shadow">{children}</main>
            <Toaster />
        </div>
    );
}
