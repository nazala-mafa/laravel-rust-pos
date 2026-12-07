import type { ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { customerNames } from './data';

export default function CustomerAddresses() {
    return (
        <div className="w-full p-6">
            <PageHeader title="Alamat Pelanggan" description="Kelola banyak alamat tagih dan kirim per pelanggan." />
            <MasterCrud
                noun="alamat"
                exportName="alamat-pelanggan"
                fields={[
                    { name: 'customer', label: 'Pelanggan', type: 'select', options: customerNames },
                    { name: 'label', label: 'Label' },
                    { name: 'kind', label: 'Jenis', type: 'select', options: ['Tagih', 'Kirim'] },
                    { name: 'address', label: 'Alamat' },
                ]}
                initialRows={[
                    {
                        id: 1,
                        active: true,
                        customer: 'Toko Maju Jaya',
                        label: 'Kantor',
                        kind: 'Tagih',
                        address: 'Jl. Asia Afrika No. 88, Bandung',
                    },
                    {
                        id: 2,
                        active: true,
                        customer: 'Toko Maju Jaya',
                        label: 'Gudang',
                        kind: 'Kirim',
                        address: 'Jl. Soekarno-Hatta No. 10, Bandung',
                    },
                    {
                        id: 3,
                        active: true,
                        customer: 'CV Sumber Rejeki',
                        label: 'Pusat',
                        kind: 'Tagih',
                        address: 'Jl. Gatot Subroto Km 4, Tangerang',
                    },
                ]}
            />
        </div>
    );
}

CustomerAddresses.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
