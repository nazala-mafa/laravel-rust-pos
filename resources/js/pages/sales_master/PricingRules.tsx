import type { ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';

export default function PricingRules() {
    return (
        <div className="w-full p-6">
            <PageHeader
                title="Aturan Harga"
                description="Atur harga khusus berdasarkan volume, periode, atau kelompok pelanggan."
            />
            <MasterCrud
                noun="aturan harga"
                exportName="aturan-harga"
                fields={[
                    { name: 'name', label: 'Nama' },
                    { name: 'type', label: 'Jenis', type: 'select', options: ['Volume', 'Periode', 'Kelompok'] },
                    { name: 'condition', label: 'Syarat' },
                    { name: 'discount', label: 'Potongan', type: 'number', suffix: '%' },
                ]}
                initialRows={[
                    {
                        id: 1,
                        active: true,
                        name: 'Grosir 12+',
                        type: 'Volume',
                        condition: 'Beli minimal 12 pcs',
                        discount: 5,
                    },
                    {
                        id: 2,
                        active: true,
                        name: 'Promo Harbolnas',
                        type: 'Periode',
                        condition: '12 Des – 15 Des 2026',
                        discount: 10,
                    },
                    {
                        id: 3,
                        active: true,
                        name: 'Harga Reseller',
                        type: 'Kelompok',
                        condition: 'Kelompok Reseller',
                        discount: 8,
                    },
                    {
                        id: 4,
                        active: false,
                        name: 'Cuci Gudang 2025',
                        type: 'Periode',
                        condition: '1 – 31 Des 2025',
                        discount: 15,
                    },
                ]}
            />
        </div>
    );
}

PricingRules.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
