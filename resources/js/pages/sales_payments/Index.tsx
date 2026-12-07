import { useState, type ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';
import Tabs from '@/components/Tabs';

import AuthLayout from '../../layouts/AuthLayout';
import { DAMAGED, paymentMethodStore, RESTOCK, returnReasonStore } from '../sales_master/store';

const tabs = ['Metode Pembayaran', 'Alasan Retur'];

export default function Index() {
    const [tab, setTab] = useState(tabs[0]);

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Pembayaran dan Retur"
                description="Kelola metode pembayaran dan alasan retur penjualan."
            />

            <Tabs tabs={tabs} active={tab} onChange={setTab} />

            {tab === tabs[0] ? (
                <MasterCrud
                    key={tab}
                    noun="metode pembayaran"
                    exportName="metode-pembayaran"
                    fields={[
                        { name: 'name', label: 'Nama' },
                        { name: 'kind', label: 'Jenis', type: 'select', options: ['Kas', 'Bank'] },
                        { name: 'account', label: 'Akun COA' },
                    ]}
                    initialRows={paymentMethodStore.get()}
                    onChange={paymentMethodStore.set}
                />
            ) : (
                <MasterCrud
                    key={tab}
                    noun="alasan retur"
                    exportName="alasan-retur"
                    fields={[
                        { name: 'name', label: 'Nama' },
                        {
                            name: 'restock',
                            label: 'Stok',
                            type: 'select',
                            options: [RESTOCK, DAMAGED],
                        },
                    ]}
                    initialRows={returnReasonStore.get()}
                    onChange={returnReasonStore.set}
                />
            )}
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
