import Icon from '@/components/Icon';
import DataTable, { type Column, type Paginator } from '@/components/DataTable';
import { Link, router } from '@inertiajs/react';
import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';

interface User {
    id: number;
    name: string;
    email: string;
}

interface Props {
    users: Paginator<User>;
}

export default function Index({ users }: Props) {
    const destroy = (user: User) => {
        if (confirm(`Hapus ${user.name}?`)) {
            router.delete(`/users/${user.id}`);
        }
    };

    const columns: Column<User>[] = [
        { key: 'name', label: 'Nama' },
        { key: 'email', label: 'Email' },
        {
            key: 'actions',
            label: '',
            fixed: true,
            render: (user) => (
                <div className="flex justify-end gap-1">
                    <Link
                        href={`/users/${user.id}`}
                        aria-label="Detail"
                        title="Detail"
                        className="hover-tint rounded p-1.5 text-gray-500"
                    >
                        <Icon name="eye" />
                    </Link>
                    <Link
                        href={`/users/${user.id}/edit`}
                        aria-label="Ubah"
                        title="Ubah"
                        className="hover-tint rounded p-1.5 text-gray-500"
                    >
                        <Icon name="pencil" />
                    </Link>
                    <button
                        type="button"
                        onClick={() => destroy(user)}
                        aria-label="Hapus"
                        title="Hapus"
                        className="rounded p-1.5 text-red-600 transition-colors hover:bg-red-50"
                    >
                        <Icon name="trash" />
                    </button>
                </div>
            ),
        },
    ];

    return (
        <div className="w-full p-6">
            <div className="mb-4 flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Pengguna</h1>
                <Link href="/users/create" className="btn-primary">
                    Pengguna baru
                </Link>
            </div>

            <DataTable
                columns={columns}
                paginator={users}
                rowKey={(user) => user.id}
                searchPlaceholder="Cari pengguna…"
            />
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
