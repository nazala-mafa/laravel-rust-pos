import DataTable, { type Column } from '@/components/DataTable';
import DateRangePicker, { type DateRange } from '@/components/DateRangePicker';
import PageHeader from '@/components/PageHeader';
import Icon from '@/components/Icon';
import { formatDecimal } from '@/lib/number';
import { Link } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';

// Pratinjau UI dengan data contoh; belum terhubung ke stock_movements.
type Kind = 'Masuk' | 'Keluar' | 'Penyesuaian';

interface Movement {
    id: number;
    date: string;
    time: string;
    reference: string;
    kind: Kind;
    note: string;
    quantity: number;
    balance: number;
}

const movementsAsc: Movement[] = [
    {
        id: 1,
        date: '2026-12-01',
        time: '08:00',
        reference: 'SALDO-AWAL',
        kind: 'Penyesuaian',
        note: 'Saldo awal periode',
        quantity: 100,
        balance: 100,
    },
    {
        id: 2,
        date: '2026-12-02',
        time: '10:15',
        reference: 'PO-0012',
        kind: 'Masuk',
        note: 'Pembelian dari PT Sandang Jaya',
        quantity: 50,
        balance: 150,
    },
    {
        id: 3,
        date: '2026-12-03',
        time: '13:40',
        reference: 'SO-0087',
        kind: 'Keluar',
        note: 'Penjualan ke Toko Maju',
        quantity: -20,
        balance: 130,
    },
    {
        id: 4,
        date: '2026-12-04',
        time: '15:05',
        reference: 'SO-0091',
        kind: 'Keluar',
        note: 'Penjualan ke Budi',
        quantity: -8,
        balance: 122,
    },
    {
        id: 5,
        date: '2026-12-05',
        time: '16:30',
        reference: 'ADJ-0003',
        kind: 'Penyesuaian',
        note: 'Koreksi barang rusak',
        quantity: -2,
        balance: 120,
    },
];

// SKU dan gudang datang dari baris Saldo Stok yang dipilih.
const sku = 'KPS-001-M · Kaos Polos M';
const warehouse = 'Gudang Utama';

// Default urutan: tanggal, waktu, lalu id, terbaru di atas.
const movements = [...movementsAsc].sort(
    (a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time) || b.id - a.id,
);

const kindStyle: Record<Kind, string> = {
    Masuk: 'bg-teal-50 text-teal-800',
    Keluar: 'bg-red-50 text-red-600',
    Penyesuaian: 'bg-gray-100 text-gray-700',
};

export default function StockMovements() {
    const [range, setRange] = useState<DateRange>({
        from: '2026-12-01',
        to: '2026-12-07',
    });
    const totalIn = movements
        .filter((m) => m.quantity > 0 && m.reference !== 'SALDO-AWAL')
        .reduce((sum, m) => sum + m.quantity, 0);
    const totalOut = movements.filter((m) => m.quantity < 0).reduce((sum, m) => sum - m.quantity, 0);

    const columns: Column<Movement>[] = [
        {
            key: 'date',
            label: 'Tanggal',
            value: (row) => `${row.date} ${row.time}`,
            render: (row) => `${row.date} ${row.time}`,
        },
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
        { label: 'Saldo akhir', value: movements[0].balance },
    ];

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Pergerakan Stok"
                description={`Riwayat pergerakan ${sku} di ${warehouse}.`}
                actions={
                    <Link
                        href="/app/persediaan/saldo-stok"
                        className="inline-flex items-center gap-1 text-sm text-gray-600 hover:underline"
                    >
                        <Icon name="chevronLeft" /> Kembali ke Saldo Stok
                    </Link>
                }
            />

            <div className="mb-4 flex flex-wrap items-end gap-3">
                <div className="flex flex-col gap-1 text-sm">
                    Periode
                    <DateRangePicker value={range} onChange={setRange} />
                </div>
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
                exportName="pergerakan-stok"
            />
        </div>
    );
}

StockMovements.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
