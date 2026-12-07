import { router } from '@inertiajs/react';
import { useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import Field from '@/components/Field';
import Icon from '@/components/Icon';
import FormActions from '@/components/FormActions';
import FormLayout from '@/components/FormLayout';
import FormPanel from '@/components/FormPanel';
import PageHeader from '@/components/PageHeader';
import QuickSelect from '@/components/QuickSelect';
import SearchableSelect from '@/components/SearchableSelect';
import { formatDecimal } from '@/lib/number';

import {
    activeSuppliers,
    addSupplier,
    goodsReceipts,
    imageOf,
    landedUnitCost,
    lastCost,
    receiptBase as base,
    receiptSubtotal,
    skus,
    today,
    warehouses,
    type GoodsReceipt,
} from '../purchases/data';

interface Row {
    key: number;
    sku: string;
    qty: number;
    cost: number;
}

const nextNumber = () => `GRN-${String(goodsReceipts.length + 1).padStart(4, '0')}`;

// Pratinjau: belum mengirim ke server, hanya menampilkan toast lalu kembali ke daftar.
export default function Form({ receipt }: { receipt?: GoodsReceipt }) {
    const counter = useRef(0);
    const blank = (sku = skus[0]): Row => ({
        key: counter.current++,
        sku,
        qty: 0,
        cost: lastCost(sku),
    });
    const [supplier, setSupplier] = useState(receipt?.supplier ?? activeSuppliers()[0]);
    const [warehouse, setWarehouse] = useState(receipt?.warehouse ?? warehouses[0]);
    const [extraCost, setExtraCost] = useState(receipt?.extraCost ?? 0);
    const [rows, setRows] = useState<Row[]>(() =>
        receipt ? receipt.lines.map((l) => ({ key: counter.current++, ...l })) : [blank()],
    );
    const [error, setError] = useState<string>();

    const patch = (key: number, values: Partial<Row>) =>
        setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...values } : r)));
    const draft = { lines: rows, extraCost };
    const subtotal = receiptSubtotal(rows);

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (rows.some((r) => r.qty <= 0)) return setError('Jumlah diterima setiap baris harus lebih dari 0.');
        if (new Set(rows.map((r) => r.sku)).size !== rows.length) return setError('SKU yang sama muncul dua kali.');
        toast.success(receipt ? 'Penerimaan diperbarui.' : 'Penerimaan dicatat.');
        router.visit(base);
    };

    return (
        <div className="p-6">
            <PageHeader
                title={receipt ? `Ubah ${receipt.number}` : 'Penerimaan baru'}
                description="Isi barang yang diterima beserta harga beli dan biaya masuk; HPP persediaan ikut terhitung."
            />
            <form onSubmit={onSubmit}>
                <FormLayout
                    main={
                        <>
                            <div className="flex flex-col gap-1">
                                Pemasok
                                <QuickSelect
                                    options={activeSuppliers()}
                                    value={supplier}
                                    onChange={setSupplier}
                                    noun="pemasok"
                                    onCreate={({ name }) => addSupplier(name)}
                                />
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field
                                    name="date"
                                    label="Tanggal terima"
                                    type="date"
                                    defaultValue={receipt?.date ?? today}
                                    required
                                />
                                <Field name="reference" label="Nomor surat jalan" defaultValue={receipt?.reference} />
                            </div>
                            <label className="flex flex-col gap-1">
                                Catatan
                                <textarea
                                    name="note"
                                    rows={2}
                                    defaultValue={receipt?.note}
                                    className="rounded border px-3 py-2"
                                />
                            </label>
                        </>
                    }
                    below={
                        <div className="flex flex-col gap-3 rounded-lg border bg-surface p-4">
                            <div className="flex items-center justify-between">
                                <h2 className="font-medium">Barang diterima</h2>
                                <button type="button" onClick={() => setRows([...rows, blank()])} className="control">
                                    + Tambah baris
                                </button>
                            </div>
                            {error && <span className="text-sm text-red-600">{error}</span>}
                            {rows.map((row) => (
                                <div
                                    key={row.key}
                                    className="grid items-end gap-3 rounded border p-3 md:grid-cols-[auto_minmax(0,1fr)_7rem_9rem_auto]"
                                >
                                    <img src={imageOf(row.sku)} alt="" className="size-10 rounded object-cover" />
                                    <div className="flex min-w-0 flex-col gap-1">
                                        SKU
                                        <SearchableSelect
                                            options={skus}
                                            value={row.sku}
                                            onChange={(sku) => patch(row.key, { sku, cost: lastCost(sku) })}
                                            className="w-full"
                                        />
                                    </div>
                                    <Field
                                        name="qty"
                                        label="Jumlah"
                                        type="number"
                                        decimals={0}
                                        defaultValue={row.qty || undefined}
                                        onValueChange={(v) => patch(row.key, { qty: Number(v || 0) })}
                                    />
                                    <Field
                                        key={`${row.key}-${row.sku}`}
                                        name="cost"
                                        label="Harga beli"
                                        type="number"
                                        defaultValue={row.cost}
                                        onValueChange={(v) => patch(row.key, { cost: Number(v || 0) })}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setRows(rows.filter((r) => r.key !== row.key))}
                                        disabled={rows.length === 1}
                                        aria-label="Hapus baris"
                                        title="Hapus baris"
                                        className="hover-tint flex h-[42px] w-[42px] items-center justify-center justify-self-start rounded border text-red-600 disabled:opacity-40"
                                    >
                                        <Icon name="trash" />
                                    </button>
                                    <p className="text-sm text-gray-500 md:col-span-5">
                                        HPP per unit termasuk biaya masuk:{' '}
                                        <span className="tabular-nums">
                                            {formatDecimal(landedUnitCost(draft, row))}
                                        </span>
                                    </p>
                                </div>
                            ))}
                        </div>
                    }
                    aside={
                        <>
                            <FormPanel title="Penerimaan">
                                <div className="flex flex-col gap-1">
                                    Gudang tujuan
                                    <SearchableSelect
                                        options={warehouses}
                                        value={warehouse}
                                        onChange={setWarehouse}
                                        className="w-full"
                                    />
                                </div>
                                {receipt && <p className="text-sm tabular-nums text-gray-500">{receipt.number}</p>}
                                {!receipt && <p className="text-sm tabular-nums text-gray-500">{nextNumber()}</p>}
                            </FormPanel>
                            <FormPanel title="Biaya masuk">
                                <Field
                                    name="extra_cost"
                                    label="Ongkos kirim, bea, dll."
                                    type="number"
                                    defaultValue={receipt?.extraCost || undefined}
                                    onValueChange={(v) => setExtraCost(Number(v || 0))}
                                />
                                <p className="text-sm text-gray-500">
                                    Dibagi ke setiap baris sebanding nilainya dan menambah nilai persediaan.
                                </p>
                            </FormPanel>
                            <FormPanel title="Ringkasan">
                                <dl className="grid grid-cols-2 gap-y-1 text-sm">
                                    <dt className="text-gray-500">Subtotal barang</dt>
                                    <dd className="text-right tabular-nums">{formatDecimal(subtotal)}</dd>
                                    <dt className="text-gray-500">Biaya masuk</dt>
                                    <dd className="text-right tabular-nums">{formatDecimal(extraCost)}</dd>
                                    <dt className="font-medium">Nilai persediaan</dt>
                                    <dd className="text-right font-medium tabular-nums">
                                        {formatDecimal(subtotal + extraCost)}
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
