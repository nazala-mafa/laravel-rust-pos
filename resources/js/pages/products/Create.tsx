import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';
import Form from './Form';

interface Props {
    categories: { id: number; name: string }[];
}

export default function Create({ categories }: Props) {
    return (
        <div className="mx-auto max-w-xl p-6">
            <h1 className="mb-4 text-2xl font-semibold">New product</h1>
            <Form action="/products" method="post" categories={categories} submit="Create" />
        </div>
    );
}

Create.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
