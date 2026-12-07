import DataTable, { type Column } from '@/components/DataTable';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';
import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';

// Pratinjau UI dengan data contoh; belum terhubung ke stock_movements.
type Kind = 'Masuk' | 'Keluar' | 'Penyesuaian';

interface Movement {
    id: number;
    date: string;
    reference: string;
    kind: Kind;
    note: string;
    quantity: number;
    balance: number;
}

const movements: Movement[] = [
    {
        id: 1,
        date: '2026-12-01',
        reference: 'SALDO-AWAL',
        kind: 'Penyesuaian',
        note: 'Saldo awal periode',
        quantity: 100,
        balance: 100,
    },
    {
        id: 2,
        date: '2026-12-02',
        reference: 'PO-0012',
        kind: 'Masuk',
        note: 'Pembelian dari PT Sandang Jaya',
        quantity: 50,
        balance: 150,
    },
    {
        id: 3,
        date: '2026-12-03',
        reference: 'SO-0087',
        kind: 'Keluar',
        note: 'Penjualan ke Toko Maju',
        quantity: -20,
        balance: 130,
    },
    {
        id: 4,
        date: '2026-12-04',
        reference: 'SO-0091',
        kind: 'Keluar',
        note: 'Penjualan ke Budi',
        quantity: -8,
        balance: 122,
    },
    {
        id: 5,
        date: '2026-12-05',
        reference: 'ADJ-0003',
        kind: 'Penyesuaian',
        note: 'Koreksi barang rusak',
        quantity: -2,
        balance: 120,
    },
];

const skus = ['KPS-001-M · Kaos Polos M', 'JNS-014-32 · Celana Jeans 32', 'TAS-203 · Tas Ransel'];
const warehouses = ['Semua gudang', 'Gudang Utama', 'Gudang Cabang'];

const kindStyle: Record<Kind, string> = {
    Masuk: 'bg-teal-50 text-teal-800',
    Keluar: 'bg-red-50 text-red-600',
    Penyesuaian: 'bg-gray-100 text-gray-700',
};

export default function StockCard() {
    const totalIn = movements
        .filter((m) => m.quantity > 0 && m.reference !== 'SALDO-AWAL')
        .reduce((sum, m) => sum + m.quantity, 0);
    const totalOut = movements.filter((m) => m.quantity < 0).reduce((sum, m) => sum - m.quantity, 0);

    const columns: Column<Movement>[] = [
        { key: 'date', label: 'Tanggal' },
        { key: 'reference', label: 'Referensi' },
        {
            key: 'kind',
            label: 'Jenis',
            render: (row) => (
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${kindStyle[row.kind]}`}>
                    {row.kind}
                </span>
            ),
        },
        { key: 'note', label: 'Keterangan' },
        {
            key: 'quantity',
            label: 'Jumlah',
            render: (row) => (
                <span className={`tabular-nums ${row.quantity < 0 ? 'text-red-600' : 'text-teal-800'}`}>
                    {row.quantity > 0 ? '+' : ''}
                    {formatDecimal(row.quantity)}
                </span>
            ),
        },
        {
            key: 'balance',
            label: 'Saldo',
            render: (row) => <span className="font-medium tabular-nums">{formatDecimal(row.balance)}</span>,
        },
    ];

    const summary = [
        { label: 'Saldo awal', value: 100 },
        { label: 'Total masuk', value: totalIn },
        { label: 'Total keluar', value: totalOut },
        { label: 'Saldo akhir', value: movements[movements.length - 1].balance },
    ];

    return (
        <div className="w-full p-6">
            <PageHeader title="Kartu Stok" description="Riwayat pergerakan stok per SKU." />

            <div className="mb-4 flex flex-wrap items-end gap-3">
                <label className="flex flex-col gap-1 text-sm">
                    SKU
                    <select className="control min-w-64">
                        {skus.map((sku) => (
                            <option key={sku}>{sku}</option>
                        ))}
                    </select>
                </label>
                <label className="flex flex-col gap-1 text-sm">
                    Gudang
                    <select className="control">
                        {warehouses.map((warehouse) => (
                            <option key={warehouse}>{warehouse}</option>
                        ))}
                    </select>
                </label>
                <label className="flex flex-col gap-1 text-sm">
                    Dari tanggal
                    <input type="date" defaultValue="2026-12-01" className="control" />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                    Sampai tanggal
                    <input type="date" defaultValue="2026-12-07" className="control" />
                </label>
                <button type="button" className="btn-primary">
                    Terapkan
                </button>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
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
                    data: movements,
                    links: [],
                    from: 1,
                    to: movements.length,
                    total: movements.length,
                    per_page: 10,
                }}
                rowKey={(row) => row.id}
                searchPlaceholder="Cari referensi atau keterangan…"
                exportName="kartu-stok"
            />
        </div>
    );
}

StockCard.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
