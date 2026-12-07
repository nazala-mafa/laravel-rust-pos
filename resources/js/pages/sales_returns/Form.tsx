import { router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import Field from '@/components/Field';
import FormActions from '@/components/FormActions';
import FormLayout from '@/components/FormLayout';
import FormPanel from '@/components/FormPanel';
import PageHeader from '@/components/PageHeader';
import SearchableSelect from '@/components/SearchableSelect';
import QuickSelect from '@/components/QuickSelect';
import { formatDecimal } from '@/lib/number';

import { imageOf, netUnitPrice, returnReasons, sales, today, type SaleReturn } from '../sales/data';
import { addRow, RESTOCK, returnReasonStore } from '../sales_master/store';
import { base } from './Index';

const done = sales.filter((s) => !s.draft);
const label = (number: string) => {
    const sale = done.find((s) => s.number === number)!;
    return `${sale.number} · ${sale.customer}`;
};

// Pratinjau: belum mengirim ke server, hanya menampilkan toast lalu kembali ke daftar.
export default function Form({ ret }: { ret?: SaleReturn }) {
    const [number, setNumber] = useState(ret?.sale ?? done[0].number);
    const reasons = returnReasons();
    const [reason, setReason] = useState(ret?.reason ?? reasons[0].name);
    const [qtys, setQtys] = useState<number[]>(() => {
        const index = done.find((s) => s.number === ret?.sale)?.lines.findIndex((l) => l.sku === ret?.sku) ?? -1;
        return index < 0 ? [] : Object.assign([], { [index]: ret!.qty });
    });
    const [error, setError] = useState<string>();
    const [search, setSearch] = useState('');
    const sale = done.find((s) => s.number === number)!;
    const restock = reasons.find((r) => r.name === reason)?.restock;

    const refund = sale.lines.reduce(
        (sum, line, i) =>
            sum + (qtys[i] ?? 0) * netUnitPrice(sale, line) * (sale.taxInclusive ? 1 : 1 + sale.taxRate / 100),
        0,
    );

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (qtys.every((q) => !q)) return setError('Isi jumlah retur minimal satu baris.');
        if (sale.lines.some((line, i) => (qtys[i] ?? 0) > line.qty))
            return setError('Jumlah retur melebihi jumlah terjual.');
        toast.success(ret ? 'Retur diperbarui.' : 'Retur dicatat.');
        router.visit(base);
    };

    return (
        <div className="p-6">
            <PageHeader
                title={ret ? `Ubah ${ret.number}` : 'Retur baru'}
                description={
                    ret
                        ? 'Perbarui faktur, alasan, atau jumlah barang yang dikembalikan.'
                        : 'Pilih faktur dan alasan, lalu isi jumlah barang yang dikembalikan.'
                }
            />
            <form onSubmit={onSubmit}>
                <FormLayout
                    main={
                        <>
                            <label className="flex flex-col gap-1">
                                Cari produk
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Ketik nama atau SKU…"
                                    className="control w-full"
                                />
                            </label>
                        </>
                    }
                    below={
                        <>
                            <h2 className="font-medium">Barang dikembalikan</h2>
                            {error && <span className="text-sm text-red-600">{error}</span>}
                            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                {sale.lines.map((line, i) =>
                                    line.sku.toLowerCase().includes(search.trim().toLowerCase()) ? (
                                        <div
                                            key={`${number}-${line.sku}`}
                                            className="flex flex-col gap-3 overflow-hidden rounded-lg border bg-surface"
                                        >
                                            <img
                                                src={imageOf(line.sku)}
                                                alt=""
                                                className="aspect-square w-full object-cover"
                                            />
                                            <div className="min-w-0 px-3">
                                                <p className="font-medium">{line.sku}</p>
                                                <p className="text-sm text-gray-500">
                                                    Terjual {formatDecimal(line.qty)}
                                                </p>
                                            </div>
                                            <div className="px-3 pb-3">
                                                <Field
                                                    name={`lines[${i}][qty]`}
                                                    label="Jumlah retur"
                                                    type="number"
                                                    decimals={0}
                                                    defaultValue={qtys[i] || undefined}
                                                    onValueChange={(v) =>
                                                        setQtys((prev) =>
                                                            Object.assign([...prev], { [i]: Number(v || 0) }),
                                                        )
                                                    }
                                                />
                                            </div>
                                        </div>
                                    ) : null,
                                )}
                            </div>
                        </>
                    }
                    aside={
                        <>
                            <FormPanel title="Informasi">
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
                                    <QuickSelect
                                        options={reasons.map((r) => r.name)}
                                        value={reason}
                                        onChange={setReason}
                                        noun="alasan retur"
                                        onCreate={({ name }) => addRow(returnReasonStore, { name, restock: RESTOCK })}
                                    />
                                </div>
                                <Field
                                    name="date"
                                    label="Tanggal retur"
                                    type="date"
                                    defaultValue={ret?.date ?? today}
                                    required
                                />
                            </FormPanel>
                            <FormPanel title="Ringkasan">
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
