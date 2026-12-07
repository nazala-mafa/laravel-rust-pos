import ConfirmDialog from '@/components/ConfirmDialog';
import PageHeader from '@/components/PageHeader';
import DataTable, { type Column, type Paginator } from '@/components/DataTable';
import Field from '@/components/Field';
import Icon from '@/components/Icon';
import Modal from '@/components/Modal';
import { router, useForm } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';

interface Category {
    id: number;
    name: string;
    slug: string;
}

interface Props {
    categories: Paginator<Category>;
}

export default function Index({ categories }: Props) {
    const [editing, setEditing] = useState<Category | 'new' | null>(null);
    const [deleting, setDeleting] = useState<Category | null>(null);
    const [processing, setProcessing] = useState(false);
    const form = useForm({ name: '' });

    const open = (category: Category | 'new') => {
        form.setData('name', category === 'new' ? '' : category.name);
        form.clearErrors();
        setEditing(category);
    };

    const close = () => setEditing(null);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = { preserveScroll: true, onSuccess: close };
        if (editing === 'new') form.post('/product-categories', options);
        else if (editing) form.put(`/product-categories/${editing.id}`, options);
    };

    const destroy = () => {
        if (!deleting) return;
        router.delete(`/product-categories/${deleting.id}`, {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => {
                setProcessing(false);
                setDeleting(null);
            },
        });
    };

    const columns: Column<Category>[] = [
        { key: 'name', label: 'Nama' },
        { key: 'slug', label: 'Slug' },
        {
            key: 'actions',
            label: '',
            fixed: true,
            render: (category) => (
                <div className="flex justify-end gap-1">
                    <button
                        type="button"
                        onClick={() => open(category)}
                        aria-label="Ubah"
                        title="Ubah"
                        className="hover-tint rounded p-1.5 text-gray-500"
                    >
                        <Icon name="pencil" />
                    </button>
                    <button
                        type="button"
                        onClick={() => setDeleting(category)}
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
                title="Kategori Produk"
                description="Kelompokkan produk agar mudah dicari dan dilaporkan."
                actions={
                    <button type="button" onClick={() => open('new')} className="btn-primary">
                        Kategori baru
                    </button>
                }
            />

            <DataTable
                columns={columns}
                paginator={categories}
                rowKey={(category) => category.id}
                searchPlaceholder="Cari kategori…"
                exportName="kategori-produk"
            />

            <Modal
                open={editing !== null}
                title={editing === 'new' ? 'Kategori baru' : 'Ubah kategori'}
                onClose={close}
            >
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <Field
                        name="name"
                        label="Nama"
                        autoFocus
                        value={form.data.name}
                        onChange={(event) => form.setData('name', event.target.value)}
                        error={form.errors.name}
                    />
                    <div className="flex justify-between gap-2">
                        <button type="button" onClick={close} className="control">
                            Batal
                        </button>
                        <button type="submit" disabled={form.processing} className="btn-primary">
                            Simpan
                        </button>
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                open={deleting !== null}
                title="Hapus kategori"
                processing={processing}
                onConfirm={destroy}
                onClose={() => setDeleting(null)}
            >
                Yakin ingin menghapus <strong>{deleting?.name}</strong>? Produk tidak ikut terhapus, hanya tautannya
                yang dilepas.
            </ConfirmDialog>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
