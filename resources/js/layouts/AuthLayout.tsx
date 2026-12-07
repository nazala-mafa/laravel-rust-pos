import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Logo from '@/components/Logo';
import Toaster from '@/components/Toaster';

type SharedProps = {
    name: string;
    user: { name: string; email: string };
};

export default function AuthLayout({ children }: { children: ReactNode }) {
    const { name, user } = usePage<SharedProps>().props;

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="border-b bg-white">
                <nav className="mx-auto flex max-w-3xl items-center justify-between p-4">
                    <div className="flex items-center gap-6">
                        <Link href="/users" aria-label={name}>
                            <Logo className="h-7" />
                        </Link>
                        <Link href="/users">Users</Link>
                        <Link href="/products">Products</Link>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600">{user.name}</span>
                        <Link href="/logout" method="post" as="button">
                            Log out
                        </Link>
                    </div>
                </nav>
            </header>
            <main>{children}</main>
            <Toaster />
        </div>
    );
}
