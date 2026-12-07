import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';
import Form from './Form';

export default function Create() {
    return (
        <div className="p-6">
            <h1 className="mb-4 text-2xl font-semibold">Pengguna baru</h1>
            <Form action="/users" method="post" submit="Buat" />
        </div>
    );
}

Create.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
