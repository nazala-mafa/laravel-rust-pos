import { Link } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';

import DateRangePicker, { type DateRange } from '@/components/DateRangePicker';
import PageHeader from '@/components/PageHeader';
import SearchableSelect from '@/components/SearchableSelect';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { accountLabel, journalBase, ledgerOf, postable } from '../accounting/data';

const options = postable.map((a) => accountLabel(a.code));
const num = (value: number) => (value ? formatDecimal(value) : '');

export default function Index() {
    const [code, setCode] = useState('1120');
    const [range, setRange] = useState<DateRange>({ from: '2026-12-01', to: '2026-12-31' });
    const { opening, rows, closing } = ledgerOf(code, range.from, range.to);

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Buku Besar"
                description="Saldo awal, mutasi, dan saldo akhir per akun dari jurnal yang sudah diposting."
            />
            <div className="mb-4 flex flex-wrap items-end gap-3">
                <div className="flex w-full flex-col gap-1 sm:w-80">
                    Akun
                    <SearchableSelect
                        options={options}
                        value={accountLabel(code)}
                        onChange={(value) => setCode(value.split(' · ')[0])}
                        className="w-full"
                    />
                </div>
                <div className="flex flex-col gap-1">
                    Rentang tanggal
                    <DateRangePicker value={range} onChange={setRange} />
                </div>
            </div>

            <div className="overflow-x-auto rounded-lg border bg-surface">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b text-gray-500">
                            <th className="px-4 py-2 font-medium">Tanggal</th>
                            <th className="px-4 py-2 font-medium">Jurnal</th>
                            <th className="px-4 py-2 font-medium">Keterangan</th>
                            <th className="px-4 py-2 text-right font-medium">Debit</th>
                            <th className="px-4 py-2 text-right font-medium">Kredit</th>
                            <th className="px-4 py-2 text-right font-medium">Saldo</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="border-b text-gray-500">
                            <td className="px-4 py-2" colSpan={5}>
                                Saldo awal
                            </td>
                            <td className="px-4 py-2 text-right tabular-nums">{formatDecimal(opening)}</td>
                        </tr>
                        {rows.map((row) => (
                            <tr key={`${row.journal.id}-${row.debit}-${row.credit}`} className="border-b">
                                <td className="px-4 py-2">{row.journal.date}</td>
                                <td className="px-4 py-2">
                                    <Link
                                        href={`${journalBase}/lihat?id=${row.journal.id}`}
                                        className="text-teal-800 hover:underline"
                                    >
                                        {row.journal.number}
                                    </Link>
                                </td>
                                <td className="px-4 py-2">{row.memo}</td>
                                <td className="px-4 py-2 text-right tabular-nums">{num(row.debit)}</td>
                                <td className="px-4 py-2 text-right tabular-nums">{num(row.credit)}</td>
                                <td className="px-4 py-2 text-right tabular-nums">{formatDecimal(row.balance)}</td>
                            </tr>
                        ))}
                        {rows.length === 0 && (
                            <tr className="border-b">
                                <td className="px-4 py-6 text-center text-gray-500" colSpan={6}>
                                    Tidak ada mutasi pada rentang ini.
                                </td>
                            </tr>
                        )}
                        <tr className="font-medium">
                            <td className="px-4 py-2" colSpan={3}>
                                Saldo akhir
                            </td>
                            <td className="px-4 py-2 text-right tabular-nums">
                                {num(rows.reduce((n, r) => n + r.debit, 0))}
                            </td>
                            <td className="px-4 py-2 text-right tabular-nums">
                                {num(rows.reduce((n, r) => n + r.credit, 0))}
                            </td>
                            <td className="px-4 py-2 text-right tabular-nums">{formatDecimal(closing)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
