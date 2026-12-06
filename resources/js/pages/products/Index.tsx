import { formatDecimal } from '@/lib/number';
import { Link, router } from '@inertiajs/react';
import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';

interface Product {
    id: number;
    name: string;
    price: string;
    stock: number;
    categories: { id: number; name: string }[];
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    products: { data: Product[]; links: PaginationLink[] };
}

export default function Index({ products }: Props) {
    const destroy = (product: Product) => {
        if (confirm(`Delete ${product.name}?`)) {
            router.delete(`/products/${product.id}`);
        }
    };

    return (
        <div className="mx-auto max-w-3xl p-6">
            <div className="mb-4 flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Products</h1>
                <Link href="/products/create" className="rounded bg-black px-3 py-2 text-white">
                    New product
                </Link>
            </div>

            <table className="w-full text-left">
                <thead>
                    <tr className="border-b">
                        <th className="py-2">Name</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Categories</th>
                        <th />
                    </tr>
                </thead>
                <tbody>
                    {products.data.map((product) => (
                        <tr key={product.id} className="border-b">
                            <td className="py-2">
                                <Link href={`/products/${product.id}`} className="underline">
                                    {product.name}
                                </Link>
                            </td>
                            <td>{formatDecimal(product.price)}</td>
                            <td>{product.stock}</td>
                            <td>{product.categories.map((c) => c.name).join(', ')}</td>
                            <td className="flex justify-end gap-3 py-2">
                                <Link href={`/products/${product.id}/edit`}>Edit</Link>
                                <button type="button" onClick={() => destroy(product)} className="text-red-600">
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <nav className="mt-4 flex gap-2">
                {products.links.map((link, index) =>
                    link.url ? (
                        <Link
                            key={index}
                            href={link.url}
                            className={link.active ? 'font-bold' : ''}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ) : (
                        <span key={index} dangerouslySetInnerHTML={{ __html: link.label }} />
                    ),
                )}
            </nav>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
