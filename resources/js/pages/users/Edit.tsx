import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';
import Form from './Form';

interface Props {
    user: { id: number; name: string; email: string };
}

export default function Edit({ user }: Props) {
    return (
        <div className="p-6">
            <h1 className="mb-4 text-2xl font-semibold">Ubah {user.name}</h1>
            <Form action={`/users/${user.id}`} method="put" user={user} submit="Simpan" />
        </div>
    );
}

Edit.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
