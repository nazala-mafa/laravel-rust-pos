import type { ReactNode } from 'react';

import Badge from '@/components/Badge';
import DataTable, { type Column } from '@/components/DataTable';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { outstandingOf, supplierInvoices, suppliers, today } from '../purchases/data';

interface Row {
    id: number;
    supplier: string;
    current: number;
    d30: number;
    d60: number;
    over: number;
    total: number;
}

const days = (from: string, to: string) => Math.floor((Date.parse(to) - Date.parse(from)) / 86400000);

// Umur utang dihitung dari jatuh tempo faktur terhadap hari ini.
const rows: Row[] = suppliers.flatMap((supplier) => {
    const row: Row = {
        id: supplier.id,
        supplier: supplier.name,
        current: 0,
        d30: 0,
        d60: 0,
        over: 0,
        total: 0,
    };
    for (const invoice of supplierInvoices.filter((i) => i.supplier === supplier.name)) {
        const amount = outstandingOf(invoice);
        if (amount <= 0) continue;
        const late = days(invoice.dueDate, today);
        row[late <= 0 ? 'current' : late <= 30 ? 'd30' : late <= 60 ? 'd60' : 'over'] += amount;
        row.total += amount;
    }
    return row.total > 0 ? [row] : [];
});

const money = (key: keyof Row, label: string): Column<Row> => ({
    key,
    label,
    render: (row) => <span className="tabular-nums">{formatDecimal(row[key] as number)}</span>,
});

const columns: Column<Row>[] = [
    { key: 'supplier', label: 'Pemasok' },
    money('current', 'Belum jatuh tempo'),
    money('d30', 'Lewat 1–30 hari'),
    money('d60', 'Lewat 31–60 hari'),
    money('over', 'Lewat > 60 hari'),
    money('total', 'Total utang'),
    {
        key: 'status',
        label: 'Status',
        value: (row) => (row.d30 + row.d60 + row.over > 0 ? 'Ada yang lewat tempo' : 'Lancar'),
        render: (row) =>
            row.d30 + row.d60 + row.over > 0 ? (
                <Badge tone="red">Ada yang lewat tempo</Badge>
            ) : (
                <Badge tone="teal">Lancar</Badge>
            ),
    },
];

export default function Index() {
    const summary = [
        { label: 'Total utang', value: rows.reduce((n, r) => n + r.total, 0) },
        {
            label: 'Lewat jatuh tempo',
            value: rows.reduce((n, r) => n + r.d30 + r.d60 + r.over, 0),
        },
        { label: 'Pemasok berutang', value: rows.length },
    ];

    return (
        <div className="w-full p-6">
            <PageHeader title="Utang" description="Utang per pemasok menurut umur, dihitung dari jatuh tempo faktur." />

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
                    data: rows,
                    links: [],
                    from: 1,
                    to: rows.length,
                    total: rows.length,
                    per_page: 10,
                }}
                rowKey={(row) => row.id}
                searchPlaceholder="Cari pemasok…"
                exportName="utang"
            />
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
