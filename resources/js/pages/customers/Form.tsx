import { router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import Field from '@/components/Field';
import FormActions from '@/components/FormActions';
import FormLayout from '@/components/FormLayout';
import FormPanel from '@/components/FormPanel';
import MasterCrud from '@/components/MasterCrud';
import QuickSelect from '@/components/QuickSelect';
import Tabs from '@/components/Tabs';
import { formatDecimal } from '@/lib/number';

import {
    activeNames,
    addRow,
    customerAddressStore,
    creditScoreStore,
    customerGroupStore,
    loyaltyStore,
    priceListStore,
    termStore,
    useMaster,
} from '../sales_master/store';
import { base, type Customer } from './data';

interface Props {
    customer?: Customer;
    success: string;
    submit: string;
}

// Pratinjau: belum mengirim ke server, hanya menampilkan toast lalu kembali ke daftar.
export default function Form({ customer, success, submit }: Props) {
    const groups = activeNames(useMaster(customerGroupStore));
    const terms = activeNames(useMaster(termStore));
    const [group, setGroup] = useState(customer?.group ?? groups[0]);
    const programs = activeNames(useMaster(loyaltyStore));
    const [loyalty, setLoyalty] = useState(customer?.loyalty ?? '');
    const [term, setTerm] = useState(customer?.term ?? terms[0]);
    const [tab, setTab] = useState('Data pelanggan');
    const [errors, setErrors] = useState<Record<string, string>>({});

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const found: Record<string, string> = {};
        if (!String(data.get('name') ?? '').trim()) found.name = 'Nama wajib diisi.';
        if (Number(data.get('credit_limit') || 0) < 0) found.credit_limit = 'Credit Limit tidak boleh negatif.';
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        toast.success(success);
        router.visit(base);
    };

    return (
        <>
            {customer && <Tabs tabs={['Data pelanggan', 'Alamat', 'Skor Kredit']} active={tab} onChange={setTab} />}
            {/* Form tetap terpasang saat tab Alamat dibuka agar isian yang belum disimpan tidak hilang. */}
            <form onSubmit={onSubmit} className={tab === 'Alamat' ? 'hidden' : undefined}>
                <FormLayout
                    main={
                        <>
                            <Field
                                name="name"
                                label="Nama"
                                defaultValue={customer?.name}
                                error={errors.name}
                                autoFocus
                            />
                            <div className="flex flex-col gap-1">
                                Kelompok pelanggan
                                <QuickSelect
                                    options={groups}
                                    value={group}
                                    onChange={setGroup}
                                    noun="kelompok pelanggan"
                                    onCreate={({ name }) =>
                                        addRow(customerGroupStore, {
                                            name,
                                            priceList: activeNames(priceListStore.get())[0],
                                        })
                                    }
                                />
                            </div>
                            <Field name="phone" type="tel" label="Telepon" defaultValue={customer?.phone} />
                            <Field name="email" label="Email" type="email" defaultValue={customer?.email} />
                            <label className="flex flex-col gap-1">
                                Alamat
                                <textarea
                                    name="address"
                                    rows={3}
                                    defaultValue={customer?.address}
                                    className="rounded border px-3 py-2"
                                />
                            </label>
                        </>
                    }
                    aside={
                        <>
                            <FormPanel title="Kredit">
                                <div className="flex flex-col gap-1">
                                    Tempo bayar bawaan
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
                                </div>
                                <Field
                                    name="credit_limit"
                                    label="Credit Limit"
                                    type="number"
                                    defaultValue={customer?.creditLimit}
                                    error={errors.credit_limit}
                                />
                                <p className="text-sm text-gray-500">
                                    Diisi 0 bila tanpa batas kredit. Penjualan kredit melewati batas ini akan
                                    diperingatkan.
                                </p>
                            </FormPanel>
                            <FormPanel title="Loyalti">
                                <div className="flex flex-col gap-1">
                                    Program loyalti
                                    <QuickSelect
                                        options={programs}
                                        value={loyalty}
                                        onChange={setLoyalty}
                                        noun="program loyalti"
                                        clearable
                                        emptyLabel="Tidak ikut program"
                                        fields={[
                                            { name: 'name', label: 'Nama program' },
                                            { name: 'spend', label: 'Belanja per 1 poin', type: 'number' },
                                            { name: 'redeem', label: 'Nilai tukar 1 poin', type: 'number' },
                                        ]}
                                        onCreate={({ name, spend, redeem }) =>
                                            addRow(loyaltyStore, { name, spend: Number(spend), redeem: Number(redeem) })
                                        }
                                    />
                                </div>
                                {customer && (
                                    <p className="text-sm text-gray-500">
                                        Saldo {formatDecimal(customer.points)} poin.
                                    </p>
                                )}
                            </FormPanel>
                            {customer && (
                                <FormPanel title="Kode">
                                    <p className="text-sm tabular-nums">{customer.code}</p>
                                </FormPanel>
                            )}
                            <FormActions submit={submit} processing={false} cancelHref={base} />
                        </>
                    }
                />
            </form>
            {/* Di luar <form>: modal MasterCrud punya <form> sendiri dan event submit-nya naik lewat portal. */}
            {customer && tab === 'Alamat' && (
                <MasterCrud
                    noun="alamat"
                    exportName={`alamat-${customer.code}`}
                    fields={[
                        { name: 'label', label: 'Label' },
                        { name: 'kind', label: 'Jenis', type: 'select', options: ['Tagih', 'Kirim'] },
                        { name: 'address', label: 'Alamat' },
                    ]}
                    initialRows={customerAddressStore.get()}
                    onChange={customerAddressStore.set}
                    visible={(row) => row.customer === customer.name}
                    defaults={{ customer: customer.name }}
                />
            )}
            {customer && tab === 'Skor Kredit' && (
                <MasterCrud
                    noun="skor kredit"
                    exportName={`skor-kredit-${customer.code}`}
                    fields={[
                        { name: 'score', label: 'Skor', type: 'number' },
                        { name: 'risk', label: 'Risiko', type: 'select', options: ['Rendah', 'Sedang', 'Tinggi'] },
                    ]}
                    initialRows={creditScoreStore.get()}
                    onChange={creditScoreStore.set}
                    visible={(row) => row.customer === customer.name}
                    defaults={{ customer: customer.name }}
                />
            )}
        </>
    );
}
