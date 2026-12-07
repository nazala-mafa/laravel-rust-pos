import { Link } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';

import Badge from '@/components/Badge';
import ConfirmDialog from '@/components/ConfirmDialog';
import DataTable, { type Column } from '@/components/DataTable';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { refundOf, returnReasons, saleByNumber, saleReturns as seedReturns, type SaleReturn } from '../sales/data';

export const base = '/app/penjualan/retur-penjualan';

const restocks = (row: SaleReturn) => returnReasons().find((r) => r.name === row.reason)?.restock ?? true;

const columns = (onDelete: (ret: SaleReturn) => void): Column<SaleReturn>[] => [
    { key: 'number', label: 'Nomor' },
    { key: 'date', label: 'Tanggal', filter: 'date' },
    { key: 'sale', label: 'Faktur' },
    { key: 'customer', label: 'Pelanggan', filter: 'select', value: (row) => saleByNumber(row.sale).customer },
    { key: 'reason', label: 'Alasan', filter: 'select' },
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
    {
        key: 'actions',
        label: '',
        fixed: true,
        render: (row) => (
            <div className="flex justify-end gap-1">
                <Link
                    href={`${base}/ubah?id=${row.id}`}
                    aria-label="Ubah"
                    title="Ubah"
                    className="hover-tint rounded p-1.5 text-gray-500"
                >
                    <Icon name="pencil" />
                </Link>
                <button
                    type="button"
                    onClick={() => onDelete(row)}
                    aria-label="Hapus"
                    title="Hapus"
                    className="hover-tint rounded p-1.5 text-red-600"
                >
                    <Icon name="trash" />
                </button>
            </div>
        ),
    },
];

export default function Index() {
    const [rows, setRows] = useState(seedReturns);
    const [deleting, setDeleting] = useState<SaleReturn | null>(null);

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
                columns={columns(setDeleting)}
                paginator={{
                    data: rows,
                    links: [],
                    from: 1,
                    to: rows.length,
                    total: rows.length,
                    per_page: 10,
                }}
                rowKey={(row) => row.id}
                searchPlaceholder="Cari nomor, faktur, atau alasan…"
                exportName="retur-penjualan"
            />

            <ConfirmDialog
                open={deleting !== null}
                title="Hapus retur"
                onConfirm={() => {
                    setRows(rows.filter((row) => row.id !== deleting?.id));
                    setDeleting(null);
                    toast.success('Retur dihapus.');
                }}
                onClose={() => setDeleting(null)}
            >
                Yakin ingin menghapus <strong>{deleting?.number}</strong>? Tindakan ini tidak dapat dibatalkan.
            </ConfirmDialog>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
