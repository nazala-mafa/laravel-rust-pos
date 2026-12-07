import type { ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { customerNames } from './data';
import { creditScoreStore } from './store';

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
                initialRows={creditScoreStore.get()}
                onChange={creditScoreStore.set}
            />
        </div>
    );
}

CreditScores.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
