import type { ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { activeNames, commissionRuleStore, salesRepStore, useMaster } from './store';

export default function CommissionRules() {
    const salesReps = activeNames(useMaster(salesRepStore));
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
                initialRows={commissionRuleStore.get()}
                onChange={commissionRuleStore.set}
            />
        </div>
    );
}

CommissionRules.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
