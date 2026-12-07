import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import ConfirmDialog from '@/components/ConfirmDialog';
import DataTable, { type Column } from '@/components/DataTable';
import Field from '@/components/Field';
import Icon from '@/components/Icon';
import Modal from '@/components/Modal';
import { formatDecimal } from '@/lib/number';

export interface MasterField {
    name: string;
    label: string;
    type?: 'text' | 'number' | 'select' | 'tel' | 'date';
    options?: string[];
    // Ditampilkan setelah angka di tabel, mis. "%" atau " hari".
    suffix?: string;
    optional?: boolean;
    // Kolom turunan: tampil di tabel, tidak diisi di form.
    compute?: (row: MasterRow) => string | number;
}

export type MasterRow = {
    id: number;
    active: boolean;
    [key: string]: string | number | boolean;
};

interface Props {
    // Kata benda tunggal huruf kecil, mis. "pajak" → "Pajak baru", "Pajak disimpan."
    noun: string;
    fields: MasterField[];
    initialRows: MasterRow[];
    exportName: string;
    // Dipanggil setiap baris berubah, mis. untuk menyimpan ke store bersama.
    onChange?: (rows: MasterRow[]) => void;
    // Untuk master milik induk (mis. alamat per pelanggan): hanya baris `visible` yang tampil,
    // dan baris baru memakai `defaults`. Baris lain tetap terjaga di `onChange`.
    visible?: (row: MasterRow) => boolean;
    defaults?: Record<string, string | number>;
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

// Pratinjau: data hanya disimpan di state halaman, belum ke server. Data terpakai dinonaktifkan, bukan dihapus.
export default function MasterCrud({ noun, fields, initialRows, exportName, onChange, visible, defaults }: Props) {
    const [rows, setRows_] = useState(initialRows);
    const setRows = (next: MasterRow[]) => {
        setRows_(next);
        onChange?.(next);
    };
    const [editing, setEditing] = useState<MasterRow | 'new' | null>(null);
    const [deactivating, setDeactivating] = useState<MasterRow | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const close = () => {
        setEditing(null);
        setErrors({});
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const values: Record<string, string | number> = {};
        const found: Record<string, string> = {};

        for (const field of fields.filter((f) => !f.compute)) {
            const raw = String(data.get(field.name) ?? '').trim();
            if (!raw && !field.optional) found[field.name] = `${field.label} wajib diisi.`;
            values[field.name] = field.type === 'number' ? Number(raw || 0) : raw;
        }
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        if (editing === 'new') {
            setRows([...rows, { id: Math.max(0, ...rows.map((r) => r.id)) + 1, active: true, ...defaults, ...values }]);
            toast.success(`${capitalize(noun)} ditambahkan.`);
        } else if (editing) {
            setRows(rows.map((r) => (r.id === editing.id ? { ...r, ...values } : r)));
            toast.success(`${capitalize(noun)} diperbarui.`);
        }
        close();
    };

    const toggle = (row: MasterRow) => {
        setRows(rows.map((r) => (r.id === row.id ? { ...r, active: !r.active } : r)));
        toast.success(row.active ? `${capitalize(noun)} dinonaktifkan.` : `${capitalize(noun)} diaktifkan.`);
        setDeactivating(null);
    };

    const shown = visible ? rows.filter(visible) : rows;

    const columns: Column<MasterRow>[] = [
        ...fields.map<Column<MasterRow>>((field) => ({
            key: field.name,
            label: field.label,
            value: field.compute,
            render:
                field.type === 'number'
                    ? (row) => (
                          <span className="tabular-nums">
                              {formatDecimal((field.compute ? field.compute(row) : row[field.name]) as number)}
                              {field.suffix}
                          </span>
                      )
                    : field.suffix
                      ? (row) => `${field.compute ? field.compute(row) : row[field.name]}${field.suffix}`
                      : field.compute
                        ? (row) => field.compute?.(row)
                        : undefined,
        })),
        {
            key: 'active',
            label: 'Status',
            value: (row) => (row.active ? 'Aktif' : 'Nonaktif'),
            render: (row) => (
                <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        row.active ? 'bg-teal-50 text-teal-800' : 'bg-gray-100 text-gray-500'
                    }`}
                >
                    {row.active ? 'Aktif' : 'Nonaktif'}
                </span>
            ),
        },
        {
            key: 'actions',
            label: '',
            fixed: true,
            render: (row) => (
                <div className="flex justify-end gap-1">
                    <button
                        type="button"
                        onClick={() => setEditing(row)}
                        aria-label="Ubah"
                        title="Ubah"
                        className="hover-tint rounded p-1.5 text-gray-500"
                    >
                        <Icon name="pencil" />
                    </button>
                    <button
                        type="button"
                        onClick={() => (row.active ? setDeactivating(row) : toggle(row))}
                        className="hover-tint rounded px-2 py-1.5 text-sm text-gray-500"
                    >
                        {row.active ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                </div>
            ),
        },
    ];

    return (
        <>
            <div className="mb-3 flex justify-end">
                <button type="button" onClick={() => setEditing('new')} className="btn-primary">
                    {capitalize(noun)} baru
                </button>
            </div>

            <DataTable
                columns={columns}
                paginator={{ data: shown, links: [], from: 1, to: shown.length, total: shown.length, per_page: 10 }}
                rowKey={(row) => row.id}
                searchPlaceholder={`Cari ${noun}…`}
                exportName={exportName}
            />

            <Modal
                open={editing !== null}
                title={editing === 'new' ? `${capitalize(noun)} baru` : `Ubah ${noun}`}
                onClose={close}
            >
                <form onSubmit={submit} className="flex flex-col gap-4">
                    {fields
                        .filter((f) => !f.compute)
                        .map((field, index) =>
                            field.type === 'select' ? (
                                <label key={field.name} className="flex flex-col gap-1">
                                    {field.label}
                                    <select
                                        name={field.name}
                                        defaultValue={
                                            editing && editing !== 'new'
                                                ? String(editing[field.name])
                                                : field.options?.[0]
                                        }
                                        className="rounded border px-3 py-2"
                                    >
                                        {field.options?.map((option) => (
                                            <option key={option}>{option}</option>
                                        ))}
                                    </select>
                                </label>
                            ) : (
                                <Field
                                    key={field.name}
                                    name={field.name}
                                    label={field.label}
                                    type={field.type}
                                    autoFocus={index === 0}
                                    defaultValue={
                                        editing && editing !== 'new' ? String(editing[field.name]) : undefined
                                    }
                                    error={errors[field.name]}
                                />
                            ),
                        )}
                    <div className="flex justify-between gap-2">
                        <button type="button" onClick={close} className="control">
                            Batal
                        </button>
                        <button type="submit" className="btn-primary">
                            Simpan
                        </button>
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                open={deactivating !== null}
                title={`Nonaktifkan ${noun}`}
                confirmLabel="Nonaktifkan"
                onConfirm={() => deactivating && toggle(deactivating)}
                onClose={() => setDeactivating(null)}
            >
                Yakin menonaktifkan <strong>{String(deactivating?.[fields[0].name] ?? '')}</strong>? Data lama tetap
                utuh dan tidak bisa dipilih untuk transaksi baru.
            </ConfirmDialog>
        </>
    );
}
