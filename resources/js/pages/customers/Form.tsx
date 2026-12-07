import { router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import Field from '@/components/Field';
import FormActions from '@/components/FormActions';
import FormLayout from '@/components/FormLayout';
import FormPanel from '@/components/FormPanel';
import SearchableSelect from '@/components/SearchableSelect';

import { base, groups, terms, type Customer } from './data';

interface Props {
    customer?: Customer;
    success: string;
    submit: string;
}

// Pratinjau: belum mengirim ke server, hanya menampilkan toast lalu kembali ke daftar.
export default function Form({ customer, success, submit }: Props) {
    const [group, setGroup] = useState(customer?.group ?? groups[0]);
    const [term, setTerm] = useState(customer?.term ?? terms[0]);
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
        <form onSubmit={onSubmit}>
            <FormLayout
                main={
                    <>
                        <Field name="name" label="Nama" defaultValue={customer?.name} error={errors.name} autoFocus />
                        <div className="flex flex-col gap-1">
                            Kelompok pelanggan
                            <SearchableSelect options={groups} value={group} onChange={setGroup} className="w-full" />
                        </div>
                        <Field name="phone" label="Telepon" defaultValue={customer?.phone} />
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
                                <SearchableSelect options={terms} value={term} onChange={setTerm} className="w-full" />
                            </div>
                            <Field
                                name="credit_limit"
                                label="Credit Limit"
                                type="number"
                                defaultValue={customer?.creditLimit}
                                error={errors.credit_limit}
                            />
                            <p className="text-sm text-gray-500">
                                Diisi 0 bila tanpa batas kredit. Penjualan kredit melewati batas ini akan diperingatkan.
                            </p>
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
    );
}
