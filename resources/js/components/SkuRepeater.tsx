import { useRef, useState } from 'react';

import Field from '@/components/Field';

export interface Unit {
    id: number;
    name: string;
}

export interface Sku {
    id?: number;
    code: string;
    variant: string | null;
    unit_id: number;
    min_stock: number | null;
}

interface Props {
    units: Unit[];
    initial?: Sku[];
    errors: Record<string, string>;
}

interface Row {
    key: number;
    sku: Partial<Sku>;
}

// Baris SKU produk. Baris lama membawa id agar server memperbarui, bukan membuat ulang; baris yang dihapus dihapus di server.
export default function SkuRepeater({ units, initial = [], errors }: Props) {
    const next = useRef(0);
    const blank = (): Row => ({ key: next.current++, sku: { unit_id: units[0]?.id } });
    const [rows, setRows] = useState<Row[]>(() =>
        initial.length > 0 ? initial.map((sku) => ({ key: next.current++, sku })) : [blank()],
    );

    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
                <h2 className="font-medium">SKU</h2>
                <button type="button" onClick={() => setRows([...rows, blank()])} className="control">
                    + Tambah SKU
                </button>
            </div>
            {errors.skus && <span className="text-sm text-red-600">{errors.skus}</span>}
            {units.length === 0 && (
                <p className="text-sm text-red-600">
                    Belum ada satuan. Tambahkan lewat menu Persediaan › Master Data › Satuan.
                </p>
            )}

            {rows.map(({ key, sku }, index) => (
                <fieldset key={key} className="grid gap-3 rounded border p-3 md:grid-cols-2">
                    {sku.id && <input type="hidden" name={`skus[${index}][id]`} value={sku.id} />}
                    <Field
                        name={`skus[${index}][code]`}
                        label="Kode SKU"
                        defaultValue={sku.code}
                        error={errors[`skus.${index}.code`]}
                    />
                    <Field
                        name={`skus[${index}][variant]`}
                        label="Varian (ukuran, warna, …)"
                        defaultValue={sku.variant ?? ''}
                        error={errors[`skus.${index}.variant`]}
                    />
                    <label className="flex flex-col gap-1">
                        Satuan dasar
                        <select
                            name={`skus[${index}][unit_id]`}
                            defaultValue={sku.unit_id}
                            className="rounded border px-3 py-2"
                        >
                            {units.map((unit) => (
                                <option key={unit.id} value={unit.id}>
                                    {unit.name}
                                </option>
                            ))}
                        </select>
                        {errors[`skus.${index}.unit_id`] && (
                            <span className="text-sm text-red-600">{errors[`skus.${index}.unit_id`]}</span>
                        )}
                    </label>
                    <Field
                        name={`skus[${index}][min_stock]`}
                        label="Stok minimum"
                        type="number"
                        decimals={0}
                        defaultValue={sku.min_stock ?? ''}
                        error={errors[`skus.${index}.min_stock`]}
                    />
                    {rows.length > 1 && (
                        <button
                            type="button"
                            onClick={() => setRows(rows.filter((row) => row.key !== key))}
                            className="justify-self-start text-sm text-red-600"
                        >
                            Hapus SKU
                        </button>
                    )}
                </fieldset>
            ))}
        </div>
    );
}
