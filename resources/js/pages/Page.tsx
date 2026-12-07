import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import { findCurrent } from '@/lib/navigation';

import AuthLayout from '../layouts/AuthLayout';

export default function Page() {
    const { menu } = findCurrent(usePage().url);

    return <h1 className="p-6 text-2xl font-semibold">{menu.label}</h1>;
}

Page.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
