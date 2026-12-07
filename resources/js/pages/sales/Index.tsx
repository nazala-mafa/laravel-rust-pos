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
    base,
    isOverdue,
    outstandingOf,
    sales as seedSales,
    statusOf,
    commissionOfSale,
    totalOf,
    type Sale,
    type SaleStatus,
} from './data';

const tone: Record<SaleStatus, 'teal' | 'amber' | 'gray'> = {
    Lunas: 'teal',
    Sebagian: 'amber',
    'Belum dibayar': 'gray',
    Draf: 'gray',
};

const columns = (onDelete: (sale: Sale) => void): Column<Sale>[] => [
    { key: 'number', label: 'Nomor' },
    { key: 'date', label: 'Tanggal', filter: 'date' },
    { key: 'customer', label: 'Pelanggan', filter: 'select' },
    { key: 'warehouse', label: 'Gudang', filter: 'select', hidden: true },
    { key: 'salesRep', label: 'Sales', filter: 'select', render: (row) => row.salesRep ?? '—' },
    { key: 'channel', label: 'Kanal', filter: 'select', render: (row) => row.channel ?? '—' },
    { key: 'dueDate', label: 'Jatuh tempo' },
    {
        key: 'total',
        label: 'Total',
        value: totalOf,
        render: (row) => <span className="tabular-nums">{formatDecimal(totalOf(row))}</span>,
    },
    {
        key: 'commission',
        label: 'Komisi',
        hidden: true,
        value: commissionOfSale,
        render: (row) => <span className="tabular-nums">{formatDecimal(commissionOfSale(row))}</span>,
    },
    {
        key: 'outstanding',
        label: 'Sisa tagihan',
        value: outstandingOf,
        render: (row) => <span className="tabular-nums">{formatDecimal(outstandingOf(row))}</span>,
    },
    {
        key: 'status',
        label: 'Status',
        value: statusOf,
        filter: 'select',
        render: (row) => (
            <span className="flex gap-1">
                <Badge tone={tone[statusOf(row)]}>{statusOf(row)}</Badge>
                {isOverdue(row) && <Badge tone="red">Jatuh tempo</Badge>}
            </span>
        ),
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
                {row.draft && (
                    <>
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
                    </>
                )}
            </div>
        ),
    },
];

// Hanya draf yang bisa diubah atau dihapus; faktur selesai sudah memposting jurnal dan stok.
export default function Index() {
    const [rows, setRows] = useState(seedSales);
    const [deleting, setDeleting] = useState<Sale | null>(null);

    const done = rows.filter((s) => !s.draft);
    const summary = [
        {
            label: 'Penjualan bulan ini',
            value: done.filter((s) => s.date >= '2026-12-01').reduce((n, s) => n + totalOf(s), 0),
        },
        { label: 'Belum dibayar', value: rows.reduce((n, s) => n + outstandingOf(s), 0) },
        { label: 'Faktur draf', value: rows.filter((s) => s.draft).length },
    ];

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Penjualan"
                description="Faktur penjualan dengan harga dari Price List, diskon, dan pajak."
                actions={
                    <Link href={`${base}/baru`} className="btn-primary">
                        Penjualan baru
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
                columns={columns(setDeleting)}
                paginator={{ data: rows, links: [], from: 1, to: rows.length, total: rows.length, per_page: 10 }}
                rowKey={(row) => row.id}
                searchPlaceholder="Cari nomor, pelanggan, atau status…"
                exportName="penjualan"
            />

            <ConfirmDialog
                open={deleting !== null}
                title="Hapus draf penjualan"
                onConfirm={() => {
                    setRows(rows.filter((row) => row.id !== deleting?.id));
                    setDeleting(null);
                    toast.success('Draf penjualan dihapus.');
                }}
                onClose={() => setDeleting(null)}
            >
                Yakin ingin menghapus <strong>{deleting?.number}</strong>? Tindakan ini tidak dapat dibatalkan.
            </ConfirmDialog>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
