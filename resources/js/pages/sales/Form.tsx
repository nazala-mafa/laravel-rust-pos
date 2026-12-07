import { Link, router } from '@inertiajs/react';
import { useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import Field from '@/components/Field';
import FormLayout from '@/components/FormLayout';
import FormPanel from '@/components/FormPanel';
import Icon from '@/components/Icon';
import Modal from '@/components/Modal';
import PageHeader from '@/components/PageHeader';
import ProductCatalog from '@/components/ProductCatalog';
import QuickAddModal from '@/components/QuickAddModal';
import SearchableSelect from '@/components/SearchableSelect';
import { formatDecimal } from '@/lib/number';

import QuickSelect from '@/components/QuickSelect';
import {
    activeNames,
    addRow,
    channelStore,
    customerAddressStore,
    discountTypeStore,
    priceListStore,
    salesRepStore,
    taxStore,
    termStore,
    useMaster,
} from '../sales_master/store';
import { customers as seedCustomers, type Customer } from '../customers/data';
import {
    addressesOf,
    addressOf,
    commissionOf,
    creditScoreOf,
    base,
    catalog,
    dueDateOf,
    imageOf,
    lineTotal,
    loyaltyOf,
    pointsEarned,
    ruleOf,
    skus,
    TAX_INCLUSIVE,
    taxes as activeTaxes,
    termDays,
    today,
    totals,
    unitPrice,
    type Sale,
    warehouses as seedWarehouses,
} from './data';

interface Row {
    key: number;
    sku: string;
    qty: number;
    discount: number;
    v: number; // naik saat qty diubah dari pencarian, agar input jumlah dirender ulang
}

type SearchMode = 'dropdown' | 'catalog';
const settingsKey = 'sales.create.settings';
const defaults = { mode: 'dropdown' as SearchMode, pageSize: 8, columns: 3, showImage: true };

// Kelas Tailwind harus tertulis utuh agar ikut terbuild; di layar sempit kolom berkurang otomatis.
const columnClass: Record<number, string> = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 lg:grid-cols-4',
    5: 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-5',
    6: 'grid-cols-2 lg:grid-cols-4 xl:grid-cols-6',
};

function loadSettings() {
    try {
        return { ...defaults, ...JSON.parse(localStorage.getItem(settingsKey) ?? '{}') };
    } catch {
        return defaults;
    }
}

// Pratinjau: belum mengirim ke server. "Selesaikan" akan memposting jurnal dan mengurangi stok.
export default function Form({ sale }: { sale?: Sale }) {
    const next = useRef(sale ? sale.lines.length : 1);
    const [customers, setCustomers] = useState<Customer[]>(seedCustomers);
    const [warehouses, setWarehouses] = useState(seedWarehouses);
    useMaster(taxStore);
    const taxes = activeTaxes();
    const [settings, setSettings] = useState(loadSettings);
    const [configOpen, setConfigOpen] = useState(false);
    const reps = activeNames(useMaster(salesRepStore));
    const channels = activeNames(useMaster(channelStore));
    const [quick, setQuick] = useState<'customer' | 'warehouse' | 'tax'>();
    const customerNames = customers.filter((c) => c.active).map((c) => c.name);
    const [customer, setCustomer] = useState(sale?.customer ?? customerNames[0]);
    const terms = activeNames(useMaster(termStore));
    useMaster(customerAddressStore);
    const firstLabel = (name: string, kind: 'Tagih' | 'Kirim') => String(addressesOf(name, kind)[0]?.label ?? '');
    const termOf = (name: string) => customers.find((c) => c.name === name)?.term ?? '';
    const [term, setTerm] = useState(sale?.term ?? termOf(customer));
    const [billing, setBilling] = useState(sale?.billingAddress ?? firstLabel(customer, 'Tagih'));
    const [shipping, setShipping] = useState(sale?.shippingAddress ?? firstLabel(customer, 'Kirim'));
    // Ganti pelanggan = ganti tempo bawaan dan alamat, karena alamat milik pelanggan tertentu.
    const changeCustomer = (name: string) => {
        setCustomer(name);
        setTerm(termOf(name));
        setBilling(firstLabel(name, 'Tagih'));
        setShipping(firstLabel(name, 'Kirim'));
    };
    const [warehouse, setWarehouse] = useState(sale?.warehouse ?? warehouses[0]);
    const [rep, setRep] = useState(sale?.salesRep ?? '');
    const [channelName, setChannelName] = useState(sale?.channel ?? '');
    const channel = channelName || undefined;
    const [date, setDate] = useState(sale?.date ?? today);
    useMaster(discountTypeStore);
    const discountTypes = activeNames(discountTypeStore.get());
    const [discountName, setDiscountName] = useState(sale?.discountType ?? '');
    const profile = customers.find((c) => c.name === customer);
    const program = loyaltyOf(customer);
    const [redeem, setRedeem] = useState(sale?.redeemPoints ?? 0);
    const redeemPoints = program ? Math.min(redeem, profile?.points ?? 0) : 0;
    const pricing = { customer, channel, date, discountType: discountName || undefined, redeemPoints };
    const [tax, setTax] = useState(
        taxes.find((t) => t.rate === sale?.taxRate && t.inclusive === !!sale?.taxInclusive)?.name ?? taxes[0].name,
    );
    const [rows, setRows] = useState<Row[]>(
        sale
            ? sale.lines.map((line, key) => ({ ...line, key, v: 0 }))
            : [{ key: 0, sku: skus[0], qty: 1, discount: 0, v: 0 }],
    );
    const [error, setError] = useState<string>();

    const update = (key: number, patch: Partial<Row>) =>
        setRows(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));

    const saveSettings = (patch: Partial<typeof defaults>) => {
        const next = { ...settings, ...patch };
        setSettings(next);
        localStorage.setItem(settingsKey, JSON.stringify(next));
    };

    const wide = settings.columns === 1;

    const addSku = (sku: string) => {
        const existing = rows.find((row) => row.sku === sku);
        setRows(
            existing
                ? rows.map((row) => (row === existing ? { ...row, qty: row.qty + 1, v: row.v + 1 } : row))
                : [...rows, { key: next.current++, sku, qty: 1, discount: 0, v: 0 }],
        );
    };

    const taxOption = taxes.find((t) => t.name === tax);
    const rate = taxOption?.rate ?? 0; // tanpa pajak = 0
    const sum = totals(rows, pricing, rate, taxOption?.inclusive);
    const overLimit =
        !!profile &&
        termDays(term) > 0 &&
        profile.creditLimit > 0 &&
        profile.receivable + sum.total > profile.creditLimit;
    const credit = creditScoreOf(customer);
    const highRisk = credit?.risk === 'Tinggi' && termDays(term) > 0;
    const commission = commissionOf(rows, pricing, rep);
    const earned = pointsEarned(rows, pricing);

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const intent = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value');
        if (rows.every((row) => row.qty <= 0)) {
            setError('Isi jumlah minimal satu baris.');
            return;
        }
        if (intent === 'finish') {
            overLimit || highRisk
                ? toast.warning(
                      overLimit
                          ? 'Penjualan melebihi Credit Limit pelanggan, tetap diselesaikan.'
                          : 'Skor kredit pelanggan berisiko tinggi, tetap diselesaikan.',
                  )
                : toast.success('Penjualan diselesaikan.');
        } else {
            toast.success(sale ? 'Draf penjualan diperbarui.' : 'Draf penjualan disimpan.');
        }
        router.visit(base);
    };

    return (
        <div className="p-6">
            <PageHeader
                title={sale ? `Ubah ${sale.number}` : 'Penjualan baru'}
                description={
                    sale
                        ? 'Perbarui draf faktur sebelum diselesaikan.'
                        : 'Pilih pelanggan dan SKU; harga mengikuti Price List, lalu Aturan Harga yang berlaku.'
                }
                actions={
                    <button
                        type="button"
                        onClick={() => setConfigOpen(true)}
                        className="control"
                        aria-label="Pengaturan form"
                    >
                        <Icon name="settings" />
                        Pengaturan
                    </button>
                }
            />
            <form onSubmit={onSubmit}>
                <FormLayout
                    main={
                        <>
                            <div className="flex flex-col gap-1">
                                Cari produk
                                {settings.mode === 'catalog' ? (
                                    <ProductCatalog
                                        items={catalog.map((item) => ({
                                            ...item,
                                            price: unitPrice(item.sku, customer, channel, date),
                                        }))}
                                        pageSize={settings.pageSize}
                                        showImage={settings.showImage}
                                        onPick={addSku}
                                    />
                                ) : (
                                    <SearchableSelect
                                        options={skus}
                                        value="Ketik nama atau SKU untuk menambah barang…"
                                        onChange={addSku}
                                        className="w-full"
                                    />
                                )}
                            </div>
                        </>
                    }
                    below={
                        <>
                            <h2 className="font-medium">Barang</h2>
                            {error && <span className="text-sm text-red-600">{error}</span>}

                            <div className={`grid gap-3 ${columnClass[settings.columns] ?? columnClass[3]}`}>
                                {rows.map((row, index) => (
                                    <fieldset
                                        key={row.key}
                                        className={`flex flex-col gap-3 overflow-hidden rounded-lg border bg-surface ${
                                            wide ? 'md:flex-row md:items-center md:gap-4' : ''
                                        }`}
                                    >
                                        {settings.showImage && (
                                            <img
                                                src={imageOf(row.sku)}
                                                alt=""
                                                className={`aspect-square w-full object-cover ${wide ? 'md:aspect-auto md:w-24 md:shrink-0 md:self-stretch' : ''}`}
                                            />
                                        )}
                                        <div
                                            className={`min-w-0 px-3 ${settings.showImage ? '' : 'pt-3'} ${wide ? 'md:flex-1 md:py-3' : ''}`}
                                        >
                                            <p className="font-medium">{row.sku}</p>
                                            <span className="text-sm text-gray-500">
                                                Harga {formatDecimal(unitPrice(row.sku, customer, channel, date))}
                                            </span>
                                            {ruleOf(row, pricing) && (
                                                <span className="block text-sm text-teal-700">
                                                    {ruleOf(row, pricing)?.name} −
                                                    {formatDecimal(Number(ruleOf(row, pricing)?.discount))}%
                                                </span>
                                            )}
                                        </div>
                                        <div
                                            className={`grid grid-cols-2 gap-2 px-3 ${wide ? 'md:w-96 md:shrink-0 md:grid-cols-3 md:py-3' : ''}`}
                                        >
                                            <Field
                                                key={`${row.key}-${row.v}`}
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
                                            {wide && (
                                                <label className="flex flex-col gap-1">
                                                    Subtotal
                                                    <input
                                                        disabled
                                                        value={formatDecimal(lineTotal(row, pricing))}
                                                        className="rounded border bg-black/5 px-3 py-2 text-right tabular-nums"
                                                    />
                                                </label>
                                            )}
                                        </div>
                                        {(!wide || rows.length > 1) && (
                                            <div
                                                className={`mt-auto flex items-center border-t p-3 ${
                                                    wide
                                                        ? 'justify-end md:w-20 md:shrink-0 md:border-t-0 md:pl-0'
                                                        : 'justify-between'
                                                }`}
                                            >
                                                {!wide && (
                                                    <span className="font-medium tabular-nums">
                                                        {formatDecimal(lineTotal(row, pricing))}
                                                    </span>
                                                )}
                                                {rows.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setRows(rows.filter((r) => r.key !== row.key))}
                                                        aria-label="Hapus baris"
                                                        title="Hapus"
                                                        className="hover-tint flex h-[42px] w-[42px] items-center justify-center rounded border text-red-600"
                                                    >
                                                        <Icon name="trash" />
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </fieldset>
                                ))}
                            </div>
                        </>
                    }
                    aside={
                        <>
                            <FormPanel title="Informasi">
                                <div className="flex flex-col gap-1">
                                    Pelanggan
                                    <SearchableSelect
                                        options={customerNames}
                                        value={customer}
                                        onChange={changeCustomer}
                                        createLabel="Tambah pelanggan"
                                        onCreate={() => setQuick('customer')}
                                        className="w-full"
                                    />
                                    <span className="text-sm text-gray-500">
                                        {profile?.group} · {profile?.term}
                                        {credit ? ` · Skor kredit ${credit.score} (${credit.risk})` : ''}
                                        {program ? ` · ${program.name}` : ''}
                                    </span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    Tempo bayar
                                    <QuickSelect
                                        options={terms}
                                        value={term}
                                        onChange={setTerm}
                                        noun="tempo bayar"
                                        fields={[
                                            { name: 'name', label: 'Nama' },
                                            { name: 'days', label: 'Jatuh tempo (hari)', type: 'number' },
                                        ]}
                                        onCreate={({ name, days }) => addRow(termStore, { name, days: Number(days) })}
                                    />
                                    <span className="text-sm text-gray-500">
                                        Jatuh tempo {dueDateOf(date, term) || '—'}
                                    </span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    Alamat tagih
                                    <QuickSelect
                                        options={addressesOf(customer, 'Tagih').map((a) => String(a.label))}
                                        value={billing}
                                        onChange={setBilling}
                                        noun="alamat tagih"
                                        clearable
                                        emptyLabel="Alamat utama pelanggan"
                                        fields={[
                                            { name: 'label', label: 'Label' },
                                            { name: 'address', label: 'Alamat' },
                                        ]}
                                        onCreate={({ label, address }) =>
                                            addRow(
                                                customerAddressStore,
                                                { customer, kind: 'Tagih', label, address },
                                                'label',
                                            )
                                        }
                                    />
                                    <span className="text-sm text-gray-500">{addressOf(customer, billing)}</span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    Alamat kirim
                                    <QuickSelect
                                        options={addressesOf(customer, 'Kirim').map((a) => String(a.label))}
                                        value={shipping}
                                        onChange={setShipping}
                                        noun="alamat kirim"
                                        clearable
                                        emptyLabel="Alamat utama pelanggan"
                                        fields={[
                                            { name: 'label', label: 'Label' },
                                            { name: 'address', label: 'Alamat' },
                                        ]}
                                        onCreate={({ label, address }) =>
                                            addRow(
                                                customerAddressStore,
                                                { customer, kind: 'Kirim', label, address },
                                                'label',
                                            )
                                        }
                                    />
                                    <span className="text-sm text-gray-500">{addressOf(customer, shipping)}</span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    Gudang
                                    <SearchableSelect
                                        options={warehouses}
                                        value={warehouse}
                                        onChange={setWarehouse}
                                        createLabel="Tambah gudang"
                                        onCreate={() => setQuick('warehouse')}
                                        className="w-full"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    Sales
                                    <QuickSelect
                                        options={reps}
                                        value={rep}
                                        onChange={setRep}
                                        noun="sales"
                                        clearable
                                        emptyLabel="Tanpa sales"
                                        fields={[
                                            { name: 'name', label: 'Nama' },
                                            { name: 'phone', label: 'Telepon', type: 'tel', required: false },
                                            { name: 'area', label: 'Wilayah', required: false },
                                        ]}
                                        onCreate={({ name, phone, area }) =>
                                            addRow(salesRepStore, { name, phone: phone ?? '', area: area ?? '' })
                                        }
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    Kanal
                                    <QuickSelect
                                        options={channels}
                                        value={channelName}
                                        onChange={setChannelName}
                                        noun="kanal"
                                        clearable
                                        emptyLabel="Tanpa kanal"
                                        onCreate={({ name }) =>
                                            addRow(channelStore, {
                                                name,
                                                kind: 'Toko',
                                                priceList: activeNames(priceListStore.get())[0],
                                            })
                                        }
                                    />
                                    <span className="text-sm text-gray-500">
                                        {channel
                                            ? `Harga mengikuti ${channelStore.get().find((c) => c.name === channel)?.priceList}`
                                            : 'Harga mengikuti kelompok pelanggan'}
                                    </span>
                                </div>
                                <Field
                                    name="date"
                                    label="Tanggal"
                                    type="date"
                                    value={date}
                                    onChange={(event) => setDate(event.target.value)}
                                    required
                                />
                            </FormPanel>
                            <FormPanel title="Ringkasan">
                                <div className="flex flex-col gap-1">
                                    Pajak
                                    <SearchableSelect
                                        options={taxes.map((t) => t.name)}
                                        value={tax}
                                        onChange={setTax}
                                        createLabel="Tambah pajak"
                                        onCreate={() => setQuick('tax')}
                                        clearable
                                        emptyLabel="Tanpa pajak"
                                        className="w-full"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    Jenis diskon
                                    <QuickSelect
                                        options={discountTypes}
                                        value={discountName}
                                        onChange={setDiscountName}
                                        noun="jenis diskon"
                                        clearable
                                        emptyLabel="Tanpa diskon"
                                        fields={[
                                            { name: 'name', label: 'Nama' },
                                            { name: 'value', label: 'Nilai (persen)', type: 'number' },
                                        ]}
                                        onCreate={({ name, value }) =>
                                            addRow(discountTypeStore, { name, kind: 'Persen', value: Number(value) })
                                        }
                                    />
                                </div>
                                <dl className="grid grid-cols-2 gap-y-1 text-sm">
                                    <dt className="text-gray-500">Subtotal</dt>
                                    <dd className="text-right tabular-nums">{formatDecimal(sum.subtotal)}</dd>
                                    {sum.discount > 0 && (
                                        <>
                                            <dt className="text-gray-500">Diskon</dt>
                                            <dd className="text-right tabular-nums">−{formatDecimal(sum.discount)}</dd>
                                        </>
                                    )}
                                    <dt className="text-gray-500">Pajak</dt>
                                    <dd className="text-right tabular-nums">{formatDecimal(sum.tax)}</dd>
                                    {sum.pointsValue > 0 && (
                                        <>
                                            <dt className="text-gray-500">Tukar {formatDecimal(redeemPoints)} poin</dt>
                                            <dd className="text-right tabular-nums">
                                                −{formatDecimal(sum.pointsValue)}
                                            </dd>
                                        </>
                                    )}
                                    <dt className="font-medium">Total</dt>
                                    <dd className="text-right font-medium tabular-nums">{formatDecimal(sum.total)}</dd>
                                    {rep && (
                                        <>
                                            <dt className="text-gray-500">Komisi {rep}</dt>
                                            <dd className="text-right tabular-nums">{formatDecimal(commission)}</dd>
                                        </>
                                    )}
                                    {program && (
                                        <>
                                            <dt className="text-gray-500">Poin diperoleh</dt>
                                            <dd className="text-right tabular-nums">{formatDecimal(earned)}</dd>
                                        </>
                                    )}
                                </dl>
                                {program && (
                                    <div className="flex flex-col gap-1">
                                        <Field
                                            key={customer}
                                            name="redeem_points"
                                            label="Tukar poin"
                                            type="number"
                                            decimals={0}
                                            defaultValue={redeem}
                                            onValueChange={(v) => setRedeem(Number(v || 0))}
                                        />
                                        <span className="text-sm text-gray-500">
                                            Saldo {formatDecimal(profile?.points ?? 0)} poin · 1 poin ={' '}
                                            {formatDecimal(Number(program.redeem))}
                                        </span>
                                    </div>
                                )}
                                {highRisk && (
                                    <p className="rounded bg-red-50 p-2 text-sm text-red-600">
                                        Skor kredit {credit?.score} (risiko {String(credit?.risk).toLowerCase()}) untuk
                                        penjualan kredit.
                                    </p>
                                )}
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
                                <Link href={base} className="control justify-center">
                                    Kembali
                                </Link>
                                <p className="text-sm text-gray-500">
                                    Menyelesaikan penjualan mengurangi stok dan mencatat piutang atau kas.
                                </p>
                            </FormPanel>
                        </>
                    }
                />
            </form>

            <Modal open={configOpen} title="Pengaturan form" onClose={() => setConfigOpen(false)}>
                <div className="flex flex-col gap-4 text-sm">
                    <fieldset className="flex flex-col gap-2">
                        <legend className="mb-1">Mode cari produk</legend>
                        {(
                            [
                                ['dropdown', 'Dropdown (daftar teks)'],
                                ['catalog', 'Katalog gambar (kartu, gulir tak terbatas)'],
                            ] as const
                        ).map(([value, text]) => (
                            <label key={value} className="flex items-center gap-2">
                                <input
                                    type="radio"
                                    name="mode"
                                    checked={settings.mode === value}
                                    onChange={() => saveSettings({ mode: value })}
                                />
                                {text}
                            </label>
                        ))}
                    </fieldset>
                    <label className="flex flex-col gap-1">
                        Item per muat (katalog)
                        <select
                            value={settings.pageSize}
                            onChange={(event) => saveSettings({ pageSize: Number(event.target.value) })}
                            className="rounded border px-3 py-2"
                        >
                            {[8, 12, 16, 24].map((n) => (
                                <option key={n} value={n}>
                                    {n}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={settings.showImage}
                            onChange={(event) => saveSettings({ showImage: event.target.checked })}
                        />
                        Tampilkan gambar produk
                    </label>
                    <label className="flex flex-col gap-1">
                        Kolom daftar barang
                        <select
                            value={settings.columns}
                            onChange={(event) => saveSettings({ columns: Number(event.target.value) })}
                            className="rounded border px-3 py-2"
                        >
                            {Object.keys(columnClass).map((n) => (
                                <option key={n} value={n}>
                                    {n} kolom
                                </option>
                            ))}
                        </select>
                    </label>
                    <button type="button" onClick={() => setConfigOpen(false)} className="btn-primary self-end">
                        Selesai
                    </button>
                </div>
            </Modal>
            <QuickAddModal
                open={quick === 'customer'}
                title="Tambah pelanggan"
                fields={[
                    { name: 'name', label: 'Nama' },
                    { name: 'phone', label: 'Telepon', type: 'tel', required: false },
                ]}
                onClose={() => setQuick(undefined)}
                onSave={({ name, phone }) => {
                    const id = Math.max(...customers.map((c) => c.id)) + 1;
                    setCustomers([
                        ...customers,
                        {
                            id,
                            code: `CUST-${String(id).padStart(4, '0')}`,
                            name: name.trim(),
                            group: 'Umum',
                            term: 'Tunai',
                            phone: phone ?? '',
                            email: '',
                            address: '',
                            loyalty: '',
                            points: 0,
                            creditLimit: 0,
                            receivable: 0,
                            active: true,
                        },
                    ]);
                    changeCustomer(name.trim());
                    toast.success('Pelanggan ditambahkan.');
                }}
            />
            <QuickAddModal
                open={quick === 'warehouse'}
                title="Tambah gudang"
                fields={[{ name: 'name', label: 'Nama gudang' }]}
                onClose={() => setQuick(undefined)}
                onSave={({ name }) => {
                    setWarehouses([...warehouses, name.trim()]);
                    setWarehouse(name.trim());
                    toast.success('Gudang ditambahkan.');
                }}
            />
            <QuickAddModal
                open={quick === 'tax'}
                title="Tambah pajak"
                fields={[
                    { name: 'name', label: 'Nama pajak' },
                    { name: 'rate', label: 'Tarif (%)', type: 'number' },
                    {
                        name: 'mode',
                        label: 'Harga',
                        type: 'select',
                        options: ['Belum termasuk pajak', TAX_INCLUSIVE],
                    },
                ]}
                onClose={() => setQuick(undefined)}
                onSave={({ name, rate, mode }) => {
                    taxStore.set([
                        ...taxStore.get(),
                        {
                            id: Math.max(0, ...taxStore.get().map((t) => t.id)) + 1,
                            active: true,
                            name: name.trim(),
                            rate: Math.min(100, Number(rate)),
                            mode: mode || 'Belum termasuk pajak',
                        },
                    ]);
                    setTax(name.trim());
                    toast.success('Pajak ditambahkan.');
                }}
            />
        </div>
    );
}
