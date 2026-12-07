import ConfirmDialog from '@/components/ConfirmDialog';
import PageHeader from '@/components/PageHeader';
import Icon from '@/components/Icon';
import DataTable, { type Column, type Paginator } from '@/components/DataTable';
import { Link, router } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';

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
    const [deleting, setDeleting] = useState<User | null>(null);
    const [processing, setProcessing] = useState(false);

    const destroy = () => {
        if (!deleting) return;
        router.delete(`/users/${deleting.id}`, {
            onStart: () => setProcessing(true),
            onFinish: () => {
                setProcessing(false);
                setDeleting(null);
            },
        });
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
                        onClick={() => setDeleting(user)}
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
            <PageHeader
                title="Pengguna"
                description="Kelola akun pengguna yang dapat masuk ke aplikasi."
                actions={
                    <Link href="/users/create" className="btn-primary">
                        Pengguna baru
                    </Link>
                }
            />

            <DataTable
                columns={columns}
                paginator={users}
                rowKey={(user) => user.id}
                searchPlaceholder="Cari pengguna…"
            />

            <ConfirmDialog
                open={deleting !== null}
                title="Hapus pengguna"
                processing={processing}
                onConfirm={destroy}
                onClose={() => setDeleting(null)}
            >
                Yakin ingin menghapus <strong>{deleting?.name}</strong>? Tindakan ini tidak dapat dibatalkan.
            </ConfirmDialog>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
