import { router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import Field from '@/components/Field';
import FormActions from '@/components/FormActions';
import FormLayout from '@/components/FormLayout';
import FormPanel from '@/components/FormPanel';
import SearchableSelect from '@/components/SearchableSelect';

import { base, directions, skus, warehouses, type Adjustment } from './data';

interface Props {
    adjustment?: Adjustment;
    success: string;
    submit: string;
}

// Pratinjau: belum mengirim ke server, hanya menampilkan toast lalu kembali ke daftar.
export default function Form({ adjustment, success, submit }: Props) {
    const [sku, setSku] = useState(adjustment?.sku ?? skus[0]);
    const [warehouse, setWarehouse] = useState(adjustment?.warehouse ?? warehouses[0]);
    const [direction, setDirection] = useState(adjustment?.direction ?? directions[0]);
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
                        <div className="flex flex-col gap-1">
                            Arah penyesuaian
                            <SearchableSelect
                                options={directions}
                                value={direction}
                                onChange={(value) => setDirection(value as Adjustment['direction'])}
                                className="w-full"
                            />
                        </div>
                        <Field
                            name="quantity"
                            label="Jumlah"
                            type="number"
                            defaultValue={adjustment?.quantity}
                            error={error}
                        />
                        <Field name="reason" label="Alasan" defaultValue={adjustment?.reason} required />
                    </>
                }
                aside={
                    <>
                        <FormPanel title="Transaksi">
                            <Field
                                name="date"
                                label="Tanggal transaksi"
                                type="date"
                                defaultValue={adjustment?.date ?? '2026-12-07'}
                                required
                            />
                            <Field
                                name="unit_cost"
                                label="Biaya satuan (opsional)"
                                type="number"
                                defaultValue={adjustment?.unitCost ?? undefined}
                            />
                        </FormPanel>
                        <FormActions submit={submit} processing={false} cancelHref={base} />
                    </>
                }
            />
        </form>
    );
}
