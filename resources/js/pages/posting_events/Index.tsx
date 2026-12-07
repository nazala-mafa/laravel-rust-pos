import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';

import Badge from '@/components/Badge';
import DataTable, { type Column } from '@/components/DataTable';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { postingEvents, statusTone, type PostingEvent } from '../accounting/data';

// Pratinjau: proses ulang langsung dianggap berhasil, belum memanggil posting engine.
export default function Index() {
    const [rows, setRows] = useState(postingEvents);

    const retry = (row: PostingEvent) => {
        setRows(rows.map((r) => (r.id === row.id ? { ...r, status: 'Berhasil', reason: undefined } : r)));
        toast.success(`Peristiwa ${row.ref} diproses ulang.`);
    };

    const columns: Column<PostingEvent>[] = [
        { key: 'date', label: 'Tanggal', filter: 'date' },
        { key: 'event', label: 'Peristiwa', filter: 'select' },
        { key: 'ref', label: 'Dokumen' },
        { key: 'module', label: 'Modul', filter: 'select' },
        {
            key: 'status',
            label: 'Status',
            filter: 'select',
            render: (row) => <Badge tone={statusTone(row.status)}>{row.status}</Badge>,
        },
        {
            key: 'result',
            label: 'Hasil',
            value: (row) => row.journal ?? row.reason ?? '',
            render: (row) =>
                row.reason ? <span className="text-sm text-red-600">{row.reason}</span> : (row.journal ?? '—'),
        },
        {
            key: 'actions',
            label: '',
            fixed: true,
            render: (row) =>
                row.status === 'Gagal' ? (
                    <div className="flex justify-end">
                        <button type="button" onClick={() => retry(row)} className="control">
                            Proses ulang
                        </button>
                    </div>
                ) : null,
        },
    ];

    const failed = rows.filter((r) => r.status === 'Gagal').length;

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Peristiwa Posting"
                description="Peristiwa bisnis dari modul operasional yang dikirim ke posting engine untuk dijurnal."
            />
            <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                {[
                    { label: 'Berhasil', value: rows.filter((r) => r.status === 'Berhasil').length },
                    { label: 'Menunggu', value: rows.filter((r) => r.status === 'Menunggu').length },
                    { label: 'Gagal', value: failed },
                ].map((item) => (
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
                searchPlaceholder="Cari dokumen atau peristiwa…"
                exportName="peristiwa-posting"
            />
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
