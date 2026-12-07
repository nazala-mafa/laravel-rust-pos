import type { ReactNode } from 'react';

import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import Form from './Form';

export default function Create() {
    return (
        <div className="p-6">
            <PageHeader title="Pemasok baru" description="Tambahkan pemasok beserta kategori dan tempo bayarnya." />
            <Form success="Pemasok ditambahkan." />
        </div>
    );
}

Create.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
