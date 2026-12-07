import { useState, type ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';
import Tabs from '@/components/Tabs';

import AuthLayout from '../../layouts/AuthLayout';
import { priceListStore, taxStore, termStore } from '../sales_master/store';

const tabs = ['Price List', 'Pajak Penjualan', 'Tempo Bayar'];

export default function Index() {
    const [tab, setTab] = useState(tabs[0]);

    return (
        <div className="w-full p-6">
            <PageHeader title="Harga dan Pajak" description="Kelola Price List, pajak penjualan, dan tempo bayar." />

            <Tabs tabs={tabs} active={tab} onChange={setTab} />

            {tab === 'Price List' && (
                <MasterCrud
                    key={tab}
                    noun="price list"
                    exportName="price-list"
                    fields={[
                        { name: 'name', label: 'Nama' },
                        { name: 'validFrom', label: 'Berlaku mulai', type: 'text' },
                        { name: 'items', label: 'Jumlah item', type: 'number' },
                        { name: 'discount', label: 'Potongan dari harga dasar', type: 'number', suffix: '%' },
                    ]}
                    initialRows={priceListStore.get()}
                    onChange={priceListStore.set}
                />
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
