import type { ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { customerNames } from './data';

export default function CreditScores() {
    return (
        <div className="w-full p-6">
            <PageHeader title="Skor Kredit" description="Pantau penilaian risiko kredit tiap pelanggan." />
            <MasterCrud
                noun="skor kredit"
                exportName="skor-kredit"
                fields={[
                    { name: 'customer', label: 'Pelanggan', type: 'select', options: customerNames },
                    { name: 'score', label: 'Skor', type: 'number' },
                    { name: 'risk', label: 'Risiko', type: 'select', options: ['Rendah', 'Sedang', 'Tinggi'] },
                ]}
                initialRows={[
                    { id: 1, active: true, customer: 'Toko Maju Jaya', score: 82, risk: 'Rendah' },
                    { id: 2, active: true, customer: 'CV Sumber Rejeki', score: 48, risk: 'Tinggi' },
                    { id: 3, active: true, customer: 'PT Nusantara Retail', score: 71, risk: 'Sedang' },
                ]}
            />
        </div>
    );
}

CreditScores.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
