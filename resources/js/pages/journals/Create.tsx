import { router } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { toast } from 'sonner';

import Field from '@/components/Field';
import FormActions from '@/components/FormActions';
import FormLayout from '@/components/FormLayout';
import FormPanel from '@/components/FormPanel';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import SearchableSelect from '@/components/SearchableSelect';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { accountLabel, journalBase as base, journals, postable, today } from '../accounting/data';

interface Row {
    key: number;
    account: string;
    debit: number;
    credit: number;
}

let seq = 0;
const blank = (): Row => ({ key: ++seq, account: postable[0].code, debit: 0, credit: 0 });
const options = postable.map((a) => accountLabel(a.code));

// Pratinjau: belum mengirim ke server, hanya menampilkan toast lalu kembali ke daftar.
export default function Create() {
    const [rows, setRows] = useState<Row[]>(() => [blank(), blank()]);
    const [error, setError] = useState<string>();

    const patch = (key: number, next: Partial<Row>) =>
        setRows(rows.map((r) => (r.key === key ? { ...r, ...next } : r)));
    const debit = rows.reduce((n, r) => n + r.debit, 0);
    const credit = rows.reduce((n, r) => n + r.credit, 0);
    const balanced = debit > 0 && debit === credit;

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (rows.some((r) => r.debit > 0 && r.credit > 0)) return setError('Satu baris hanya boleh debit atau kredit.');
        if (!balanced) return setError('Total debit harus sama dengan total kredit.');
        toast.success('Jurnal manual disimpan sebagai draft.');
        router.visit(base);
    };

    return (
        <div className="p-6">
            <PageHeader
                title="Jurnal manual"
                description="Catat jurnal umum secara manual; jurnal baru berstatus draft sampai diposting."
            />
            <form onSubmit={onSubmit}>
                <FormLayout
                    main={
                        <>
                            <Field name="date" label="Tanggal" type="date" defaultValue={today} required />
                            <label className="flex flex-col gap-1">
                                Keterangan
                                <textarea name="memo" rows={2} className="rounded border px-3 py-2" required />
                            </label>
                        </>
                    }
                    below={
                        <div className="flex flex-col gap-3 rounded-lg border bg-surface p-4">
                            <div className="flex items-center justify-between">
                                <h2 className="font-medium">Baris jurnal</h2>
                                <button type="button" onClick={() => setRows([...rows, blank()])} className="control">
                                    + Tambah baris
                                </button>
                            </div>
                            {error && <span className="text-sm text-red-600">{error}</span>}
                            {rows.map((row) => (
                                <div
                                    key={row.key}
                                    className="grid items-end gap-3 rounded border p-3 md:grid-cols-[minmax(0,1fr)_9rem_9rem_auto]"
                                >
                                    <div className="flex min-w-0 flex-col gap-1">
                                        Akun
                                        <SearchableSelect
                                            options={options}
                                            value={accountLabel(row.account)}
                                            onChange={(value) => patch(row.key, { account: value.split(' · ')[0] })}
                                            className="w-full"
                                        />
                                    </div>
                                    <Field
                                        name="debit"
                                        label="Debit"
                                        type="number"
                                        defaultValue={row.debit || undefined}
                                        onValueChange={(v) => patch(row.key, { debit: Number(v || 0) })}
                                    />
                                    <Field
                                        name="credit"
                                        label="Kredit"
                                        type="number"
                                        defaultValue={row.credit || undefined}
                                        onValueChange={(v) => patch(row.key, { credit: Number(v || 0) })}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setRows(rows.filter((r) => r.key !== row.key))}
                                        disabled={rows.length <= 2}
                                        aria-label="Hapus baris"
                                        title="Hapus baris"
                                        className="hover-tint flex h-[42px] w-[42px] items-center justify-center justify-self-start rounded border text-red-600 disabled:opacity-40"
                                    >
                                        <Icon name="trash" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    }
                    aside={
                        <>
                            <FormPanel title="Keseimbangan">
                                <dl className="grid grid-cols-2 gap-y-1 text-sm">
                                    <dt className="text-gray-500">Total debit</dt>
                                    <dd className="text-right tabular-nums">{formatDecimal(debit)}</dd>
                                    <dt className="text-gray-500">Total kredit</dt>
                                    <dd className="text-right tabular-nums">{formatDecimal(credit)}</dd>
                                    <dt className="font-medium">Selisih</dt>
                                    <dd
                                        className={`text-right font-medium tabular-nums ${balanced ? 'text-teal-800' : 'text-red-600'}`}
                                    >
                                        {formatDecimal(Math.abs(debit - credit))}
                                    </dd>
                                </dl>
                                <p className="text-sm tabular-nums text-gray-500">
                                    JU-2026-{String(journals.length + 1).padStart(4, '0')}
                                </p>
                            </FormPanel>
                            <FormActions submit="Simpan draft" processing={false} cancelHref={base} />
                        </>
                    }
                />
            </form>
        </div>
    );
}

Create.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
