import { router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import Field from '@/components/Field';
import FormActions from '@/components/FormActions';
import FormLayout from '@/components/FormLayout';
import FormPanel from '@/components/FormPanel';
import QuickSelect from '@/components/QuickSelect';

import { activeNames, addRow, termStore, useMaster } from '../sales_master/store';
import { supplierBase as base, supplierCategoryStore, type Supplier } from '../purchases/data';

interface Props {
    supplier?: Supplier;
    success: string;
}

// Pratinjau: belum mengirim ke server, hanya menampilkan toast lalu kembali ke daftar.
export default function Form({ supplier, success }: Props) {
    const categories = activeNames(useMaster(supplierCategoryStore));
    const terms = activeNames(useMaster(termStore));
    const [category, setCategory] = useState(supplier?.category ?? categories[0]);
    const [term, setTerm] = useState(supplier?.term ?? terms[0]);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const found: Record<string, string> = {};
        if (!String(data.get('name') ?? '').trim()) found.name = 'Nama wajib diisi.';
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
                        <Field name="name" label="Nama" defaultValue={supplier?.name} error={errors.name} autoFocus />
                        <Field name="phone" type="tel" label="Telepon" defaultValue={supplier?.phone} />
                        <Field name="email" type="email" label="Email" defaultValue={supplier?.email} />
                        <label className="flex flex-col gap-1">
                            Alamat
                            <textarea
                                name="address"
                                rows={3}
                                defaultValue={supplier?.address}
                                className="rounded border px-3 py-2"
                            />
                        </label>
                    </>
                }
                aside={
                    <>
                        <FormPanel title="Klasifikasi">
                            <div className="flex flex-col gap-1">
                                Kategori pemasok
                                <QuickSelect
                                    options={categories}
                                    value={category}
                                    onChange={setCategory}
                                    noun="kategori pemasok"
                                    onCreate={({ name }) => addRow(supplierCategoryStore, { name })}
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                Tempo bayar bawaan
                                <QuickSelect
                                    options={terms}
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
                            </div>
                        </FormPanel>
                        {supplier && (
                            <FormPanel title="Kode">
                                <p className="text-sm tabular-nums">{supplier.code}</p>
                            </FormPanel>
                        )}
                        <FormActions submit="Simpan" processing={false} cancelHref={base} />
                    </>
                }
            />
        </form>
    );
}
