import type { ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { discountTypeStore } from './store';

export default function DiscountTypes() {
    return (
        <div className="w-full p-6">
            <PageHeader
                title="Jenis Diskon"
                description="Diskon faktur: persen dari subtotal, atau potongan nominal/promo sekali per faktur."
            />
            <MasterCrud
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
        </div>
    );
}

DiscountTypes.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
