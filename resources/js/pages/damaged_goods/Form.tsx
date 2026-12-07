import { router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import Field from '@/components/Field';
import FormActions from '@/components/FormActions';
import FormLayout from '@/components/FormLayout';
import FormPanel from '@/components/FormPanel';
import SearchableSelect from '@/components/SearchableSelect';

import { base, causes, skus, warehouses, type Damage } from './data';

interface Props {
    damage?: Damage;
    success: string;
    submit: string;
}

// Pratinjau: belum mengirim ke server, hanya menampilkan toast lalu kembali ke daftar.
export default function Form({ damage, success, submit }: Props) {
    const [sku, setSku] = useState(damage?.sku ?? skus[0]);
    const [warehouse, setWarehouse] = useState(damage?.warehouse ?? warehouses[0]);
    const [cause, setCause] = useState(damage?.cause ?? causes[0]);
    const [error, setError] = useState<string>();

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        if (Number(data.get('quantity') || 0) <= 0) {
            setError('Jumlah harus lebih dari 0.');
            return;
        }
        toast.success(success);
        router.visit(base);
    };

    return (
        <form onSubmit={onSubmit}>
            <FormLayout
                main={
                    <>
                        <div className="flex flex-col gap-1">
                            SKU
                            <SearchableSelect options={skus} value={sku} onChange={setSku} className="w-full" />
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
                        <Field
                            name="quantity"
                            label="Jumlah rusak"
                            type="number"
                            defaultValue={damage?.quantity}
                            error={error}
                        />
                        <div className="flex flex-col gap-1">
                            Penyebab
                            <SearchableSelect options={causes} value={cause} onChange={setCause} className="w-full" />
                        </div>
                        <Field name="note" label="Catatan" defaultValue={damage?.note} />
                    </>
                }
                aside={
                    <>
                        <FormPanel title="Transaksi">
                            <Field
                                name="date"
                                label="Tanggal kejadian"
                                type="date"
                                defaultValue={damage?.date ?? '2026-12-07'}
                                required
                            />
                            <p className="text-sm text-gray-500">
                                Nilai kerugian dihitung otomatis dari biaya rata-rata SKU dan dijurnal ke Kerugian
                                Barang Rusak.
                            </p>
                        </FormPanel>
                        <FormActions submit={submit} processing={false} cancelHref={base} />
                    </>
                }
            />
        </form>
    );
}
