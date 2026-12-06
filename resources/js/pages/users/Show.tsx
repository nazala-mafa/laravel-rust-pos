import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';

interface Props {
    user: { id: number; name: string; email: string };
}

export default function Show({ user }: Props) {
    return (
        <div className="mx-auto max-w-3xl p-6">
            <h1 className="text-2xl font-semibold">{user.name}</h1>
            <p className="mb-4 text-gray-600">{user.email}</p>
            <div className="flex gap-3">
                <Link href={`/users/${user.id}/edit`}>Edit</Link>
                <Link href="/users">Back</Link>
            </div>
        </div>
    );
}

Show.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
