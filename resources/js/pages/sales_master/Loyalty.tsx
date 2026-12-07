import type { ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';

export default function Loyalty() {
    return (
        <div className="w-full p-6">
            <PageHeader title="Loyalti" description="Atur program poin dan penukaran untuk pelanggan." />
            <MasterCrud
                noun="program loyalti"
                exportName="program-loyalti"
                fields={[
                    { name: 'name', label: 'Nama program' },
                    { name: 'spend', label: 'Belanja per 1 poin', type: 'number' },
                    { name: 'redeem', label: 'Nilai tukar 1 poin', type: 'number' },
                ]}
                initialRows={[
                    { id: 1, active: true, name: 'Poin Reguler', spend: 10000, redeem: 500 },
                    { id: 2, active: true, name: 'Poin Member Gold', spend: 5000, redeem: 750 },
                ]}
            />
        </div>
    );
}

Loyalty.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
