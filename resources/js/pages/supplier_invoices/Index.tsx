import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Badge from '@/components/Badge';
import DataTable, { type Column } from '@/components/DataTable';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import {
    invoiceBase as base,
    invoiceTotal,
    isOverdue,
    outstandingOf,
    paidOf,
    statusOf,
    supplierInvoices,
    type SupplierInvoice,
} from '../purchases/data';

const money = (key: string, label: string, value: (row: SupplierInvoice) => number): Column<SupplierInvoice> => ({
    key,
    label,
    value,
    render: (row) => <span className="tabular-nums">{formatDecimal(value(row))}</span>,
});

const columns: Column<SupplierInvoice>[] = [
    { key: 'number', label: 'Nomor faktur' },
    { key: 'date', label: 'Tanggal', filter: 'date' },
    { key: 'dueDate', label: 'Jatuh tempo' },
    { key: 'supplier', label: 'Pemasok', filter: 'select' },
    { key: 'receipt', label: 'Penerimaan' },
    money('total', 'Total', invoiceTotal),
    money('paid', 'Dibayar', paidOf),
    money('outstanding', 'Sisa tagihan', outstandingOf),
    {
        key: 'status',
        label: 'Status',
        filter: 'select',
        value: statusOf,
        render: (row) => {
            const status = statusOf(row);
            return (
                <span className="flex gap-1">
                    <Badge tone={status === 'Lunas' ? 'teal' : status === 'Sebagian' ? 'amber' : 'gray'}>
                        {status}
                    </Badge>
                    {isOverdue(row) && <Badge tone="red">Jatuh tempo</Badge>}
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
    return (
        <div className="w-full p-6">
            <PageHeader
                title="Faktur Pemasok"
                description="Catat faktur dari pemasok berdasarkan penerimaan barang; faktur menambah utang."
                actions={
                    <Link href={`${base}/baru`} className="btn-primary">
                        Faktur baru
                    </Link>
                }
            />
            <DataTable
                columns={columns}
                paginator={{
                    data: supplierInvoices,
                    links: [],
                    from: 1,
                    to: supplierInvoices.length,
                    total: supplierInvoices.length,
                    per_page: 10,
                }}
                rowKey={(row) => row.id}
                searchPlaceholder="Cari nomor faktur, pemasok, atau penerimaan…"
                exportName="faktur-pemasok"
            />
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
