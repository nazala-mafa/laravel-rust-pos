import type { ReactNode } from 'react';

import Badge from '@/components/Badge';
import DataTable, { type Column } from '@/components/DataTable';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { customers } from '../customers/data';
import { creditScoreOf, outstandingOf, sales, today } from '../sales/data';

interface Row {
    id: number;
    customer: string;
    current: number;
    d30: number;
    d60: number;
    over: number;
    total: number;
    creditLimit: number;
}

const days = (from: string, to: string) => Math.floor((Date.parse(to) - Date.parse(from)) / 86400000);

// Umur piutang dihitung dari jatuh tempo faktur terhadap hari ini.
const rows: Row[] = customers.flatMap((customer) => {
    const row: Row = {
        id: customer.id,
        customer: customer.name,
        current: 0,
        d30: 0,
        d60: 0,
        over: 0,
        total: 0,
        creditLimit: customer.creditLimit,
    };
    for (const sale of sales.filter((s) => s.customer === customer.name)) {
        const amount = outstandingOf(sale);
        if (amount <= 0) continue;
        const late = days(sale.dueDate, today);
        row[late <= 0 ? 'current' : late <= 30 ? 'd30' : late <= 60 ? 'd60' : 'over'] += amount;
        row.total += amount;
    }
    return row.total > 0 ? [row] : [];
});

const money = (key: keyof Row): Column<Row> => ({
    key,
    label: '',
    render: (row) => <span className="tabular-nums">{formatDecimal(row[key] as number)}</span>,
});

const columns: Column<Row>[] = [
    { key: 'customer', label: 'Pelanggan' },
    { ...money('current'), label: 'Belum jatuh tempo' },
    { ...money('d30'), label: 'Lewat 1–30 hari' },
    { ...money('d60'), label: 'Lewat 31–60 hari' },
    { ...money('over'), label: 'Lewat > 60 hari' },
    { ...money('total'), label: 'Total piutang' },
    {
        key: 'creditLimit',
        label: 'Credit Limit',
        render: (row) => <span className="tabular-nums">{row.creditLimit ? formatDecimal(row.creditLimit) : '—'}</span>,
    },
    {
        key: 'risk',
        label: 'Risiko kredit',
        filter: 'select',
        value: (row) => String(creditScoreOf(row.customer)?.risk ?? ''),
        render: (row) => {
            const score = creditScoreOf(row.customer);
            if (!score) return '—';
            return (
                <Badge tone={score.risk === 'Tinggi' ? 'red' : score.risk === 'Sedang' ? 'amber' : 'teal'}>
                    {String(score.risk)} · {Number(score.score)}
                </Badge>
            );
        },
    },
    {
        key: 'status',
        label: 'Status',
        value: (row) => (row.creditLimit > 0 && row.total > row.creditLimit ? 'Melebihi limit' : 'Aman'),
        render: (row) =>
            row.creditLimit > 0 && row.total > row.creditLimit ? (
                <Badge tone="red">Melebihi limit</Badge>
            ) : (
                <Badge tone="teal">Aman</Badge>
            ),
    },
];

export default function Index() {
    const summary = [
        { label: 'Total piutang', value: rows.reduce((n, r) => n + r.total, 0) },
        { label: 'Lewat jatuh tempo', value: rows.reduce((n, r) => n + r.d30 + r.d60 + r.over, 0) },
        {
            label: 'Pelanggan melebihi limit',
            value: rows.filter((r) => r.creditLimit > 0 && r.total > r.creditLimit).length,
        },
    ];

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Piutang"
                description="Piutang per pelanggan menurut umur, dengan peringatan Credit Limit."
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
                paginator={{ data: rows, links: [], from: 1, to: rows.length, total: rows.length, per_page: 10 }}
                rowKey={(row) => row.id}
                searchPlaceholder="Cari pelanggan…"
                exportName="piutang"
            />
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
