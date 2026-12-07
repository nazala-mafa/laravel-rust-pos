import type { ReactNode } from 'react';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import Form from './Form';

interface Props {
    user: { id: number; name: string; email: string };
}

export default function Edit({ user }: Props) {
    return (
        <div className="p-6">
            <PageHeader title={`Ubah ${user.name}`} description="Perbarui data akun pengguna ini." />
            <Form action={`/users/${user.id}`} method="put" user={user} submit="Simpan" />
        </div>
    );
}

Edit.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
