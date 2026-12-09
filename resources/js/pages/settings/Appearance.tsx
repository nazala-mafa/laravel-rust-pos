import type { ReactNode } from 'react';

import AppearanceSettings from '@/components/AppearanceSettings';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';

export default function Appearance() {
    return (
        <div className="p-6">
            <PageHeader
                title="Tampilan"
                description="Atur font, warna, ukuran, kepadatan, dan mode gelap sesuai kenyamanan Anda."
            />
            <AppearanceSettings />
        </div>
    );
}

Appearance.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
