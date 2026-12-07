import DataTable, { type Column, type Paginator } from '@/components/DataTable';
import PageHeader from '@/components/PageHeader';
import Field from '@/components/Field';
import Icon from '@/components/Icon';
import Modal from '@/components/Modal';
import { formatDecimal } from '@/lib/number';
import { Form } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';

interface Unit {
    id: number;
    name: string;
    base_unit_id: number | null;
    factor_to_base: string | null;
}

interface Props {
    units: Paginator<Unit>;
    base_units: Unit[];
}

export default function Index({ units, base_units }: Props) {
    const [editing, setEditing] = useState<Unit | 'new' | null>(null);
    const [base, setBase] = useState('');
    const baseName = (id: number | null) => base_units.find((unit) => unit.id === id)?.name;

    const open = (unit: Unit | 'new') => {
        setBase(unit === 'new' || !unit.base_unit_id ? '' : String(unit.base_unit_id));
        setEditing(unit);
    };

    const close = () => setEditing(null);

    const columns: Column<Unit>[] = [
        { key: 'name', label: 'Nama' },
        {
            key: 'base',
            label: 'Satuan dasar',
            value: (unit) => baseName(unit.base_unit_id) ?? 'Satuan dasar',
        },
        {
            key: 'conversion',
            label: 'Konversi',
            value: (unit) =>
                unit.base_unit_id
                    ? `1 ${unit.name} = ${formatDecimal(unit.factor_to_base ?? '0')} ${baseName(unit.base_unit_id)}`
                    : '-',
        },
        {
            key: 'actions',
            label: '',
            fixed: true,
            render: (unit) => (
                <div className="flex justify-end gap-1">
                    <button
                        type="button"
                        onClick={() => open(unit)}
                        aria-label="Ubah"
                        title="Ubah"
                        className="hover-tint rounded p-1.5 text-gray-500"
                    >
                        <Icon name="pencil" />
                    </button>
                </div>
            ),
        },
    ];

    const choices = base_units.filter((unit) => editing === 'new' || unit.id !== editing?.id);

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Satuan"
                description="Kelola satuan ukuran produk, seperti pcs, kg, atau liter."
                actions={
                    <button type="button" onClick={() => open('new')} className="btn-primary">
                        Satuan baru
                    </button>
                }
            />

            <DataTable
                columns={columns}
                paginator={units}
                rowKey={(unit) => unit.id}
                searchPlaceholder="Cari satuan…"
                exportName="satuan"
            />

            <Modal open={editing !== null} title={editing === 'new' ? 'Satuan baru' : 'Ubah satuan'} onClose={close}>
                <Form
                    key={editing === 'new' ? 'new' : editing?.id}
                    action={editing === 'new' || !editing ? '/units' : `/units/${editing.id}`}
                    method={editing === 'new' || !editing ? 'post' : 'put'}
                    options={{ preserveScroll: true }}
                    onSuccess={close}
                    className="flex flex-col gap-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <Field
                                name="name"
                                label="Nama"
                                autoFocus
                                defaultValue={editing && editing !== 'new' ? editing.name : ''}
                                error={errors.name}
                            />
                            <label className="flex flex-col gap-1">
                                Dikonversi ke satuan dasar
                                <select
                                    name="base_unit_id"
                                    value={base}
                                    onChange={(event) => setBase(event.target.value)}
                                    className="rounded border px-3 py-2"
                                >
                                    <option value="">Tidak ada (ini satuan dasar)</option>
                                    {choices.map((unit) => (
                                        <option key={unit.id} value={unit.id}>
                                            {unit.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.base_unit_id && (
                                    <span className="text-sm text-red-600">{errors.base_unit_id}</span>
                                )}
                            </label>
                            {base && (
                                <Field
                                    name="factor_to_base"
                                    label="Faktor konversi (1 satuan ini = … satuan dasar)"
                                    type="number"
                                    defaultValue={editing && editing !== 'new' ? (editing.factor_to_base ?? '') : ''}
                                    error={errors.factor_to_base}
                                />
                            )}
                            <div className="flex justify-between gap-2">
                                <button type="button" onClick={close} className="control">
                                    Batal
                                </button>
                                <button type="submit" disabled={processing} className="btn-primary">
                                    Simpan
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </Modal>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
