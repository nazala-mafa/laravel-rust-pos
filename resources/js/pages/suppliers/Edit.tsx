import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { suppliers } from '../purchases/data';
import Form from './Form';

export default function Edit() {
    const id = Number(new URL(usePage().url, 'http://x').searchParams.get('id'));
    const supplier = suppliers.find((s) => s.id === id) ?? suppliers[0];

    return (
        <div className="p-6">
            <PageHeader title={`Ubah ${supplier.name}`} description="Perbarui data pemasok dan tempo bayarnya." />
            <Form key={supplier.id} supplier={supplier} success="Pemasok diperbarui." />
        </div>
    );
}

Edit.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
