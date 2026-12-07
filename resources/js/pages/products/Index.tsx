import ConfirmDialog from '@/components/ConfirmDialog';
import PageHeader from '@/components/PageHeader';
import Icon from '@/components/Icon';
import DataTable, { type Column, type Paginator } from '@/components/DataTable';
import { formatDecimal } from '@/lib/number';
import { Link, router } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';

interface Product {
    id: number;
    name: string;
    price: string;
    stock: number;
    image: string | null;
    skus: { id: number; code: string }[];
    categories: { id: number; name: string }[];
}

interface Props {
    products: Paginator<Product>;
}

export default function Index({ products }: Props) {
    const [deleting, setDeleting] = useState<Product | null>(null);
    const [processing, setProcessing] = useState(false);

    const destroy = () => {
        if (!deleting) return;
        router.delete(`/products/${deleting.id}`, {
            onStart: () => setProcessing(true),
            onFinish: () => {
                setProcessing(false);
                setDeleting(null);
            },
        });
    };

    const columns: Column<Product>[] = [
        {
            key: 'name',
            label: 'Nama',
            render: (product) => (
                <div className="flex items-center gap-2">
                    {product.image && (
                        <img src={`/storage/${product.image}`} alt="" className="size-8 rounded object-cover" />
                    )}
                    {product.name}
                </div>
            ),
            value: (product) => product.name,
        },
        { key: 'skus', label: 'SKU', value: (product) => product.skus.map((s) => s.code).join(', ') },
        {
            key: 'price',
            label: 'Harga',
            render: (product) => formatDecimal(product.price),
        },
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
                <div className="flex justify-end gap-1">
                    <Link
                        href={`/products/${product.id}`}
                        aria-label="Detail"
                        title="Detail"
                        className="hover-tint rounded p-1.5 text-gray-500"
                    >
                        <Icon name="eye" />
                    </Link>
                    <Link
                        href={`/products/${product.id}/edit`}
                        aria-label="Ubah"
                        title="Ubah"
                        className="hover-tint rounded p-1.5 text-gray-500"
                    >
                        <Icon name="pencil" />
                    </Link>
                    <button
                        type="button"
                        onClick={() => setDeleting(product)}
                        aria-label="Hapus"
                        title="Hapus"
                        className="rounded p-1.5 text-red-600 transition-colors hover:bg-red-50"
                    >
                        <Icon name="trash" />
                    </button>
                </div>
            ),
        },
    ];

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Produk"
                description="Kelola produk, SKU, harga, dan stok."
                actions={
                    <Link href="/products/create" className="btn-primary">
                        Produk baru
                    </Link>
                }
            />

            <DataTable
                columns={columns}
                paginator={products}
                rowKey={(product) => product.id}
                searchPlaceholder="Cari produk…"
            />

            <ConfirmDialog
                open={deleting !== null}
                title="Hapus produk"
                processing={processing}
                onConfirm={destroy}
                onClose={() => setDeleting(null)}
            >
                Yakin ingin menghapus <strong>{deleting?.name}</strong>? Tindakan ini tidak dapat dibatalkan.
            </ConfirmDialog>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
