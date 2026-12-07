import type { ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { salesRepStore } from './store';

export default function SalesReps() {
    return (
        <div className="w-full p-6">
            <PageHeader title="Sales Representative" description="Kelola daftar salesperson dan wilayahnya." />
            <MasterCrud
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
        </div>
    );
}

SalesReps.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
