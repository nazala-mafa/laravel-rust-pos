import type { ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { segmentMembers } from '../sales/data';
import { SEGMENT_METRICS, segmentStore } from './store';

export default function CustomerSegments() {
    return (
        <div className="w-full p-6">
            <PageHeader
                title="Segmentasi Pelanggan"
                description="Segmen otomatis dari riwayat penjualan; jumlah pelanggan dihitung langsung."
            />
            <MasterCrud
                noun="segmen"
                exportName="segmentasi-pelanggan"
                fields={[
                    { name: 'name', label: 'Nama' },
                    { name: 'metric', label: 'Ukuran', type: 'select', options: SEGMENT_METRICS },
                    { name: 'threshold', label: 'Batas', type: 'number' },
                    { name: 'members', label: 'Jumlah pelanggan', type: 'number', compute: segmentMembers },
                ]}
                initialRows={segmentStore.get()}
                onChange={segmentStore.set}
            />
        </div>
    );
}

CustomerSegments.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
