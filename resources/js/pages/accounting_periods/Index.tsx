import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';

import Badge from '@/components/Badge';
import ConfirmDialog from '@/components/ConfirmDialog';
import DataTable, { type Column } from '@/components/DataTable';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { periods as seed, statusTone, type Period } from '../accounting/data';

type Action = { period: Period; to: Period['status']; label: string; message: string };

// Pratinjau: status periode hanya berubah di state halaman.
export default function Index() {
    const [rows, setRows] = useState(seed);
    const [pending, setPending] = useState<Action | null>(null);

    const act = (period: Period, to: Period['status'], label: string, message: string): Action => ({
        period,
        to,
        label,
        message,
    });

    const apply = (action: Action) => {
        setRows(rows.map((r) => (r.id === action.period.id ? { ...r, status: action.to } : r)));
        toast.success(`${action.period.name}: ${action.label.toLowerCase()} berhasil.`);
        setPending(null);
    };

    const actionsOf = (period: Period): Action[] =>
        period.status === 'Terbuka'
            ? [
                  act(
                      period,
                      'Ditutup',
                      'Tutup',
                      'Jurnal baru di periode ini ditolak, tetapi periode masih bisa dibuka kembali.',
                  ),
              ]
            : period.status === 'Ditutup'
              ? [
                    act(period, 'Terbuka', 'Buka kembali', 'Periode kembali menerima jurnal.'),
                    act(period, 'Terkunci', 'Kunci', 'Periode dikunci permanen setelah laporan final.'),
                ]
              : [];

    const columns: Column<Period>[] = [
        { key: 'name', label: 'Periode' },
        { key: 'start', label: 'Mulai' },
        { key: 'end', label: 'Selesai' },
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
                    {actionsOf(row).map((a) => (
                        <button
                            key={a.label}
                            type="button"
                            onClick={() => (a.to === 'Terbuka' ? apply(a) : setPending(a))}
                            className="hover-tint rounded px-2 py-1.5 text-sm text-gray-500"
                        >
                            {a.label}
                        </button>
                    ))}
                </div>
            ),
        },
    ];

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Periode Akuntansi"
                description="Atur periode agar jurnal hanya bisa dibuat pada periode yang terbuka."
            />
            <DataTable
                columns={columns}
                paginator={{ data: rows, links: [], from: 1, to: rows.length, total: rows.length, per_page: 10 }}
                rowKey={(row) => row.id}
                searchPlaceholder="Cari periode…"
                exportName="periode-akuntansi"
            />
            <ConfirmDialog
                open={pending !== null}
                title={`${pending?.label} ${pending?.period.name ?? ''}`}
                confirmLabel={pending?.label}
                onClose={() => setPending(null)}
                onConfirm={() => pending && apply(pending)}
            >
                {pending?.message}
            </ConfirmDialog>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
