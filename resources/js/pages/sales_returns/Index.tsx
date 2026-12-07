import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Badge from '@/components/Badge';
import DataTable, { type Column } from '@/components/DataTable';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { refundOf, returnReasons, saleByNumber, saleReturns, type SaleReturn } from '../sales/data';

export const base = '/app/penjualan/retur-penjualan';

const restocks = (row: SaleReturn) => returnReasons.find((r) => r.name === row.reason)?.restock ?? true;

const columns: Column<SaleReturn>[] = [
    { key: 'number', label: 'Nomor' },
    { key: 'date', label: 'Tanggal' },
    { key: 'sale', label: 'Faktur' },
    { key: 'customer', label: 'Pelanggan', value: (row) => saleByNumber(row.sale).customer },
    { key: 'reason', label: 'Alasan' },
    { key: 'sku', label: 'SKU' },
    { key: 'qty', label: 'Jumlah', render: (row) => <span className="tabular-nums">{formatDecimal(row.qty)}</span> },
    {
        key: 'refund',
        label: 'Nilai retur',
        value: refundOf,
        render: (row) => <span className="tabular-nums">{formatDecimal(refundOf(row))}</span>,
    },
    {
        key: 'stock',
        label: 'Stok',
        value: (row) => (restocks(row) ? 'Kembali ke stok' : 'Barang rusak'),
        render: (row) => (
            <Badge tone={restocks(row) ? 'teal' : 'red'}>{restocks(row) ? 'Kembali ke stok' : 'Barang rusak'}</Badge>
        ),
    },
];

export default function Index() {
    return (
        <div className="w-full p-6">
            <PageHeader
                title="Retur Penjualan"
                description="Catat barang yang dikembalikan pelanggan beserta alasannya."
                actions={
                    <Link href={`${base}/baru`} className="btn-primary">
                        Retur baru
                    </Link>
                }
            />
            <DataTable
                columns={columns}
                paginator={{
                    data: saleReturns,
                    links: [],
                    from: 1,
                    to: saleReturns.length,
                    total: saleReturns.length,
                    per_page: 10,
                }}
                rowKey={(row) => row.id}
                searchPlaceholder="Cari nomor, faktur, atau alasan…"
                exportName="retur-penjualan"
            />
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
