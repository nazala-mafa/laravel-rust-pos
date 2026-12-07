import type { ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { customerNames } from './data';
import { customerAddressStore } from './store';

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
                initialRows={customerAddressStore.get()}
                onChange={customerAddressStore.set}
            />
        </div>
    );
}

CustomerAddresses.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
