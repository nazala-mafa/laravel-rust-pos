import type { ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { activeNames, customerGroupStore, NO_GROUP, pricingRuleStore, useMaster } from './store';

export default function PricingRules() {
    const groups = [NO_GROUP, ...activeNames(useMaster(customerGroupStore))];
    return (
        <div className="w-full p-6">
            <PageHeader
                title="Aturan Harga"
                description="Potongan otomatis per baris: isi kolom sesuai jenis aturan; yang terbesar dipakai."
            />
            <MasterCrud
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
        </div>
    );
}

PricingRules.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
