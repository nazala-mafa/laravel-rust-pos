import { router } from '@inertiajs/react';
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { toast } from 'sonner';

import Field from '@/components/Field';
import FormLayout from '@/components/FormLayout';
import FormPanel from '@/components/FormPanel';
import PageHeader from '@/components/PageHeader';
import SearchableSelect from '@/components/SearchableSelect';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { customers } from '../customers/data';
import { base, customerOf, lineTotal, skus, taxes, today, totals, unitPrice, warehouses } from './data';

interface Row {
    key: number;
    sku: string;
    qty: number;
    discount: number;
}

const customerNames = customers.filter((c) => c.active).map((c) => c.name);

// Pratinjau: belum mengirim ke server. "Selesaikan" akan memposting jurnal dan mengurangi stok.
export default function Create() {
    const next = useRef(1);
    const [customer, setCustomer] = useState(customerNames[0]);
    const [warehouse, setWarehouse] = useState(warehouses[0]);
    const [tax, setTax] = useState(taxes[0].name);
    const [rows, setRows] = useState<Row[]>([{ key: 0, sku: skus[0], qty: 1, discount: 0 }]);
    const [error, setError] = useState<string>();

    const update = (key: number, patch: Partial<Row>) =>
        setRows(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));

    const rate = taxes.find((t) => t.name === tax)?.rate ?? 0;
    const sum = totals(rows, customer, rate);
    const profile = customerOf(customer);
    const overLimit =
        !!profile &&
        profile.term !== 'Tunai' &&
        profile.creditLimit > 0 &&
        profile.receivable + sum.total > profile.creditLimit;

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const intent = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value');
        if (rows.every((row) => row.qty <= 0)) {
            setError('Isi jumlah minimal satu baris.');
            return;
        }
        if (intent === 'finish') {
            overLimit
                ? toast.warning('Penjualan melebihi Credit Limit pelanggan, tetap diselesaikan.')
                : toast.success('Penjualan diselesaikan.');
        } else {
            toast.success('Draf penjualan disimpan.');
        }
        router.visit(base);
    };

    return (
        <div className="p-6">
            <PageHeader
                title="Penjualan baru"
                description="Pilih pelanggan dan SKU; harga mengikuti Price List kelompok pelanggan."
            />
            <form onSubmit={onSubmit}>
                <FormLayout
                    main={
                        <>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="flex flex-col gap-1">
                                    Pelanggan
                                    <SearchableSelect
                                        options={customerNames}
                                        value={customer}
                                        onChange={setCustomer}
                                        className="w-full"
                                    />
                                    <span className="text-sm text-gray-500">
                                        {profile?.group} · {profile?.term}
                                    </span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    Gudang
                                    <SearchableSelect
                                        options={warehouses}
                                        value={warehouse}
                                        onChange={setWarehouse}
                                        className="w-full"
                                    />
                                </div>
                                <Field name="date" label="Tanggal" type="date" defaultValue={today} required />
                            </div>

                            <div className="flex items-center justify-between">
                                <h2 className="font-medium">Barang</h2>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setRows([...rows, { key: next.current++, sku: skus[0], qty: 1, discount: 0 }])
                                    }
                                    className="control"
                                >
                                    + Tambah baris
                                </button>
                            </div>
                            {error && <span className="text-sm text-red-600">{error}</span>}

                            {rows.map((row, index) => (
                                <fieldset
                                    key={row.key}
                                    className="grid gap-3 rounded border p-3 md:grid-cols-[minmax(0,2fr)_6rem_6rem_8rem] md:items-start"
                                >
                                    <div className="flex flex-col gap-1">
                                        SKU
                                        <SearchableSelect
                                            options={skus}
                                            value={row.sku}
                                            onChange={(sku) => update(row.key, { sku })}
                                            className="w-full"
                                        />
                                        <span className="text-sm text-gray-500">
                                            Harga {formatDecimal(unitPrice(row.sku, customer))}
                                        </span>
                                    </div>
                                    <Field
                                        name={`lines[${index}][qty]`}
                                        label="Jumlah"
                                        type="number"
                                        decimals={0}
                                        defaultValue={row.qty}
                                        onValueChange={(v) => update(row.key, { qty: Number(v || 0) })}
                                    />
                                    <Field
                                        name={`lines[${index}][discount]`}
                                        label="Diskon %"
                                        type="number"
                                        defaultValue={row.discount}
                                        onValueChange={(v) =>
                                            update(row.key, { discount: Math.min(100, Number(v || 0)) })
                                        }
                                    />
                                    <div className="flex flex-col gap-1 md:text-right">
                                        Subtotal
                                        <span className="py-2 tabular-nums">
                                            {formatDecimal(lineTotal(row, customer))}
                                        </span>
                                    </div>
                                    {rows.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => setRows(rows.filter((r) => r.key !== row.key))}
                                            className="justify-self-start text-sm text-red-600"
                                        >
                                            Hapus baris
                                        </button>
                                    )}
                                </fieldset>
                            ))}
                        </>
                    }
                    aside={
                        <>
                            <FormPanel title="Ringkasan">
                                <div className="flex flex-col gap-1">
                                    Pajak
                                    <SearchableSelect
                                        options={taxes.map((t) => t.name)}
                                        value={tax}
                                        onChange={setTax}
                                        className="w-full"
                                    />
                                </div>
                                <dl className="grid grid-cols-2 gap-y-1 text-sm">
                                    <dt className="text-gray-500">Subtotal</dt>
                                    <dd className="text-right tabular-nums">{formatDecimal(sum.subtotal)}</dd>
                                    <dt className="text-gray-500">Pajak</dt>
                                    <dd className="text-right tabular-nums">{formatDecimal(sum.tax)}</dd>
                                    <dt className="font-medium">Total</dt>
                                    <dd className="text-right font-medium tabular-nums">{formatDecimal(sum.total)}</dd>
                                </dl>
                                {overLimit && (
                                    <p className="rounded bg-red-50 p-2 text-sm text-red-600">
                                        Total ini membuat piutang melebihi Credit Limit{' '}
                                        {formatDecimal(profile?.creditLimit ?? 0)}.
                                    </p>
                                )}
                            </FormPanel>
                            <FormPanel title="Aksi">
                                <button type="submit" name="intent" value="finish" className="btn-primary text-center">
                                    Selesaikan
                                </button>
                                <button type="submit" name="intent" value="draft" className="control justify-center">
                                    Simpan draf
                                </button>
                                <p className="text-sm text-gray-500">
                                    Menyelesaikan penjualan mengurangi stok dan mencatat piutang atau kas.
                                </p>
                            </FormPanel>
                        </>
                    }
                />
            </form>
        </div>
    );
}

Create.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
