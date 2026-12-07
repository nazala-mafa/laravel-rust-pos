import type { ReactNode } from 'react';

import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import Form from './Form';

export default function Create() {
    return (
        <div className="p-6">
            <PageHeader
                title="Barang rusak baru"
                description="Catat barang yang rusak sehingga stok berkurang dan kerugian terjurnal."
            />
            <Form success="Barang rusak dicatat." submit="Simpan" />
        </div>
    );
}

Create.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
