import type { ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { priceLists } from './data';

export default function SalesChannels() {
    return (
        <div className="w-full p-6">
            <PageHeader
                title="Kanal Penjualan"
                description="Kelola kanal penjualan seperti toko, online, dan grosir."
            />
            <MasterCrud
                noun="kanal"
                exportName="kanal-penjualan"
                fields={[
                    { name: 'name', label: 'Nama' },
                    { name: 'kind', label: 'Jenis', type: 'select', options: ['Toko', 'Online', 'Grosir'] },
                    { name: 'priceList', label: 'Price List', type: 'select', options: priceLists },
                ]}
                initialRows={[
                    { id: 1, active: true, name: 'Toko Utama', kind: 'Toko', priceList: 'Harga Eceran' },
                    { id: 2, active: true, name: 'Tokopedia', kind: 'Online', priceList: 'Harga Eceran' },
                    { id: 3, active: true, name: 'Penjualan Grosir', kind: 'Grosir', priceList: 'Harga Grosir' },
                ]}
            />
        </div>
    );
}

SalesChannels.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
