import type { ReactNode } from 'react';

import Badge from '@/components/Badge';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { reconciliation } from '../reports/data';

export default function Index() {
    return (
        <div className="w-full p-6">
            <PageHeader
                title="Rekonsiliasi"
                description="Bandingkan saldo piutang, utang, dan persediaan di buku pembantu dengan buku besar."
            />
            <div className="overflow-x-auto rounded-lg border bg-surface">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b text-gray-500">
                            <th className="px-4 py-2 font-medium">Akun kontrol</th>
                            <th className="px-4 py-2 font-medium">Sumber buku pembantu</th>
                            <th className="px-4 py-2 text-right font-medium">Buku pembantu</th>
                            <th className="px-4 py-2 text-right font-medium">Buku besar</th>
                            <th className="px-4 py-2 text-right font-medium">Selisih</th>
                            <th className="px-4 py-2 font-medium">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reconciliation.map((row) => {
                            const diff = row.subledger - row.ledger;
                            return (
                                <tr key={row.code} className="border-b last:border-b-0">
                                    <td className="px-4 py-2">
                                        {row.name} <span className="text-gray-500">({row.code})</span>
                                    </td>
                                    <td className="px-4 py-2">{row.source}</td>
                                    <td className="px-4 py-2 text-right tabular-nums">{formatDecimal(row.subledger)}</td>
                                    <td className="px-4 py-2 text-right tabular-nums">{formatDecimal(row.ledger)}</td>
                                    <td className="px-4 py-2 text-right tabular-nums">{formatDecimal(diff)}</td>
                                    <td className="px-4 py-2">
                                        <Badge tone={diff === 0 ? 'teal' : 'red'}>{diff === 0 ? 'Sesuai' : 'Berselisih'}</Badge>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <p className="mt-3 text-sm text-gray-500">
                Selisih biasanya berasal dari transaksi yang belum diposting atau jurnal manual langsung ke akun kontrol.
            </p>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
