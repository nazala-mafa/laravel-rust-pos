import type { ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { salesReps } from './data';

export default function CommissionRules() {
    return (
        <div className="w-full p-6">
            <PageHeader
                title="Aturan Komisi"
                description="Atur komisi salesperson berdasarkan omzet atau laba kotor."
            />
            <MasterCrud
                noun="aturan komisi"
                exportName="aturan-komisi"
                fields={[
                    { name: 'name', label: 'Nama' },
                    { name: 'rep', label: 'Sales', type: 'select', options: salesReps },
                    { name: 'basis', label: 'Dasar', type: 'select', options: ['Omzet', 'Laba kotor'] },
                    { name: 'rate', label: 'Tarif', type: 'number', suffix: '%' },
                ]}
                initialRows={[
                    { id: 1, active: true, name: 'Komisi Andi', rep: 'Andi Pratama', basis: 'Omzet', rate: 2 },
                    { id: 2, active: true, name: 'Komisi Rina', rep: 'Rina Wulandari', basis: 'Laba kotor', rate: 10 },
                    { id: 3, active: true, name: 'Komisi Dedi', rep: 'Dedi Kurniawan', basis: 'Omzet', rate: 1.5 },
                ]}
            />
        </div>
    );
}

CommissionRules.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
