import type { ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';

export default function SalesReps() {
    return (
        <div className="w-full p-6">
            <PageHeader title="Sales Representative" description="Kelola daftar salesperson dan wilayahnya." />
            <MasterCrud
                noun="sales representative"
                exportName="sales-representative"
                fields={[
                    { name: 'name', label: 'Nama' },
                    { name: 'phone', label: 'Telepon' },
                    { name: 'area', label: 'Wilayah' },
                ]}
                initialRows={[
                    { id: 1, active: true, name: 'Andi Pratama', phone: '0812-1111-2222', area: 'Bandung' },
                    { id: 2, active: true, name: 'Rina Wulandari', phone: '0813-3333-4444', area: 'Jakarta' },
                    { id: 3, active: true, name: 'Dedi Kurniawan', phone: '0857-5555-6666', area: 'Surabaya' },
                ]}
            />
        </div>
    );
}

SalesReps.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
