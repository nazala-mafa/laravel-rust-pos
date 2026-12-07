import type { ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { activeNames, channelStore, priceListStore, useMaster } from './store';

export default function SalesChannels() {
    const priceLists = activeNames(useMaster(priceListStore));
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
                initialRows={channelStore.get()}
                onChange={channelStore.set}
            />
        </div>
    );
}

SalesChannels.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
