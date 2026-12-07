import { router } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { toast } from 'sonner';

import Field from '@/components/Field';
import FormActions from '@/components/FormActions';
import FormLayout from '@/components/FormLayout';
import FormPanel from '@/components/FormPanel';
import PageHeader from '@/components/PageHeader';
import SearchableSelect from '@/components/SearchableSelect';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { returnReasons, sales, today, unitPrice } from '../sales/data';
import { base } from './Index';

const done = sales.filter((s) => !s.draft);
const label = (number: string) => {
    const sale = done.find((s) => s.number === number)!;
    return `${sale.number} · ${sale.customer}`;
};

// Pratinjau: belum mengirim ke server, hanya menampilkan toast lalu kembali ke daftar.
export default function Create() {
    const [number, setNumber] = useState(done[0].number);
    const [reason, setReason] = useState(returnReasons[0].name);
    const [qtys, setQtys] = useState<number[]>([]);
    const [error, setError] = useState<string>();
    const sale = done.find((s) => s.number === number)!;
    const restock = returnReasons.find((r) => r.name === reason)?.restock;

    const refund = sale.lines.reduce(
        (sum, line, i) =>
            sum +
            (qtys[i] ?? 0) * unitPrice(line.sku, sale.customer) * (1 - line.discount / 100) * (1 + sale.taxRate / 100),
        0,
    );

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (qtys.every((q) => !q)) return setError('Isi jumlah retur minimal satu baris.');
        if (sale.lines.some((line, i) => (qtys[i] ?? 0) > line.qty))
            return setError('Jumlah retur melebihi jumlah terjual.');
        toast.success('Retur dicatat.');
        router.visit(base);
    };

    return (
        <div className="p-6">
            <PageHeader
                title="Retur baru"
                description="Pilih faktur dan alasan, lalu isi jumlah barang yang dikembalikan."
            />
            <form onSubmit={onSubmit}>
                <FormLayout
                    main={
                        <>
                            <div className="flex flex-col gap-1">
                                Faktur
                                <SearchableSelect
                                    options={done.map((s) => label(s.number))}
                                    value={label(number)}
                                    onChange={(value) => {
                                        setNumber(value.split(' · ')[0]);
                                        setQtys([]);
                                        setError(undefined);
                                    }}
                                    className="w-full"
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                Alasan retur
                                <SearchableSelect
                                    options={returnReasons.map((r) => r.name)}
                                    value={reason}
                                    onChange={setReason}
                                    className="w-full"
                                />
                            </div>
                            <h2 className="font-medium">Barang dikembalikan</h2>
                            {error && <span className="text-sm text-red-600">{error}</span>}
                            {sale.lines.map((line, i) => (
                                <div
                                    key={`${number}-${line.sku}`}
                                    className="grid items-end gap-3 rounded border p-3 md:grid-cols-[minmax(0,1fr)_8rem]"
                                >
                                    <div>
                                        {line.sku}
                                        <p className="text-sm text-gray-500">Terjual {formatDecimal(line.qty)}</p>
                                    </div>
                                    <Field
                                        name={`lines[${i}][qty]`}
                                        label="Jumlah retur"
                                        type="number"
                                        decimals={0}
                                        onValueChange={(v) =>
                                            setQtys((prev) => Object.assign([...prev], { [i]: Number(v || 0) }))
                                        }
                                    />
                                </div>
                            ))}
                        </>
                    }
                    aside={
                        <>
                            <FormPanel title="Ringkasan">
                                <Field name="date" label="Tanggal retur" type="date" defaultValue={today} required />
                                <dl className="grid grid-cols-2 gap-y-1 text-sm">
                                    <dt className="text-gray-500">Nilai retur</dt>
                                    <dd className="text-right font-medium tabular-nums">
                                        {formatDecimal(Math.round(refund * 100) / 100)}
                                    </dd>
                                </dl>
                                <p className="text-sm text-gray-500">
                                    {restock
                                        ? 'Barang kembali ke stok gudang faktur.'
                                        : 'Barang dicatat sebagai barang rusak, stok tidak bertambah.'}
                                </p>
                            </FormPanel>
                            <FormActions submit="Simpan" processing={false} cancelHref={base} />
                        </>
                    }
                />
            </form>
        </div>
    );
}

Create.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
