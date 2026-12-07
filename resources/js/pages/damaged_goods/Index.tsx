import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import DataTable, { type Column } from '@/components/DataTable';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { base, damages, type Damage } from './data';

const columns: Column<Damage>[] = [
    { key: 'date', label: 'Tanggal' },
    { key: 'reference', label: 'Referensi' },
    { key: 'sku', label: 'SKU' },
    { key: 'warehouse', label: 'Gudang' },
    {
        key: 'quantity',
        label: 'Jumlah',
        render: (row) => <span className="tabular-nums text-red-600">-{formatDecimal(row.quantity)}</span>,
    },
    { key: 'cause', label: 'Penyebab' },
    {
        key: 'loss',
        label: 'Nilai kerugian',
        render: (row) => <span className="tabular-nums">{formatDecimal(row.loss)}</span>,
    },
    {
        key: 'actions',
        label: '',
        fixed: true,
        render: (row) => (
            <div className="flex justify-end gap-1">
                <Link
                    href={`${base}/ubah?id=${row.id}`}
                    aria-label="Ubah"
                    title="Ubah"
                    className="hover-tint rounded p-1.5 text-gray-500"
                >
                    <Icon name="pencil" />
                </Link>
            </div>
        ),
    },
];

export default function Index() {
    const totalLoss = damages.reduce((sum, d) => sum + d.loss, 0);
    const summary = [
        { label: 'Jumlah pencatatan', value: damages.length },
        {
            label: 'Total unit rusak',
            value: damages.reduce((s, d) => s + d.quantity, 0),
        },
        { label: 'Total kerugian', value: totalLoss },
    ];

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Barang Rusak"
                description="Catat barang rusak yang mengurangi stok dan menjadi kerugian."
                actions={
                    <Link href={`${base}/baru`} className="btn-primary">
                        Barang rusak baru
                    </Link>
                }
            />

            <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                {summary.map((item) => (
                    <div key={item.label} className="rounded-md border border-line bg-surface p-4">
                        <p className="text-sm text-gray-500">{item.label}</p>
                        <p className="text-2xl font-semibold tabular-nums">{formatDecimal(item.value)}</p>
                    </div>
                ))}
            </div>

            <DataTable
                columns={columns}
                paginator={{
                    data: damages,
                    links: [],
                    from: 1,
                    to: damages.length,
                    total: damages.length,
                    per_page: 10,
                }}
                rowKey={(row) => row.id}
                searchPlaceholder="Cari referensi, SKU, atau penyebab…"
                exportName="barang-rusak"
            />
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
