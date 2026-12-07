import type { ReactNode } from 'react';

import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import Form from './Form';

export default function Create() {
    return (
        <div className="p-6">
            <PageHeader
                title="Pelanggan baru"
                description="Tambahkan pelanggan beserta kelompok, tempo bayar, dan Credit Limit."
            />
            <Form success="Pelanggan ditambahkan." submit="Simpan" />
        </div>
    );
}

Create.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
