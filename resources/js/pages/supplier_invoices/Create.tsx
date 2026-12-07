import { router } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { toast } from 'sonner';

import Field from '@/components/Field';
import FormActions from '@/components/FormActions';
import FormLayout from '@/components/FormLayout';
import FormPanel from '@/components/FormPanel';
import PageHeader from '@/components/PageHeader';
import QuickSelect from '@/components/QuickSelect';
import SearchableSelect from '@/components/SearchableSelect';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { activeNames, addRow, termStore, useMaster } from '../sales_master/store';
import {
    activeSuppliers,
    addSupplier,
    dueDateOf,
    goodsReceipts,
    invoiceBase as base,
    invoiceOfReceipt,
    receiptSubtotal,
    supplierOf,
    today,
} from '../purchases/data';

// Pratinjau: belum mengirim ke server, hanya menampilkan toast lalu kembali ke daftar.
export default function Create() {
    const terms = useMaster(termStore);
    const [supplier, setSupplier] = useState(
        goodsReceipts.find((r) => !invoiceOfReceipt(r.number))?.supplier ?? activeSuppliers()[0],
    );
    const open = (name: string) => goodsReceipts.filter((r) => r.supplier === name && !invoiceOfReceipt(r.number));
    const [receipt, setReceipt] = useState(open(supplier)[0]?.number ?? '');
    const [term, setTerm] = useState(supplierOf(supplier)?.term ?? 'Tunai');
    const [date, setDate] = useState(today);
    const [taxRate, setTaxRate] = useState(11);
    const [error, setError] = useState<string>();

    const selected = goodsReceipts.find((r) => r.number === receipt);
    const subtotal = selected ? receiptSubtotal(selected.lines) : 0;
    const tax = Math.round(subtotal * taxRate) / 100;
    const days = Number(terms.find((t) => t.name === term)?.days ?? 0);

    const pickSupplier = (name: string) => {
        setSupplier(name);
        setReceipt(open(name)[0]?.number ?? '');
        setTerm(supplierOf(name)?.term ?? term);
        setError(undefined);
    };

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!String(new FormData(event.currentTarget).get('number') ?? '').trim())
            return setError('Nomor faktur pemasok wajib diisi.');
        if (!selected) return setError('Pilih penerimaan barang yang belum difakturkan.');
        toast.success('Faktur pemasok dicatat.');
        router.visit(base);
    };

    return (
        <div className="p-6">
            <PageHeader
                title="Faktur baru"
                description="Pilih penerimaan barang yang ditagih pemasok, lalu isi nomor dan tempo bayar faktur."
            />
            <form onSubmit={onSubmit}>
                <FormLayout
                    main={
                        <>
                            {error && <span className="text-sm text-red-600">{error}</span>}
                            <div className="flex flex-col gap-1">
                                Pemasok
                                <QuickSelect
                                    options={activeSuppliers()}
                                    value={supplier}
                                    onChange={pickSupplier}
                                    noun="pemasok"
                                    onCreate={({ name }) => addSupplier(name)}
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                Penerimaan barang
                                <SearchableSelect
                                    options={open(supplier).map((r) => r.number)}
                                    value={receipt}
                                    onChange={setReceipt}
                                    emptyLabel="Tidak ada penerimaan"
                                    className="w-full"
                                />
                                {!selected && (
                                    <span className="text-sm text-gray-500">
                                        Semua penerimaan pemasok ini sudah difakturkan.
                                    </span>
                                )}
                            </div>
                            <Field name="number" label="Nomor faktur pemasok" placeholder="Sesuai dokumen pemasok" />
                            {selected && (
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b text-gray-500">
                                            <th className="py-2 font-medium">SKU</th>
                                            <th className="py-2 text-right font-medium">Jumlah</th>
                                            <th className="py-2 text-right font-medium">Harga beli</th>
                                            <th className="py-2 text-right font-medium">Subtotal</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selected.lines.map((line) => (
                                            <tr key={line.sku} className="border-b">
                                                <td className="py-2">{line.sku}</td>
                                                <td className="py-2 text-right tabular-nums">
                                                    {formatDecimal(line.qty)}
                                                </td>
                                                <td className="py-2 text-right tabular-nums">
                                                    {formatDecimal(line.cost)}
                                                </td>
                                                <td className="py-2 text-right tabular-nums">
                                                    {formatDecimal(line.qty * line.cost)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </>
                    }
                    aside={
                        <>
                            <FormPanel title="Faktur">
                                <Field
                                    name="date"
                                    label="Tanggal faktur"
                                    type="date"
                                    value={date}
                                    onChange={(event) => setDate(event.target.value)}
                                    required
                                />
                                <div className="flex flex-col gap-1">
                                    Tempo bayar
                                    <QuickSelect
                                        options={activeNames(terms)}
                                        value={term}
                                        onChange={setTerm}
                                        noun="tempo bayar"
                                        fields={[
                                            { name: 'name', label: 'Nama' },
                                            {
                                                name: 'days',
                                                label: 'Jatuh tempo (hari)',
                                                type: 'number',
                                            },
                                        ]}
                                        onCreate={({ name, days }) => addRow(termStore, { name, days: Number(days) })}
                                    />
                                    <span className="text-sm text-gray-500">
                                        Jatuh tempo {dueDateOf(date, days) || '—'}
                                    </span>
                                </div>
                                <Field
                                    name="tax_rate"
                                    label="Pajak masukan (%)"
                                    type="number"
                                    defaultValue={taxRate}
                                    onValueChange={(v) => setTaxRate(Number(v || 0))}
                                />
                            </FormPanel>
                            <FormPanel title="Ringkasan">
                                <dl className="grid grid-cols-2 gap-y-1 text-sm">
                                    <dt className="text-gray-500">Subtotal</dt>
                                    <dd className="text-right tabular-nums">{formatDecimal(subtotal)}</dd>
                                    <dt className="text-gray-500">Pajak {formatDecimal(taxRate)}%</dt>
                                    <dd className="text-right tabular-nums">{formatDecimal(tax)}</dd>
                                    <dt className="font-medium">Total utang</dt>
                                    <dd className="text-right font-medium tabular-nums">
                                        {formatDecimal(subtotal + tax)}
                                    </dd>
                                </dl>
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
