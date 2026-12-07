import type { ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';

export default function CustomerSegments() {
    return (
        <div className="w-full p-6">
            <PageHeader
                title="Segmentasi Pelanggan"
                description="Kelompokkan pelanggan ke segmen untuk analitik penjualan."
            />
            <MasterCrud
                noun="segmen"
                exportName="segmentasi-pelanggan"
                fields={[
                    { name: 'name', label: 'Nama' },
                    { name: 'criteria', label: 'Kriteria' },
                    { name: 'members', label: 'Jumlah pelanggan', type: 'number' },
                ]}
                initialRows={[
                    {
                        id: 1,
                        active: true,
                        name: 'Pelanggan Setia',
                        criteria: 'Belanja ≥ 6 kali per tahun',
                        members: 42,
                    },
                    {
                        id: 2,
                        active: true,
                        name: 'Bernilai Tinggi',
                        criteria: 'Total belanja ≥ 50.000.000',
                        members: 9,
                    },
                    { id: 3, active: true, name: 'Tidak Aktif', criteria: 'Tanpa transaksi 90 hari', members: 17 },
                ]}
            />
        </div>
    );
}

CustomerSegments.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
