import { useState, type ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';
import Tabs from '@/components/Tabs';

import AuthLayout from '../../layouts/AuthLayout';
import { activeNames, commissionRuleStore, salesRepStore, useMaster } from './store';

const tabs = ['Salesperson', 'Aturan Komisi'];

export default function SalesReps() {
    const [tab, setTab] = useState(tabs[0]);
    const salesReps = activeNames(useMaster(salesRepStore));
    return (
        <div className="w-full p-6">
            <PageHeader
                title="Sales Representative"
                description="Kelola salesperson, wilayahnya, dan aturan komisi berdasarkan omzet atau laba kotor."
            />
            <Tabs tabs={tabs} active={tab} onChange={setTab} />
            {tab === tabs[0] ? (
                <MasterCrud
                    key={tab}
                    noun="sales representative"
                    exportName="sales-representative"
                    fields={[
                        { name: 'name', label: 'Nama' },
                        { name: 'phone', label: 'Telepon', type: 'tel' },
                        { name: 'area', label: 'Wilayah' },
                    ]}
                    initialRows={salesRepStore.get()}
                    onChange={salesRepStore.set}
                />
            ) : (
                <MasterCrud
                    key={tab}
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
            )}
        </div>
    );
}

SalesReps.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
