import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import DataTable, { type Column } from '@/components/DataTable';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { journalBase } from '../accounting/data';
import { auditTrail, type AuditEntry } from '../reports/data';

const columns: Column<AuditEntry>[] = [
    { key: 'time', label: 'Waktu' },
    { key: 'user', label: 'Pengguna', filter: 'select' },
    { key: 'action', label: 'Aksi', filter: 'select' },
    { key: 'target', label: 'Objek' },
    {
        key: 'actions',
        label: '',
        fixed: true,
        render: (row) =>
            row.journalId ? (
                <div className="flex justify-end">
                    <Link
                        href={`${journalBase}/lihat?id=${row.journalId}`}
                        aria-label="Telusur ke jurnal"
                        title="Telusur ke jurnal"
                        className="hover-tint rounded p-1.5 text-gray-500"
                    >
                        <Icon name="eye" />
                    </Link>
                </div>
            ) : null,
    },
];

export default function Index() {
    const rows = [...auditTrail].sort((a, b) => b.time.localeCompare(a.time));

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Audit Trail"
                description="Catatan siapa melakukan apa dan kapan; jurnal bisa ditelusur ke sumbernya."
            />
            <DataTable
                columns={columns}
                paginator={{ data: rows, links: [], from: 1, to: rows.length, total: rows.length, per_page: 10 }}
                rowKey={(row) => row.id}
                searchPlaceholder="Cari pengguna atau objek…"
                exportName="audit-trail"
            />
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
