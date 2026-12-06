import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';
import Form from './Form';

interface Props {
    user: { id: number; name: string; email: string };
}

export default function Edit({ user }: Props) {
    return (
        <div className="mx-auto max-w-xl p-6">
            <h1 className="mb-4 text-2xl font-semibold">Edit {user.name}</h1>
            <Form action={`/users/${user.id}`} method="put" user={user} submit="Save" />
        </div>
    );
}

Edit.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
