import type { ReactNode } from 'react';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import Form from './Form';

export default function Create() {
    return (
        <div className="p-6">
            <PageHeader title="Pengguna baru" description="Tambahkan akun pengguna baru ke aplikasi." />
            <Form action="/users" method="post" submit="Buat" />
        </div>
    );
}

Create.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
