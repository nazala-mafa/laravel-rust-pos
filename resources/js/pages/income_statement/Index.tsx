import { useState, type ReactNode } from 'react';

import DateRangePicker from '@/components/DateRangePicker';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { defaultRange, incomeStatement } from '../reports/data';
import { Heading, Line, PrintButton, Printable, Total } from '../reports/Statement';

export default function Index() {
    const [range, setRange] = useState(defaultRange);
    const { revenue, cogs, expenses, gross, net } = incomeStatement(range.from, range.to);
    const sum = (rows: { amount: number }[]) => rows.reduce((n, r) => n + r.amount, 0);

    return (
        <div className="p-6">
            <PageHeader
                title="Laba Rugi"
                description="Pendapatan dikurangi harga pokok dan beban untuk periode terpilih."
                actions={<PrintButton />}
            />
            <div className="mb-4 flex flex-col gap-1">
                Periode
                <DateRangePicker value={range} onChange={setRange} />
            </div>
            <Printable>
                <table className="w-full text-sm">
                    <tbody>
                        <Heading>Pendapatan</Heading>
                        {revenue.map((r) => (
                            <Line key={r.account.code} label={r.account.name} amount={r.amount} />
                        ))}
                        <Total label="Total pendapatan" amount={sum(revenue)} />
                        <Heading>Harga pokok penjualan</Heading>
                        {cogs.map((r) => (
                            <Line key={r.account.code} label={r.account.name} amount={r.amount} />
                        ))}
                        <Total label="Total harga pokok" amount={sum(cogs)} />
                        <Total label="Laba kotor" amount={gross} />
                        <Heading>Beban operasional</Heading>
                        {expenses.map((r) => (
                            <Line key={r.account.code} label={r.account.name} amount={r.amount} />
                        ))}
                        <Total label="Total beban" amount={sum(expenses)} />
                        <Total label={net >= 0 ? 'Laba bersih' : 'Rugi bersih'} amount={net} />
                    </tbody>
                </table>
            </Printable>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
