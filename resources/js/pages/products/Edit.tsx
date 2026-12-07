import type { ReactNode } from 'react';

import type { Sku, Unit } from '@/components/SkuRepeater';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import Form from './Form';

interface Props {
    product: {
        id: number;
        name: string;
        description: string;
        price: string;
        stock: number;
        image: string | null;
        categories: { id: number; name: string }[];
        skus: Sku[];
    };
    categories: { id: number; name: string }[];
    units: Unit[];
}

export default function Edit({ product, categories, units }: Props) {
    return (
        <div className="p-6">
            <PageHeader title={`Ubah ${product.name}`} description="Perbarui data produk, SKU, dan harga." />
            <Form
                action={`/products/${product.id}`}
                method="put"
                product={product}
                categories={categories}
                units={units}
                submit="Simpan"
            />
        </div>
    );
}

Edit.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
