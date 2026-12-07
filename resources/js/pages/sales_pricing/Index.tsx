import { useState, type ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';
import Tabs from '@/components/Tabs';

import AuthLayout from '../../layouts/AuthLayout';
import {
    activeNames,
    customerGroupStore,
    discountTypeStore,
    NO_GROUP,
    priceListStore,
    pricingRuleStore,
    taxStore,
    termStore,
    useMaster,
} from '../sales_master/store';

const tabs = ['Price List', 'Aturan Harga', 'Jenis Diskon', 'Pajak Penjualan', 'Tempo Bayar'];

export default function Index() {
    const [tab, setTab] = useState(tabs[0]);
    const groups = [NO_GROUP, ...activeNames(useMaster(customerGroupStore))];

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Harga dan Pajak"
                description="Kelola Price List, aturan harga, jenis diskon, pajak penjualan, dan tempo bayar."
            />

            <Tabs tabs={tabs} active={tab} onChange={setTab} />

            {tab === 'Price List' && (
                <MasterCrud
                    key={tab}
                    noun="price list"
                    exportName="price-list"
                    fields={[
                        { name: 'name', label: 'Nama' },
                        { name: 'validFrom', label: 'Berlaku mulai', type: 'date' },
                        { name: 'items', label: 'Jumlah item', type: 'number' },
                        { name: 'discount', label: 'Potongan dari harga dasar', type: 'number', suffix: '%' },
                    ]}
                    initialRows={priceListStore.get()}
                    onChange={priceListStore.set}
                />
            )}
            {tab === 'Aturan Harga' && (
                <MasterCrud
                    key={tab}
                    noun="aturan harga"
                    exportName="aturan-harga"
                    fields={[
                        { name: 'name', label: 'Nama' },
                        { name: 'type', label: 'Jenis', type: 'select', options: ['Volume', 'Periode', 'Kelompok'] },
                        { name: 'minQty', label: 'Minimal jumlah (Volume)', type: 'number' },
                        { name: 'validFrom', label: 'Berlaku mulai (Periode)', type: 'date', optional: true },
                        { name: 'validTo', label: 'Berlaku sampai (Periode)', type: 'date', optional: true },
                        { name: 'group', label: 'Kelompok (Kelompok)', type: 'select', options: groups },
                        { name: 'discount', label: 'Potongan', type: 'number', suffix: '%' },
                    ]}
                    initialRows={pricingRuleStore.get()}
                    onChange={pricingRuleStore.set}
                />
            )}
            {tab === 'Jenis Diskon' && (
                <MasterCrud
                    key={tab}
                    noun="jenis diskon"
                    exportName="jenis-diskon"
                    fields={[
                        { name: 'name', label: 'Nama' },
                        { name: 'kind', label: 'Jenis', type: 'select', options: ['Persen', 'Nominal', 'Promo'] },
                        { name: 'value', label: 'Nilai', type: 'number' },
                    ]}
                    initialRows={discountTypeStore.get()}
                    onChange={discountTypeStore.set}
                />
            )}
            {tab === 'Aturan Harga' && (
                <>
                    <p className="mb-3 text-sm text-gray-500">
                        Potongan otomatis per baris: isi kolom sesuai jenis aturan; yang terbesar dipakai.
                    </p>
                    <MasterCrud
                        key={tab}
                        noun="aturan harga"
                        exportName="aturan-harga"
                        fields={[
                            { name: 'name', label: 'Nama' },
                            {
                                name: 'type',
                                label: 'Jenis',
                                type: 'select',
                                options: ['Volume', 'Periode', 'Kelompok'],
                            },
                            { name: 'minQty', label: 'Minimal jumlah (Volume)', type: 'number' },
                            { name: 'validFrom', label: 'Berlaku mulai (Periode)', type: 'date', optional: true },
                            { name: 'validTo', label: 'Berlaku sampai (Periode)', type: 'date', optional: true },
                            { name: 'group', label: 'Kelompok (Kelompok)', type: 'select', options: groups },
                            { name: 'discount', label: 'Potongan', type: 'number', suffix: '%' },
                        ]}
                        initialRows={pricingRuleStore.get()}
                        onChange={pricingRuleStore.set}
                    />
                </>
            )}
            {tab === 'Jenis Diskon' && (
                <>
                    <p className="mb-3 text-sm text-gray-500">
                        Diskon faktur: persen dari subtotal, atau potongan nominal/promo sekali per faktur.
                    </p>
                    <MasterCrud
                        key={tab}
                        noun="jenis diskon"
                        exportName="jenis-diskon"
                        fields={[
                            { name: 'name', label: 'Nama' },
                            { name: 'kind', label: 'Jenis', type: 'select', options: ['Persen', 'Nominal', 'Promo'] },
                            { name: 'value', label: 'Nilai', type: 'number' },
                        ]}
                        initialRows={discountTypeStore.get()}
                        onChange={discountTypeStore.set}
                    />
                </>
            )}
            {tab === 'Pajak Penjualan' && (
                <MasterCrud
                    key={tab}
                    noun="pajak"
                    exportName="pajak-penjualan"
                    fields={[
                        { name: 'name', label: 'Nama' },
                        { name: 'rate', label: 'Tarif', type: 'number', suffix: '%' },
                        {
                            name: 'mode',
                            label: 'Harga',
                            type: 'select',
                            options: ['Belum termasuk pajak', 'Sudah termasuk pajak'],
                        },
                    ]}
                    initialRows={taxStore.get()}
                    onChange={taxStore.set}
                />
            )}
            {tab === 'Tempo Bayar' && (
                <MasterCrud
                    key={tab}
                    noun="tempo bayar"
                    exportName="tempo-bayar"
                    fields={[
                        { name: 'name', label: 'Nama' },
                        { name: 'days', label: 'Jatuh tempo', type: 'number', suffix: ' hari' },
                    ]}
                    initialRows={termStore.get()}
                    onChange={termStore.set}
                />
            )}
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
