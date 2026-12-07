import { Link, usePage } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';

import Badge from '@/components/Badge';
import ConfirmDialog from '@/components/ConfirmDialog';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { accountLabel, creditOf, debitOf, journalById, statusTone, type JournalStatus } from '../accounting/data';

// Pratinjau: posting dan pembalikan hanya mengubah status di halaman ini.
export default function Show() {
    const id = Number(new URL(usePage().url, 'http://x').searchParams.get('id'));
    const journal = journalById(id);
    const [status, setStatus] = useState<JournalStatus>(journal.status);
    const [reversing, setReversing] = useState(false);

    return (
        <div className="p-6">
            <PageHeader
                title={journal.number}
                description="Detail jurnal. Jurnal yang sudah diposting tidak diubah, hanya dibalik."
                actions={
                    <>
                        {status === 'Draft' && (
                            <button
                                type="button"
                                className="btn-primary"
                                onClick={() => {
                                    setStatus('Diposting');
                                    toast.success('Jurnal diposting.');
                                }}
                            >
                                Posting
                            </button>
                        )}
                        {status === 'Diposting' && (
                            <button type="button" className="control" onClick={() => setReversing(true)}>
                                Balik jurnal
                            </button>
                        )}
                        <Link href="/app/akuntansi/jurnal" className="control">
                            Kembali
                        </Link>
                    </>
                }
            />

            <div className="rounded-lg border bg-surface p-6">
                <dl className="mb-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm md:max-w-md">
                    <dt className="text-gray-500">Tanggal</dt>
                    <dd>{journal.date}</dd>
                    <dt className="text-gray-500">Keterangan</dt>
                    <dd>{journal.memo}</dd>
                    <dt className="text-gray-500">Sumber</dt>
                    <dd>
                        {journal.source}
                        {journal.sourceRef && <span className="text-gray-500"> · {journal.sourceRef}</span>}
                    </dd>
                    <dt className="text-gray-500">Status</dt>
                    <dd>
                        <Badge tone={statusTone(status)}>{status}</Badge>
                    </dd>
                </dl>

                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b text-gray-500">
                            <th className="py-2 font-medium">Akun</th>
                            <th className="py-2 text-right font-medium">Debit</th>
                            <th className="py-2 text-right font-medium">Kredit</th>
                        </tr>
                    </thead>
                    <tbody>
                        {journal.lines.map((line, index) => (
                            <tr key={index} className="border-b">
                                <td className={`py-2 ${line.credit > 0 ? 'pl-6' : ''}`}>
                                    {accountLabel(line.account)}
                                </td>
                                <td className="py-2 text-right tabular-nums">
                                    {line.debit > 0 ? formatDecimal(line.debit) : ''}
                                </td>
                                <td className="py-2 text-right tabular-nums">
                                    {line.credit > 0 ? formatDecimal(line.credit) : ''}
                                </td>
                            </tr>
                        ))}
                        <tr className="font-medium">
                            <td className="py-2">Total</td>
                            <td className="py-2 text-right tabular-nums">{formatDecimal(debitOf(journal))}</td>
                            <td className="py-2 text-right tabular-nums">{formatDecimal(creditOf(journal))}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <ConfirmDialog
                open={reversing}
                title="Balik jurnal"
                confirmLabel="Balik"
                onClose={() => setReversing(false)}
                onConfirm={() => {
                    setStatus('Dibalik');
                    setReversing(false);
                    toast.success('Jurnal dibalik; jurnal pembalik dibuat.');
                }}
            >
                Jurnal pembalik dengan debit dan kredit tertukar akan dibuat, lalu {journal.number} ditandai dibalik.
            </ConfirmDialog>
        </div>
    );
}

Show.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
