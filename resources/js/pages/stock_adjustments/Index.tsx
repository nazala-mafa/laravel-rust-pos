import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import DataTable, { type Column } from '@/components/DataTable';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { adjustments, base, type Adjustment } from './data';

const columns: Column<Adjustment>[] = [
    { key: 'date', label: 'Tanggal' },
    { key: 'reference', label: 'Referensi' },
    { key: 'sku', label: 'SKU' },
    { key: 'warehouse', label: 'Gudang' },
    {
        key: 'quantity',
        label: 'Jumlah',
        value: (row) => (row.direction === 'Tambah (+)' ? row.quantity : -row.quantity),
        render: (row) => {
            const minus = row.direction !== 'Tambah (+)';
            return (
                <span className={`tabular-nums ${minus ? 'text-red-600' : 'text-teal-800'}`}>
                    {minus ? '-' : '+'}
                    {formatDecimal(row.quantity)}
                </span>
            );
        },
    },
    {
        key: 'unitCost',
        label: 'Biaya satuan',
        value: (row) => row.unitCost ?? 0,
        render: (row) => (
            <span className="tabular-nums">{row.unitCost === null ? '-' : formatDecimal(row.unitCost)}</span>
        ),
    },
    { key: 'reason', label: 'Alasan' },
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
    return (
        <div className="w-full p-6">
            <PageHeader
                title="Penyesuaian Stok"
                description="Catat penambahan atau pengurangan stok di luar pembelian dan penjualan."
                actions={
                    <Link href={`${base}/baru`} className="btn-primary">
                        Penyesuaian baru
                    </Link>
                }
            />
            <DataTable
                columns={columns}
                paginator={{
                    data: adjustments,
                    links: [],
                    from: 1,
                    to: adjustments.length,
                    total: adjustments.length,
                    per_page: 10,
                }}
                rowKey={(row) => row.id}
                searchPlaceholder="Cari referensi, SKU, atau alasan…"
                exportName="penyesuaian-stok"
            />
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
