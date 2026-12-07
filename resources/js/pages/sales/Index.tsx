import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Badge from '@/components/Badge';
import DataTable, { type Column } from '@/components/DataTable';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { base, isOverdue, outstandingOf, sales, statusOf, totalOf, type Sale, type SaleStatus } from './data';

const tone: Record<SaleStatus, 'teal' | 'amber' | 'gray'> = {
    Lunas: 'teal',
    Sebagian: 'amber',
    'Belum dibayar': 'gray',
    Draf: 'gray',
};

const columns: Column<Sale>[] = [
    { key: 'number', label: 'Nomor' },
    { key: 'date', label: 'Tanggal' },
    { key: 'customer', label: 'Pelanggan' },
    { key: 'dueDate', label: 'Jatuh tempo' },
    {
        key: 'total',
        label: 'Total',
        value: totalOf,
        render: (row) => <span className="tabular-nums">{formatDecimal(totalOf(row))}</span>,
    },
    {
        key: 'outstanding',
        label: 'Sisa tagihan',
        value: outstandingOf,
        render: (row) => <span className="tabular-nums">{formatDecimal(outstandingOf(row))}</span>,
    },
    {
        key: 'status',
        label: 'Status',
        value: statusOf,
        render: (row) => (
            <span className="flex gap-1">
                <Badge tone={tone[statusOf(row)]}>{statusOf(row)}</Badge>
                {isOverdue(row) && <Badge tone="red">Jatuh tempo</Badge>}
            </span>
        ),
    },
    {
        key: 'actions',
        label: '',
        fixed: true,
        render: (row) => (
            <div className="flex justify-end">
                <Link
                    href={`${base}/lihat?id=${row.id}`}
                    className="hover-tint rounded px-2 py-1.5 text-sm text-gray-500"
                >
                    Lihat
                </Link>
            </div>
        ),
    },
];

export default function Index() {
    const done = sales.filter((s) => !s.draft);
    const summary = [
        {
            label: 'Penjualan bulan ini',
            value: done.filter((s) => s.date >= '2026-12-01').reduce((n, s) => n + totalOf(s), 0),
        },
        { label: 'Belum dibayar', value: sales.reduce((n, s) => n + outstandingOf(s), 0) },
        { label: 'Faktur draf', value: sales.filter((s) => s.draft).length },
    ];

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Penjualan"
                description="Faktur penjualan dengan harga dari Price List, diskon, dan pajak."
                actions={
                    <Link href={`${base}/baru`} className="btn-primary">
                        Penjualan baru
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
                paginator={{ data: sales, links: [], from: 1, to: sales.length, total: sales.length, per_page: 10 }}
                rowKey={(row) => row.id}
                searchPlaceholder="Cari nomor, pelanggan, atau status…"
                exportName="penjualan"
            />
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
