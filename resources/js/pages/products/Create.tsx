import type { ReactNode } from 'react';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import Form from './Form';

interface Props {
    categories: { id: number; name: string }[];
    units: { id: number; name: string }[];
}

export default function Create({ categories, units }: Props) {
    return (
        <div className="p-6">
            <PageHeader title="Produk baru" description="Isi data produk, SKU, harga, dan stok awal." />
            <Form action="/products" method="post" categories={categories} units={units} submit="Buat" />
        </div>
    );
}

Create.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
