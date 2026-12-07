import DataTable, { type Column, type Paginator } from '@/components/DataTable';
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

interface Props {
    products: Paginator<Product>;
}

export default function Index({ products }: Props) {
    const destroy = (product: Product) => {
        if (confirm(`Hapus ${product.name}?`)) {
            router.delete(`/products/${product.id}`);
        }
    };

    const columns: Column<Product>[] = [
        {
            key: 'name',
            label: 'Nama',
            render: (product) => (
                <Link href={`/products/${product.id}`} className="underline">
                    {product.name}
                </Link>
            ),
        },
        { key: 'price', label: 'Harga', render: (product) => formatDecimal(product.price) },
        { key: 'stock', label: 'Stok' },
        {
            key: 'categories',
            label: 'Kategori',
            value: (product) => product.categories.map((c) => c.name).join(', '),
        },
        {
            key: 'actions',
            label: '',
            fixed: true,
            render: (product) => (
                <div className="flex justify-end gap-3">
                    <Link href={`/products/${product.id}/edit`}>Ubah</Link>
                    <button type="button" onClick={() => destroy(product)} className="text-red-600">
                        Hapus
                    </button>
                </div>
            ),
        },
    ];

    return (
        <div className="w-full p-6">
            <div className="mb-4 flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Produk</h1>
                <Link href="/products/create" className="rounded bg-black px-3 py-2 text-white">
                    Produk baru
                </Link>
            </div>

            <DataTable
                columns={columns}
                paginator={products}
                rowKey={(product) => product.id}
                searchPlaceholder="Cari produk…"
            />
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
