import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';
import Form from './Form';

interface Props {
    categories: { id: number; name: string }[];
    units: { id: number; name: string }[];
}

export default function Create({ categories, units }: Props) {
    return (
        <div className="p-6">
            <h1 className="mb-4 text-2xl font-semibold">Produk baru</h1>
            <Form action="/products" method="post" categories={categories} units={units} submit="Buat" />
        </div>
    );
}

Create.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
