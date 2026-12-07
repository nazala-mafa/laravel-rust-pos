import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';
import { goodsReceipts } from '../purchases/data';
import Form from './Form';

export default function Edit() {
    const id = Number(new URL(usePage().url, 'http://x').searchParams.get('id'));
    const receipt = goodsReceipts.find((r) => r.id === id) ?? goodsReceipts[0];

    return <Form key={receipt.id} receipt={receipt} />;
}

Edit.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
