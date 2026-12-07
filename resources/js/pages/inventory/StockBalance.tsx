import DataTable, { type Column } from '@/components/DataTable';
import PageHeader from '@/components/PageHeader';
import SearchableSelect from '@/components/SearchableSelect';
import Icon from '@/components/Icon';
import { formatDecimal } from '@/lib/number';
import { Link } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';

// Pratinjau UI dengan data contoh; belum terhubung ke stock_balances.
type Status = 'Aman' | 'Menipis' | 'Habis' | 'Dihitung ulang';

interface Balance {
    id: number;
    sku: string;
    product: string;
    warehouse: string;
    unit: string;
    quantity: number;
    minimum: number;
    recalculating: boolean;
}

const balances: Balance[] = [
    {
        id: 1,
        sku: 'KPS-001-M',
        product: 'Kaos Polos M',
        warehouse: 'Gudang Utama',
        unit: 'pcs',
        quantity: 120,
        minimum: 30,
        recalculating: false,
    },
    {
        id: 2,
        sku: 'KPS-001-L',
        product: 'Kaos Polos L',
        warehouse: 'Gudang Utama',
        unit: 'pcs',
        quantity: 18,
        minimum: 30,
        recalculating: false,
    },
    {
        id: 3,
        sku: 'JNS-014-32',
        product: 'Celana Jeans 32',
        warehouse: 'Gudang Utama',
        unit: 'pcs',
        quantity: 45,
        minimum: 20,
        recalculating: true,
    },
    {
        id: 4,
        sku: 'JNS-014-32',
        product: 'Celana Jeans 32',
        warehouse: 'Gudang Cabang',
        unit: 'pcs',
        quantity: 12,
        minimum: 10,
        recalculating: false,
    },
    {
        id: 5,
        sku: 'TAS-203',
        product: 'Tas Ransel',
        warehouse: 'Gudang Cabang',
        unit: 'pcs',
        quantity: 0,
        minimum: 5,
        recalculating: false,
    },
    {
        id: 6,
        sku: 'KRD-500',
        product: 'Kardus 50x40',
        warehouse: 'Gudang Utama',
        unit: 'lembar',
        quantity: 1500.5,
        minimum: 200,
        recalculating: false,
    },
];

const warehouses = ['Semua gudang', 'Gudang Utama', 'Gudang Cabang'];
const statuses = ['Semua status', 'Aman', 'Menipis', 'Habis', 'Dihitung ulang'];

function statusOf(row: Balance): Status {
    if (row.recalculating) return 'Dihitung ulang';
    if (row.quantity <= 0) return 'Habis';
    if (row.quantity < row.minimum) return 'Menipis';
    return 'Aman';
}

const statusStyle: Record<Status, string> = {
    Aman: 'bg-teal-50 text-teal-800',
    Menipis: 'bg-amber-50 text-amber-700',
    Habis: 'bg-red-50 text-red-600',
    'Dihitung ulang': 'bg-gray-100 text-gray-700',
};

export default function StockBalance() {
    const [warehouse, setWarehouse] = useState(warehouses[0]);
    const [status, setStatus] = useState(statuses[0]);

    const rows = balances.filter(
        (row) =>
            (warehouse === warehouses[0] || row.warehouse === warehouse) &&
            (status === statuses[0] || statusOf(row) === status),
    );

    const columns: Column<Balance>[] = [
        { key: 'sku', label: 'SKU' },
        { key: 'product', label: 'Produk' },
        { key: 'warehouse', label: 'Gudang' },
        {
            key: 'quantity',
            label: 'Saldo',
            render: (row) => (
                <span className="font-medium tabular-nums">
                    {formatDecimal(row.quantity)} {row.unit}
                </span>
            ),
        },
        {
            key: 'minimum',
            label: 'Stok minimum',
            render: (row) => <span className="tabular-nums">{formatDecimal(row.minimum)}</span>,
        },
        {
            key: 'status',
            label: 'Status',
            render: (row) => {
                const value = statusOf(row);
                return (
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusStyle[value]}`}>
                        {value}
                    </span>
                );
            },
        },
        {
            key: 'actions',
            label: '',
            fixed: true,
            render: (row) => (
                <div className="flex justify-end gap-1">
                    <Link
                        href={`/app/persediaan/saldo-stok/pergerakan?sku=${encodeURIComponent(row.sku)}&gudang=${encodeURIComponent(row.warehouse)}`}
                        aria-label="Detail pergerakan"
                        title="Detail pergerakan"
                        className="hover-tint rounded p-1.5 text-gray-500"
                    >
                        <Icon name="eye" />
                    </Link>
                </div>
            ),
        },
    ];

    const summary = [
        { label: 'Total SKU', value: new Set(balances.map((b) => b.sku)).size },
        {
            label: 'Stok menipis',
            value: balances.filter((b) => statusOf(b) === 'Menipis').length,
        },
        {
            label: 'Stok habis',
            value: balances.filter((b) => statusOf(b) === 'Habis').length,
        },
        {
            label: 'Sedang dihitung ulang',
            value: balances.filter((b) => b.recalculating).length,
        },
    ];

    return (
        <div className="w-full p-6">
            <PageHeader title="Saldo Stok" description="Saldo stok saat ini per SKU dan gudang." />

            <div className="mb-4 flex flex-wrap items-end gap-3">
                <div className="flex flex-col gap-1 text-sm">
                    Gudang
                    <SearchableSelect options={warehouses} value={warehouse} onChange={setWarehouse} />
                </div>
                <div className="flex flex-col gap-1 text-sm">
                    Status
                    <SearchableSelect options={statuses} value={status} onChange={setStatus} />
                </div>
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
                    data: rows,
                    links: [],
                    from: rows.length ? 1 : 0,
                    to: rows.length,
                    total: rows.length,
                    per_page: 10,
                }}
                rowKey={(row) => row.id}
                searchPlaceholder="Cari SKU atau produk…"
                exportName="saldo-stok"
            />
        </div>
    );
}

StockBalance.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
