import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';
import { saleReturns } from '../sales/data';
import Form from './Form';

export default function Edit() {
    const id = Number(new URL(usePage().url, 'http://x').searchParams.get('id'));
    const ret = saleReturns.find((r) => r.id === id) ?? saleReturns[0];

    return <Form key={ret.id} ret={ret} />;
}

Edit.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
