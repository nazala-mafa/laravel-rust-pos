import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import PageHeader from '@/components/PageHeader';
import { findCurrent } from '@/lib/navigation';

import AuthLayout from '../layouts/AuthLayout';

export default function Page() {
    const { menu } = findCurrent(usePage().url);

    return (
        <div className="p-6">
            <PageHeader title={menu.label} description={menu.description} />
        </div>
    );
}

Page.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
