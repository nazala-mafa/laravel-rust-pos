import DataTable, { type Column } from '@/components/DataTable';
import { Link, router } from '@inertiajs/react';
import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';

interface User {
    id: number;
    name: string;
    email: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    users: { data: User[]; links: PaginationLink[] };
}

export default function Index({ users }: Props) {
    const destroy = (user: User) => {
        if (confirm(`Hapus ${user.name}?`)) {
            router.delete(`/users/${user.id}`);
        }
    };

    const columns: Column<User>[] = [
        {
            key: 'name',
            label: 'Nama',
            render: (user) => (
                <Link href={`/users/${user.id}`} className="underline">
                    {user.name}
                </Link>
            ),
        },
        { key: 'email', label: 'Email' },
        {
            key: 'actions',
            label: '',
            fixed: true,
            render: (user) => (
                <div className="flex justify-end gap-3">
                    <Link href={`/users/${user.id}/edit`}>Ubah</Link>
                    <button type="button" onClick={() => destroy(user)} className="text-red-600">
                        Hapus
                    </button>
                </div>
            ),
        },
    ];

    return (
        <div className="w-full p-6">
            <div className="mb-4 flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Pengguna</h1>
                <Link href="/users/create" className="rounded bg-black px-3 py-2 text-white">
                    Pengguna baru
                </Link>
            </div>

            <DataTable
                columns={columns}
                rows={users.data}
                rowKey={(user) => user.id}
                searchPlaceholder="Cari pengguna…"
            />

            <nav className="mt-4 flex gap-2">
                {users.links.map((link, index) =>
                    link.url ? (
                        <Link
                            key={index}
                            href={link.url}
                            className={link.active ? 'font-bold' : ''}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ) : (
                        <span key={index} dangerouslySetInnerHTML={{ __html: link.label }} />
                    ),
                )}
            </nav>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
