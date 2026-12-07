import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';
import Form from './Form';

interface Props {
    product: {
        id: number;
        name: string;
        description: string;
        price: string;
        stock: number;
        categories: { id: number; name: string }[];
    };
    categories: { id: number; name: string }[];
}

export default function Edit({ product, categories }: Props) {
    return (
        <div className="p-6">
            <h1 className="mb-4 text-2xl font-semibold">Ubah {product.name}</h1>
            <Form
                action={`/products/${product.id}`}
                method="put"
                product={product}
                categories={categories}
                submit="Simpan"
            />
        </div>
    );
}

Edit.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
