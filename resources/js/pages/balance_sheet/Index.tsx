import { useState, type ReactNode } from 'react';

import Field from '@/components/Field';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { balanceSheet, sum } from '../reports/data';
import { Heading, Line, PrintButton, Printable, Total } from '../reports/Statement';

export default function Index() {
    const [date, setDate] = useState('2026-12-31');
    const { assets, liabilities, equity, profit, balanced } = balanceSheet(date);
    const right = sum(liabilities) + sum(equity) + profit;

    return (
        <div className="p-6">
            <PageHeader
                title="Neraca"
                description="Posisi aset, kewajiban, dan ekuitas pada tanggal terpilih."
                actions={<PrintButton />}
            />
            <div className="mb-4 max-w-xs">
                <Field
                    name="date"
                    label="Per tanggal"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                />
            </div>
            <div className="grid items-start gap-4 lg:grid-cols-2">
                <Printable>
                    <table className="w-full text-sm">
                        <tbody>
                            <Heading>Aset</Heading>
                            {assets.map((r) => (
                                <Line key={r.account.code} label={r.account.name} amount={r.amount} />
                            ))}
                            <Total label="Total aset" amount={sum(assets)} />
                        </tbody>
                    </table>
                </Printable>
                <Printable>
                    <table className="w-full text-sm">
                        <tbody>
                            <Heading>Kewajiban</Heading>
                            {liabilities.map((r) => (
                                <Line key={r.account.code} label={r.account.name} amount={r.amount} />
                            ))}
                            <Total label="Total kewajiban" amount={sum(liabilities)} />
                            <Heading>Ekuitas</Heading>
                            {equity.map((r) => (
                                <Line key={r.account.code} label={r.account.name} amount={r.amount} />
                            ))}
                            <Line label="Laba berjalan" amount={profit} />
                            <Total label="Total ekuitas" amount={sum(equity) + profit} />
                            <Total label="Kewajiban + ekuitas" amount={right} />
                        </tbody>
                    </table>
                </Printable>
            </div>
            <p className={`mt-3 text-sm ${balanced ? 'text-teal-800' : 'text-red-600'}`}>
                {balanced ? 'Neraca seimbang.' : 'Neraca tidak seimbang; periksa jurnal yang belum diposting.'}
            </p>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
