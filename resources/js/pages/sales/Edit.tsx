import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';
import { saleById } from './data';
import Form from './Form';

// Hanya draf yang bisa diubah; faktur selesai sudah memposting jurnal dan stok.
export default function Edit() {
    const id = Number(new URL(usePage().url, 'http://x').searchParams.get('id'));
    const sale = saleById(id);

    return <Form key={sale.id} sale={sale} />;
}

Edit.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
