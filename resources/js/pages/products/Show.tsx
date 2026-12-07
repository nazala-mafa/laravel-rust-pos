import { formatDecimal } from '@/lib/number';
import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import type { Sku, Unit } from '@/components/SkuRepeater';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';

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
    units: Unit[];
}

export default function Show({ product, units }: Props) {
    return (
        <div className="p-6">
            {product.image && (
                <img src={`/storage/${product.image}`} alt={product.name} className="mb-4 max-h-64 rounded border" />
            )}
            <PageHeader title={product.name} description={product.description || 'Detail produk.'} />
            <dl className="mb-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
                <dt className="text-gray-500">Harga</dt>
                <dd>{formatDecimal(product.price)}</dd>
                <dt className="text-gray-500">Stok</dt>
                <dd>{product.stock}</dd>
                <dt className="text-gray-500">Kategori</dt>
                <dd>{product.categories.map((c) => c.name).join(', ') || '-'}</dd>
            </dl>
            <h2 className="mb-1 font-medium">SKU</h2>
            <table className="mb-4 w-full text-left text-sm">
                <thead>
                    <tr className="text-gray-500">
                        <th className="py-1">Kode</th>
                        <th>Varian</th>
                        <th>Satuan</th>
                        <th>Stok minimum</th>
                    </tr>
                </thead>
                <tbody>
                    {product.skus.map((sku) => (
                        <tr key={sku.id} className="border-t">
                            <td className="py-1">{sku.code}</td>
                            <td>{sku.variant ?? '-'}</td>
                            <td>{units.find((unit) => unit.id === sku.unit_id)?.name}</td>
                            <td>{sku.min_stock ?? '-'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="flex gap-3">
                <Link href={`/products/${product.id}/edit`}>Ubah</Link>
                <Link href="/products">Kembali</Link>
            </div>
        </div>
    );
}

Show.layout = (page: ReactNode) => <AuthLayout width="md">{page}</AuthLayout>;
