import DataTable, { type Column, type Paginator } from '@/components/DataTable';
import PageHeader from '@/components/PageHeader';
import Field from '@/components/Field';
import Icon from '@/components/Icon';
import Modal from '@/components/Modal';
import { useForm } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';

interface Warehouse {
    id: number;
    code: string;
    name: string;
    address: string | null;
}

interface Props {
    warehouses: Paginator<Warehouse>;
}

export default function Index({ warehouses }: Props) {
    const [editing, setEditing] = useState<Warehouse | 'new' | null>(null);
    const form = useForm({ code: '', name: '', address: '' });

    const open = (warehouse: Warehouse | 'new') => {
        form.setData(
            warehouse === 'new'
                ? { code: '', name: '', address: '' }
                : { code: warehouse.code, name: warehouse.name, address: warehouse.address ?? '' },
        );
        form.clearErrors();
        setEditing(warehouse);
    };

    const close = () => setEditing(null);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = { preserveScroll: true, onSuccess: close };
        if (editing === 'new') form.post('/warehouses', options);
        else if (editing) form.put(`/warehouses/${editing.id}`, options);
    };

    const columns: Column<Warehouse>[] = [
        { key: 'code', label: 'Kode' },
        { key: 'name', label: 'Nama' },
        { key: 'address', label: 'Alamat', value: (warehouse) => warehouse.address ?? '' },
        {
            key: 'actions',
            label: '',
            fixed: true,
            render: (warehouse) => (
                <div className="flex justify-end gap-1">
                    <button
                        type="button"
                        onClick={() => open(warehouse)}
                        aria-label="Ubah"
                        title="Ubah"
                        className="hover-tint rounded p-1.5 text-gray-500"
                    >
                        <Icon name="pencil" />
                    </button>
                </div>
            ),
        },
    ];

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Gudang"
                description="Kelola lokasi penyimpanan stok."
                actions={
                    <button type="button" onClick={() => open('new')} className="btn-primary">
                        Gudang baru
                    </button>
                }
            />

            <DataTable
                columns={columns}
                paginator={warehouses}
                rowKey={(warehouse) => warehouse.id}
                searchPlaceholder="Cari gudang…"
                exportName="gudang"
            />

            <Modal open={editing !== null} title={editing === 'new' ? 'Gudang baru' : 'Ubah gudang'} onClose={close}>
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <Field
                        name="code"
                        label="Kode"
                        autoFocus
                        value={form.data.code}
                        onChange={(event) => form.setData('code', event.target.value)}
                        error={form.errors.code}
                    />
                    <Field
                        name="name"
                        label="Nama"
                        value={form.data.name}
                        onChange={(event) => form.setData('name', event.target.value)}
                        error={form.errors.name}
                    />
                    <label className="flex flex-col gap-1">
                        Alamat
                        <textarea
                            name="address"
                            rows={3}
                            value={form.data.address}
                            onChange={(event) => form.setData('address', event.target.value)}
                            className="rounded border px-3 py-2"
                        />
                        {form.errors.address && <span className="text-sm text-red-600">{form.errors.address}</span>}
                    </label>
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
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
