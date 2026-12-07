import DataTable, { type Column } from '@/components/DataTable';
import PageHeader from '@/components/PageHeader';
import Icon from '@/components/Icon';
import { formatDecimal } from '@/lib/number';
import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';

// Pratinjau UI dengan data contoh; belum terhubung ke ledger dan GL.
type Status = 'ok' | 'warning';

interface Check {
    title: string;
    detail: string;
    left: { label: string; value: number };
    right: { label: string; value: number };
    status: Status;
}

interface Difference {
    id: number;
    sku: string;
    product: string;
    warehouse: string;
    ledgerQty: number;
    balanceQty: number;
    balanceValue: number;
    glValue: number;
    cause: string;
}

const checks: Check[] = [
    {
        title: 'Ledger = Saldo stok',
        detail: 'Jumlah stock_movements sama dengan stock_balances.',
        left: { label: 'Ledger', value: 1248 },
        right: { label: 'Saldo', value: 1248 },
        status: 'ok',
    },
    {
        title: 'Nilai saldo = Akun Inventory GL',
        detail: 'Total nilai saldo sama dengan saldo akun persediaan di buku besar.',
        left: { label: 'Nilai saldo', value: 184350000 },
        right: { label: 'Saldo GL', value: 184200000 },
        status: 'warning',
    },
    {
        title: 'Revisi biaya tertutup',
        detail: 'Semua inventory.cost_revised sudah menutup selisih.',
        left: { label: 'Diterbitkan', value: 12 },
        right: { label: 'Tertutup', value: 11 },
        status: 'warning',
    },
];

const differences: Difference[] = [
    {
        id: 1,
        sku: 'KPS-001-M',
        product: 'Kaos Polos',
        warehouse: 'Gudang Utama',
        ledgerQty: 120,
        balanceQty: 120,
        balanceValue: 6150000,
        glValue: 6000000,
        cause: 'Revisi biaya belum diposting ke GL',
    },
    {
        id: 2,
        sku: 'JNS-014-32',
        product: 'Celana Jeans',
        warehouse: 'Gudang Utama',
        ledgerQty: 48,
        balanceQty: 48,
        balanceValue: 9600000,
        glValue: 9600000,
        cause: 'Sesuai',
    },
    {
        id: 3,
        sku: 'TAS-203',
        product: 'Tas Ransel',
        warehouse: 'Gudang Cabang',
        ledgerQty: 30,
        balanceQty: 30,
        balanceValue: 7500000,
        glValue: 7500000,
        cause: 'Sesuai',
    },
];

const gap = (row: Difference) => row.balanceValue - row.glValue;

const periods = ['Desember 2026', 'November 2026', 'Oktober 2026'];

function StatusBadge({ status }: { status: Status }) {
    return status === 'ok' ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-800">
            <Icon name="check" className="size-3" /> Sesuai
        </span>
    ) : (
        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-600">
            Ada selisih
        </span>
    );
}

export default function Reconciliation() {
    const columns: Column<Difference>[] = [
        { key: 'sku', label: 'SKU' },
        { key: 'product', label: 'Produk' },
        { key: 'warehouse', label: 'Gudang' },
        {
            key: 'balanceQty',
            label: 'Qty ledger / saldo',
            value: (row) => row.balanceQty,
            render: (row) => `${formatDecimal(row.ledgerQty)} / ${formatDecimal(row.balanceQty)}`,
        },
        {
            key: 'balanceValue',
            label: 'Nilai saldo',
            render: (row) => <span className="tabular-nums">{formatDecimal(row.balanceValue)}</span>,
        },
        {
            key: 'glValue',
            label: 'Nilai GL',
            render: (row) => <span className="tabular-nums">{formatDecimal(row.glValue)}</span>,
        },
        {
            key: 'gap',
            label: 'Selisih',
            value: gap,
            render: (row) => (
                <span className={`tabular-nums ${gap(row) === 0 ? 'text-gray-500' : 'font-medium text-red-600'}`}>
                    {formatDecimal(gap(row))}
                </span>
            ),
        },
        { key: 'cause', label: 'Penyebab' },
        {
            key: 'status',
            label: 'Status',
            value: (row) => (gap(row) === 0 ? 'Sesuai' : 'Ada selisih'),
            render: (row) => <StatusBadge status={gap(row) === 0 ? 'ok' : 'warning'} />,
        },
    ];

    const totalGap = differences.reduce((sum, row) => sum + gap(row), 0);

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Rekonsiliasi Persediaan"
                description="Selisih ledger, saldo, dan buku besar per periode."
                actions={
                    <>
                        <select aria-label="Periode" className="control">
                            {periods.map((period) => (
                                <option key={period}>{period}</option>
                            ))}
                        </select>
                        <button type="button" className="btn-primary">
                            Jalankan rekonsiliasi
                        </button>
                    </>
                }
            />

            <div className="mb-6 grid gap-4 md:grid-cols-3">
                {checks.map((check) => (
                    <div key={check.title} className="rounded-md border border-line bg-surface p-4">
                        <div className="mb-1 flex items-start justify-between gap-2">
                            <h2 className="font-medium">{check.title}</h2>
                            <StatusBadge status={check.status} />
                        </div>
                        <p className="mb-3 text-sm text-gray-500">{check.detail}</p>
                        <dl className="grid grid-cols-2 gap-2 text-sm">
                            {[check.left, check.right].map((side) => (
                                <div key={side.label}>
                                    <dt className="text-gray-500">{side.label}</dt>
                                    <dd className="text-lg font-semibold tabular-nums">{formatDecimal(side.value)}</dd>
                                </div>
                            ))}
                        </dl>
                        <p className="mt-3 border-t border-line pt-2 text-sm text-gray-500">
                            Selisih:{' '}
                            <span
                                className={`font-medium tabular-nums ${check.status === 'ok' ? 'text-gray-700' : 'text-red-600'}`}
                            >
                                {formatDecimal(check.left.value - check.right.value)}
                            </span>
                        </p>
                    </div>
                ))}
            </div>

            <div className="mb-2 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Rincian per SKU dan gudang</h2>
                <p className="text-sm text-gray-500">
                    Total selisih nilai: <span className="font-medium text-red-600">{formatDecimal(totalGap)}</span>
                </p>
            </div>

            <DataTable
                columns={columns}
                paginator={{
                    data: differences,
                    links: [],
                    from: 1,
                    to: differences.length,
                    total: differences.length,
                    per_page: 10,
                }}
                rowKey={(row) => row.id}
                searchPlaceholder="Cari SKU…"
                exportName="rekonsiliasi-persediaan"
            />
        </div>
    );
}

Reconciliation.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
