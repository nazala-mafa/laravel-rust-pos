import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { customers } from './data';
import Form from './Form';

export default function Edit() {
    const id = Number(new URL(usePage().url, 'http://x').searchParams.get('id'));
    const customer = customers.find((c) => c.id === id) ?? customers[0];

    return (
        <div className="p-6">
            <PageHeader
                title={`Ubah ${customer.name}`}
                description="Perbarui data pelanggan, tempo bayar, dan Credit Limit."
            />
            <Form key={customer.id} customer={customer} success="Pelanggan diperbarui." submit="Simpan" />
        </div>
    );
}

Edit.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
