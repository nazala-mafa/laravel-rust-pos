import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import DataTable, { type Column } from '@/components/DataTable';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { payments, saleByNumber, type Payment } from '../sales/data';

export const base = '/app/penjualan/pembayaran';

const columns: Column<Payment>[] = [
    { key: 'number', label: 'Nomor' },
    { key: 'date', label: 'Tanggal', filter: 'date' },
    { key: 'sale', label: 'Faktur' },
    { key: 'customer', label: 'Pelanggan', filter: 'select', value: (row) => saleByNumber(row.sale).customer },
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
                title="Pembayaran"
                description="Catat pembayaran dari pelanggan untuk faktur penjualan."
                actions={
                    <Link href={`${base}/baru`} className="btn-primary">
                        Pembayaran baru
                    </Link>
                }
            />
            <DataTable
                columns={columns}
                paginator={{
                    data: payments,
                    links: [],
                    from: 1,
                    to: payments.length,
                    total: payments.length,
                    per_page: 10,
                }}
                rowKey={(row) => row.id}
                searchPlaceholder="Cari nomor, faktur, atau pelanggan…"
                exportName="pembayaran"
            />
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
