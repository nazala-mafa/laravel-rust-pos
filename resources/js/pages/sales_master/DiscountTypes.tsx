import type { ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';

export default function DiscountTypes() {
    return (
        <div className="w-full p-6">
            <PageHeader
                title="Jenis Diskon"
                description="Tentukan jenis diskon penjualan: persen, nominal, atau promo."
            />
            <MasterCrud
                noun="jenis diskon"
                exportName="jenis-diskon"
                fields={[
                    { name: 'name', label: 'Nama' },
                    { name: 'kind', label: 'Jenis', type: 'select', options: ['Persen', 'Nominal', 'Promo'] },
                    { name: 'value', label: 'Nilai', type: 'number' },
                ]}
                initialRows={[
                    { id: 1, active: true, name: 'Diskon Member', kind: 'Persen', value: 5 },
                    { id: 2, active: true, name: 'Potongan Langsung', kind: 'Nominal', value: 10000 },
                    { id: 3, active: true, name: 'Promo Gratis Ongkir', kind: 'Promo', value: 15000 },
                ]}
            />
        </div>
    );
}

DiscountTypes.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
