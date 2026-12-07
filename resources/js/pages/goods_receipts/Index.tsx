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
import {
    goodsReceipts as seed,
    invoiceOfReceipt,
    receiptBase as base,
    receiptTotal,
    type GoodsReceipt,
} from '../purchases/data';

const columns = (onDelete: (row: GoodsReceipt) => void): Column<GoodsReceipt>[] => [
    { key: 'number', label: 'Nomor' },
    { key: 'date', label: 'Tanggal', filter: 'date' },
    { key: 'supplier', label: 'Pemasok', filter: 'select' },
    { key: 'warehouse', label: 'Gudang', filter: 'select' },
    {
        key: 'reference',
        label: 'Surat jalan',
        render: (row) => row.reference || '—',
    },
    {
        key: 'qty',
        label: 'Jumlah barang',
        value: (row) => row.lines.reduce((n, l) => n + l.qty, 0),
        render: (row) => (
            <span className="tabular-nums">{formatDecimal(row.lines.reduce((n, l) => n + l.qty, 0))}</span>
        ),
    },
    {
        key: 'extraCost',
        label: 'Biaya masuk',
        hidden: true,
        render: (row) => <span className="tabular-nums">{formatDecimal(row.extraCost)}</span>,
    },
    {
        key: 'total',
        label: 'Nilai persediaan',
        value: receiptTotal,
        render: (row) => <span className="tabular-nums">{formatDecimal(receiptTotal(row))}</span>,
    },
    {
        key: 'invoice',
        label: 'Faktur',
        filter: 'select',
        value: (row) => (invoiceOfReceipt(row.number) ? 'Sudah difaktur' : 'Belum difaktur'),
        render: (row) =>
            invoiceOfReceipt(row.number) ? (
                <Badge tone="teal">Sudah difaktur</Badge>
            ) : (
                <Badge tone="amber">Belum difaktur</Badge>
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
    const [rows, setRows] = useState(seed);
    const [deleting, setDeleting] = useState<GoodsReceipt | null>(null);

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Penerimaan Barang"
                description="Catat barang masuk dari pemasok; stok gudang bertambah sebesar jumlah diterima."
                actions={
                    <Link href={`${base}/baru`} className="btn-primary">
                        Penerimaan baru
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
                searchPlaceholder="Cari nomor, pemasok, atau surat jalan…"
                exportName="penerimaan-barang"
            />

            <ConfirmDialog
                open={deleting !== null}
                title="Hapus penerimaan"
                onConfirm={() => {
                    setRows(rows.filter((row) => row.id !== deleting?.id));
                    setDeleting(null);
                    toast.success('Penerimaan dihapus.');
                }}
                onClose={() => setDeleting(null)}
            >
                Yakin ingin menghapus <strong>{deleting?.number}</strong>? Stok yang bertambah akan dikembalikan.
            </ConfirmDialog>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
