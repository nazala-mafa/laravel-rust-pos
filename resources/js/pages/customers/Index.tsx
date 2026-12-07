import { Link } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';

import DataTable, { type Column } from '@/components/DataTable';
import Icon from '@/components/Icon';
import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';
import Tabs from '@/components/Tabs';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { segmentMembers, segmentsOf } from '../sales/data';
import {
    activeNames,
    customerGroupStore,
    loyaltyStore,
    priceListStore,
    SEGMENT_METRICS,
    segmentStore,
    useMaster,
} from '../sales_master/store';
import { base, customers, type Customer } from './data';

const columns: Column<Customer>[] = [
    { key: 'code', label: 'Kode' },
    { key: 'name', label: 'Nama' },
    { key: 'group', label: 'Kelompok', filter: 'select' },
    { key: 'term', label: 'Tempo bayar', filter: 'select' },
    { key: 'loyalty', label: 'Loyalti', filter: 'select', hidden: true, render: (row) => row.loyalty || '—' },
    {
        key: 'points',
        label: 'Poin',
        hidden: true,
        render: (row) => <span className="tabular-nums">{formatDecimal(row.points)}</span>,
    },
    {
        key: 'segments',
        label: 'Segmen',
        value: (row) => segmentsOf(row.name).join(', '),
        render: (row) => segmentsOf(row.name).join(', ') || '—',
    },
    {
        key: 'creditLimit',
        label: 'Credit Limit',
        render: (row) => <span className="tabular-nums">{row.creditLimit ? formatDecimal(row.creditLimit) : '—'}</span>,
    },
    {
        key: 'receivable',
        label: 'Piutang',
        render: (row) => {
            const over = row.creditLimit > 0 && row.receivable > row.creditLimit;
            return (
                <span
                    className={`tabular-nums ${over ? 'font-medium text-red-600' : ''}`}
                    title={over ? 'Melebihi Credit Limit' : undefined}
                >
                    {formatDecimal(row.receivable)}
                </span>
            );
        },
    },
    {
        key: 'active',
        label: 'Status',
        value: (row) => (row.active ? 'Aktif' : 'Nonaktif'),
        render: (row) => (
            <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    row.active ? 'bg-teal-50 text-teal-800' : 'bg-gray-100 text-gray-500'
                }`}
            >
                {row.active ? 'Aktif' : 'Nonaktif'}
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

const tabs = ['Pelanggan', 'Kelompok Pelanggan', 'Segmen', 'Program Loyalti'];

export default function Index() {
    const priceLists = useMaster(priceListStore);
    const [tab, setTab] = useState(tabs[0]);

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Pelanggan"
                description="Kelola pelanggan, kelompok, segmen, program loyalti, dan Credit Limit."
                actions={
                    <Link href={`${base}/baru`} className="btn-primary">
                        Pelanggan baru
                    </Link>
                }
            />

            <Tabs tabs={tabs} active={tab} onChange={setTab} />

            {tab === tabs[0] ? (
                <DataTable
                    columns={columns}
                    paginator={{
                        data: customers,
                        links: [],
                        from: 1,
                        to: customers.length,
                        total: customers.length,
                        per_page: 10,
                    }}
                    rowKey={(row) => row.id}
                    searchPlaceholder="Cari kode, nama, atau kelompok…"
                    exportName="pelanggan"
                />
            ) : tab === tabs[1] ? (
                <MasterCrud
                    key={tab}
                    noun="kelompok"
                    exportName="kelompok-pelanggan"
                    fields={[
                        { name: 'name', label: 'Nama kelompok' },
                        {
                            name: 'priceList',
                            label: 'Price List',
                            type: 'select',
                            options: activeNames(priceLists),
                        },
                    ]}
                    initialRows={customerGroupStore.get()}
                    onChange={customerGroupStore.set}
                />
            ) : tab === tabs[2] ? (
                <MasterCrud
                    key={tab}
                    noun="segmen"
                    exportName="segmentasi-pelanggan"
                    fields={[
                        { name: 'name', label: 'Nama' },
                        { name: 'metric', label: 'Ukuran', type: 'select', options: SEGMENT_METRICS },
                        { name: 'threshold', label: 'Batas', type: 'number' },
                        { name: 'members', label: 'Jumlah pelanggan', type: 'number', compute: segmentMembers },
                    ]}
                    initialRows={segmentStore.get()}
                    onChange={segmentStore.set}
                />
            ) : (
                <MasterCrud
                    key={tab}
                    noun="program loyalti"
                    exportName="program-loyalti"
                    fields={[
                        { name: 'name', label: 'Nama program' },
                        { name: 'spend', label: 'Belanja per 1 poin', type: 'number' },
                        { name: 'redeem', label: 'Nilai tukar 1 poin', type: 'number' },
                    ]}
                    initialRows={loyaltyStore.get()}
                    onChange={loyaltyStore.set}
                />
            )}
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
