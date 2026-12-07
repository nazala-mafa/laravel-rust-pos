import type { ReactNode } from 'react';

import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import Form from './Form';

export default function Create() {
    return (
        <div className="p-6">
            <PageHeader
                title="Penyesuaian stok baru"
                description="Catat penambahan atau pengurangan stok di luar pembelian dan penjualan."
            />
            <Form success="Penyesuaian stok dicatat." submit="Simpan" />
        </div>
    );
}

Create.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
