import { useState, type ReactNode } from 'react';

import DateRangePicker from '@/components/DateRangePicker';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';
import { exportCsv } from '@/lib/export';

import AuthLayout from '../../layouts/AuthLayout';
import { defaultRange, trialBalance } from '../reports/data';
import { PrintButton } from '../reports/Statement';

const num = (value: number) => (value ? formatDecimal(value) : '');

export default function Index() {
    const [range, setRange] = useState(defaultRange);
    const rows = trialBalance(range.from, range.to);
    const total = (key: 'opening' | 'debit' | 'credit' | 'closing') => rows.reduce((n, r) => n + r[key], 0);

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Neraca Saldo"
                description="Saldo awal, mutasi debit dan kredit, serta saldo akhir setiap akun pada periode terpilih."
                actions={<PrintButton />}
            />
            <div className="mb-4 flex flex-col gap-1">
                Periode
                <DateRangePicker value={range} onChange={setRange} />
            </div>
            <div className="overflow-x-auto rounded-lg border bg-surface">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b text-gray-500">
                            <th className="px-4 py-2 font-medium">Kode</th>
                            <th className="px-4 py-2 font-medium">Akun</th>
                            <th className="px-4 py-2 text-right font-medium">Saldo awal</th>
                            <th className="px-4 py-2 text-right font-medium">Debit</th>
                            <th className="px-4 py-2 text-right font-medium">Kredit</th>
                            <th className="px-4 py-2 text-right font-medium">Saldo akhir</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.account.code} className="border-b">
                                <td className="px-4 py-2 tabular-nums">{row.account.code}</td>
                                <td className="px-4 py-2">{row.account.name}</td>
                                <td className="px-4 py-2 text-right tabular-nums">{formatDecimal(row.opening)}</td>
                                <td className="px-4 py-2 text-right tabular-nums">{num(row.debit)}</td>
                                <td className="px-4 py-2 text-right tabular-nums">{num(row.credit)}</td>
                                <td className="px-4 py-2 text-right tabular-nums">{formatDecimal(row.closing)}</td>
                            </tr>
                        ))}
                        <tr className="font-medium">
                            <td className="px-4 py-2" colSpan={3}>
                                Total mutasi
                            </td>
                            <td className="px-4 py-2 text-right tabular-nums">{formatDecimal(total('debit'))}</td>
                            <td className="px-4 py-2 text-right tabular-nums">{formatDecimal(total('credit'))}</td>
                            <td />
                        </tr>
                    </tbody>
                </table>
            </div>
            <p className="mt-3 text-sm text-gray-500">
                {total('debit') === total('credit')
                    ? 'Total debit sama dengan total kredit.'
                    : 'Total debit dan kredit tidak seimbang.'}
            </p>
            <button
                type="button"
                className="control mt-3"
                onClick={() =>
                    exportCsv(
                        'neraca-saldo',
                        ['Kode', 'Akun', 'Saldo awal', 'Debit', 'Kredit', 'Saldo akhir'],
                        rows.map((r) => [r.account.code, r.account.name, r.opening, r.debit, r.credit, r.closing]),
                    )
                }
            >
                Ekspor CSV
            </button>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
