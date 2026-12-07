import { useState, type FormEvent, type ReactNode } from 'react';
import { toast } from 'sonner';

import Badge from '@/components/Badge';
import ConfirmDialog from '@/components/ConfirmDialog';
import Field from '@/components/Field';
import Icon from '@/components/Icon';
import Modal from '@/components/Modal';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { accountTypes, accounts as seed, depthOf, type Account, type AccountType } from '../accounting/data';

// Pratinjau: pohon akun hanya disimpan di state halaman. Akun terpakai dinonaktifkan, bukan dihapus.
export default function Index() {
    const [rows, setRows] = useState(seed);
    const [editing, setEditing] = useState<Account | 'new' | null>(null);
    const [deactivating, setDeactivating] = useState<Account | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const close = () => {
        setEditing(null);
        setErrors({});
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const code = String(data.get('code') ?? '').trim();
        const name = String(data.get('name') ?? '').trim();
        const parent = String(data.get('parent') ?? '');
        const found: Record<string, string> = {};
        if (!code) found.code = 'Kode wajib diisi.';
        else if (editing === 'new' && rows.some((r) => r.code === code)) found.code = 'Kode sudah dipakai.';
        if (!name) found.name = 'Nama wajib diisi.';
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        const parentRow = rows.find((r) => r.code === parent);
        if (editing === 'new') {
            const type = parentRow?.type ?? (String(data.get('type')) as AccountType);
            const next = {
                code,
                name,
                type,
                parent: parent || undefined,
                header: data.get('header') === 'on',
                active: true,
            };
            // Sisipkan setelah baris terakhir keluarga induknya agar pohon tetap berurutan.
            const next_rows = [...rows, next].sort((a, b) => a.code.localeCompare(b.code));
            setRows(next_rows);
            toast.success('Akun ditambahkan.');
        } else if (editing) {
            setRows(rows.map((r) => (r.code === editing.code ? { ...r, name } : r)));
            toast.success('Akun diperbarui.');
        }
        close();
    };

    const toggle = (row: Account) => {
        setRows(rows.map((r) => (r.code === row.code ? { ...r, active: !r.active } : r)));
        toast.success(row.active ? 'Akun dinonaktifkan.' : 'Akun diaktifkan.');
        setDeactivating(null);
    };

    const headers = rows.filter((r) => r.header);

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Chart of Accounts"
                description="Pohon akun hierarkis; akun induk mengelompokkan, akun detail yang menerima jurnal."
                actions={
                    <button type="button" onClick={() => setEditing('new')} className="btn-primary">
                        Akun baru
                    </button>
                }
            />

            <div className="overflow-x-auto rounded-lg border bg-surface">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b text-gray-500">
                            <th className="px-4 py-2 font-medium">Kode</th>
                            <th className="px-4 py-2 font-medium">Nama akun</th>
                            <th className="px-4 py-2 font-medium">Kelompok</th>
                            <th className="px-4 py-2 font-medium">Jenis</th>
                            <th className="px-4 py-2 font-medium">Status</th>
                            <th className="px-4 py-2" />
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.code} className="border-b last:border-b-0">
                                <td className="px-4 py-2 tabular-nums">{row.code}</td>
                                <td
                                    className={`px-4 py-2 ${row.header ? 'font-medium' : ''}`}
                                    style={{ paddingLeft: `${1 + depthOf(row) * 1.5}rem` }}
                                >
                                    {row.name}
                                </td>
                                <td className="px-4 py-2">{row.type}</td>
                                <td className="px-4 py-2">{row.header ? 'Induk' : 'Detail'}</td>
                                <td className="px-4 py-2">
                                    <Badge tone={row.active ? 'teal' : 'gray'}>
                                        {row.active ? 'Aktif' : 'Nonaktif'}
                                    </Badge>
                                </td>
                                <td className="px-4 py-2">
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
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal open={editing !== null} title={editing === 'new' ? 'Akun baru' : 'Ubah akun'} onClose={close}>
                <form
                    key={editing === 'new' ? 'new' : (editing?.code ?? '')}
                    onSubmit={submit}
                    className="flex flex-col gap-4"
                >
                    <Field
                        name="code"
                        label="Kode"
                        defaultValue={editing && editing !== 'new' ? editing.code : ''}
                        disabled={editing !== 'new'}
                        error={errors.code}
                    />
                    <Field
                        name="name"
                        label="Nama"
                        defaultValue={editing && editing !== 'new' ? editing.name : ''}
                        error={errors.name}
                    />
                    {editing === 'new' && (
                        <>
                            <label className="flex flex-col gap-1">
                                Akun induk
                                <select name="parent" className="rounded border px-3 py-2">
                                    <option value="">— Tanpa induk —</option>
                                    {headers.map((h) => (
                                        <option key={h.code} value={h.code}>
                                            {h.code} · {h.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="flex flex-col gap-1">
                                Kelompok (bila tanpa induk)
                                <select name="type" className="rounded border px-3 py-2">
                                    {accountTypes.map((t) => (
                                        <option key={t}>{t}</option>
                                    ))}
                                </select>
                            </label>
                            <label className="flex items-center gap-2">
                                <input type="checkbox" name="header" /> Akun induk (tidak menerima jurnal)
                            </label>
                        </>
                    )}
                    <div className="flex justify-end gap-2">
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
                title="Nonaktifkan akun"
                confirmLabel="Nonaktifkan"
                onClose={() => setDeactivating(null)}
                onConfirm={() => deactivating && toggle(deactivating)}
            >
                Akun {deactivating?.code} · {deactivating?.name} tidak bisa dipilih lagi di jurnal baru; saldo dan
                riwayatnya tetap ada.
            </ConfirmDialog>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
