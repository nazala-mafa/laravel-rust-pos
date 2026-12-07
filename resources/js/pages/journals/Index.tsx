import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Badge from '@/components/Badge';
import DataTable, { type Column } from '@/components/DataTable';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { debitOf, journalBase as base, journals, statusTone, type Journal } from '../accounting/data';

const columns: Column<Journal>[] = [
    { key: 'number', label: 'Nomor jurnal' },
    { key: 'date', label: 'Tanggal', filter: 'date' },
    { key: 'memo', label: 'Keterangan' },
    { key: 'source', label: 'Sumber', filter: 'select' },
    {
        key: 'debit',
        label: 'Total',
        value: debitOf,
        render: (row) => <span className="tabular-nums">{formatDecimal(debitOf(row))}</span>,
    },
    {
        key: 'status',
        label: 'Status',
        filter: 'select',
        render: (row) => <Badge tone={statusTone(row.status)}>{row.status}</Badge>,
    },
    {
        key: 'actions',
        label: '',
        fixed: true,
        render: (row) => (
            <div className="flex justify-end gap-1">
                <Link
                    href={`${base}/lihat?id=${row.id}`}
                    aria-label="Lihat"
                    title="Lihat"
                    className="hover-tint rounded p-1.5 text-gray-500"
                >
                    <Icon name="eye" />
                </Link>
            </div>
        ),
    },
];

export default function Index() {
    const posted = journals.filter((j) => j.status === 'Diposting');
    const summary = [
        { label: 'Jurnal diposting', value: posted.length },
        { label: 'Draft menunggu posting', value: journals.filter((j) => j.status === 'Draft').length },
        { label: 'Total debit = kredit', value: posted.reduce((n, j) => n + debitOf(j), 0) },
    ];

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Jurnal"
                description="Jurnal manual dan otomatis dari modul lain beserta status posting."
                actions={
                    <Link href={`${base}/baru`} className="btn-primary">
                        Jurnal manual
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
                    data: journals,
                    links: [],
                    from: 1,
                    to: journals.length,
                    total: journals.length,
                    per_page: 10,
                }}
                rowKey={(row) => row.id}
                searchPlaceholder="Cari nomor jurnal atau keterangan…"
                exportName="jurnal"
            />
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
