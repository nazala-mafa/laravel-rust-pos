import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import DataTable, { type Column } from '@/components/DataTable';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { invoiceByNumber, paymentBase as base, supplierPayments, type SupplierPayment } from '../purchases/data';

const columns: Column<SupplierPayment>[] = [
    { key: 'number', label: 'Nomor' },
    { key: 'date', label: 'Tanggal', filter: 'date' },
    { key: 'invoice', label: 'Faktur pemasok' },
    {
        key: 'supplier',
        label: 'Pemasok',
        filter: 'select',
        value: (row) => invoiceByNumber(row.invoice).supplier,
    },
    { key: 'method', label: 'Metode', filter: 'select' },
    {
        key: 'amount',
        label: 'Jumlah',
        render: (row) => <span className="tabular-nums">{formatDecimal(row.amount)}</span>,
    },
];

export default function Index() {
    return (
        <div className="w-full p-6">
            <PageHeader
                title="Pembayaran Pemasok"
                description="Catat pembayaran ke pemasok untuk faktur yang belum lunas."
                actions={
                    <Link href={`${base}/baru`} className="btn-primary">
                        Pembayaran baru
                    </Link>
                }
            />
            <DataTable
                columns={columns}
                paginator={{
                    data: supplierPayments,
                    links: [],
                    from: 1,
                    to: supplierPayments.length,
                    total: supplierPayments.length,
                    per_page: 10,
                }}
                rowKey={(row) => row.id}
                searchPlaceholder="Cari nomor, faktur, atau pemasok…"
                exportName="pembayaran-pemasok"
            />
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
