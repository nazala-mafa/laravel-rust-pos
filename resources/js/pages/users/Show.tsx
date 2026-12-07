import { Link } from '@inertiajs/react';
import PageHeader from '@/components/PageHeader';
import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';

interface Props {
    user: { id: number; name: string; email: string };
}

export default function Show({ user }: Props) {
    return (
        <div className="p-6">
            <PageHeader title={user.name} description={user.email} />
            <div className="flex gap-3">
                <Link href={`/users/${user.id}/edit`}>Ubah</Link>
                <Link href="/users">Kembali</Link>
            </div>
        </div>
    );
}

Show.layout = (page: ReactNode) => <AuthLayout width="md">{page}</AuthLayout>;
