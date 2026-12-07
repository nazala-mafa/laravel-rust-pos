import { useState, type ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';
import Tabs from '@/components/Tabs';

import AuthLayout from '../../layouts/AuthLayout';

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
                    ]}
                    initialRows={[
                        { id: 1, active: true, name: 'Harga Eceran', validFrom: '2026-01-01', items: 128 },
                        { id: 2, active: true, name: 'Harga Reseller', validFrom: '2026-01-01', items: 128 },
                        { id: 3, active: true, name: 'Harga Grosir', validFrom: '2026-03-01', items: 96 },
                        { id: 4, active: false, name: 'Promo Akhir Tahun 2025', validFrom: '2025-12-01', items: 40 },
                    ]}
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
                    initialRows={[
                        { id: 1, active: true, name: 'PPN', rate: 11, mode: 'Belum termasuk pajak' },
                        { id: 2, active: true, name: 'PPN Termasuk', rate: 11, mode: 'Sudah termasuk pajak' },
                        { id: 3, active: true, name: 'Bebas Pajak', rate: 0, mode: 'Belum termasuk pajak' },
                    ]}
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
                    initialRows={[
                        { id: 1, active: true, name: 'Tunai', days: 0 },
                        { id: 2, active: true, name: 'Net 7', days: 7 },
                        { id: 3, active: true, name: 'Net 14', days: 14 },
                        { id: 4, active: true, name: 'Net 30', days: 30 },
                    ]}
                />
            )}
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
