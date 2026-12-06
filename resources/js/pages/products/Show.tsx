import { formatDecimal } from '@/lib/number';
import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';

interface Props {
    product: {
        id: number;
        name: string;
        description: string;
        price: string;
        stock: number;
        categories: { id: number; name: string }[];
    };
}

export default function Show({ product }: Props) {
    return (
        <div className="mx-auto max-w-3xl p-6">
            <h1 className="text-2xl font-semibold">{product.name}</h1>
            <p className="mb-4 text-gray-600">{product.description}</p>
            <dl className="mb-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
                <dt className="text-gray-500">Price</dt>
                <dd>{formatDecimal(product.price)}</dd>
                <dt className="text-gray-500">Stock</dt>
                <dd>{product.stock}</dd>
                <dt className="text-gray-500">Categories</dt>
                <dd>{product.categories.map((c) => c.name).join(', ') || '-'}</dd>
            </dl>
            <div className="flex gap-3">
                <Link href={`/products/${product.id}/edit`}>Edit</Link>
                <Link href="/products">Back</Link>
            </div>
        </div>
    );
}

Show.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
