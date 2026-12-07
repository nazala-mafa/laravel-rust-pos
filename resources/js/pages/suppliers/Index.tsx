import { Link } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';

import Badge from '@/components/Badge';
import DataTable, { type Column } from '@/components/DataTable';
import Icon from '@/components/Icon';
import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';
import Tabs from '@/components/Tabs';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import {
    outstandingOf,
    supplierBase as base,
    supplierCategoryStore,
    supplierInvoices,
    suppliers,
    type Supplier,
} from '../purchases/data';

const payableOf = (supplier: Supplier) =>
    supplierInvoices.filter((i) => i.supplier === supplier.name).reduce((n, i) => n + outstandingOf(i), 0);

const columns: Column<Supplier>[] = [
    { key: 'code', label: 'Kode' },
    { key: 'name', label: 'Nama' },
    { key: 'category', label: 'Kategori', filter: 'select' },
    { key: 'term', label: 'Tempo bayar', filter: 'select' },
    { key: 'phone', label: 'Telepon', hidden: true },
    { key: 'email', label: 'Email', hidden: true },
    {
        key: 'payable',
        label: 'Utang',
        value: payableOf,
        render: (row) => <span className="tabular-nums">{formatDecimal(payableOf(row))}</span>,
    },
    {
        key: 'active',
        label: 'Status',
        value: (row) => (row.active ? 'Aktif' : 'Nonaktif'),
        render: (row) => <Badge tone={row.active ? 'teal' : 'gray'}>{row.active ? 'Aktif' : 'Nonaktif'}</Badge>,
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
            </div>
        ),
    },
];

const tabs = ['Pemasok', 'Kategori Pemasok'];

export default function Index() {
    const [tab, setTab] = useState(tabs[0]);

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Pemasok"
                description="Kelola daftar pemasok, kategori, dan tempo bayar bawaannya."
                actions={
                    <Link href={`${base}/baru`} className="btn-primary">
                        Pemasok baru
                    </Link>
                }
            />

            <Tabs tabs={tabs} active={tab} onChange={setTab} />

            {tab === tabs[0] ? (
                <DataTable
                    columns={columns}
                    paginator={{
                        data: suppliers,
                        links: [],
                        from: 1,
                        to: suppliers.length,
                        total: suppliers.length,
                        per_page: 10,
                    }}
                    rowKey={(row) => row.id}
                    searchPlaceholder="Cari kode, nama, atau kategori…"
                    exportName="pemasok"
                />
            ) : (
                <MasterCrud
                    key={tab}
                    noun="kategori pemasok"
                    exportName="kategori-pemasok"
                    fields={[{ name: 'name', label: 'Nama kategori' }]}
                    initialRows={supplierCategoryStore.get()}
                    onChange={supplierCategoryStore.set}
                />
            )}
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
