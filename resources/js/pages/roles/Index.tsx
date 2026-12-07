import { useState, type FormEvent, type ReactNode } from 'react';
import { toast } from 'sonner';

import Badge from '@/components/Badge';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';

const actions = ['Lihat', 'Buat', 'Ubah', 'Hapus', 'Posting'] as const;
type Action = (typeof actions)[number];

const modules = ['Akuntansi', 'Persediaan', 'Penjualan', 'Pembelian', 'Laporan & Kontrol', 'Pengaturan'];

interface Role {
    name: string;
    description: string;
    users: number;
    locked?: boolean;
    // "Modul:Aksi" yang diizinkan.
    grants: string[];
}

const all = modules.flatMap((m) => actions.map((a) => `${m}:${a}`));
const only = (mods: string[], acts: readonly Action[]) => mods.flatMap((m) => acts.map((a) => `${m}:${a}`));

// Data contoh untuk pratinjau; belum terhubung ke tabel peran dan izin.
const seed: Role[] = [
    { name: 'Pemilik', description: 'Akses penuh ke seluruh modul.', users: 1, locked: true, grants: all },
    {
        name: 'Akuntan',
        description: 'Mengelola jurnal, periode, dan laporan keuangan.',
        users: 2,
        grants: [
            ...only(['Akuntansi'], actions),
            ...only(['Laporan & Kontrol'], ['Lihat', 'Buat', 'Posting']),
            ...only(['Penjualan', 'Pembelian', 'Persediaan'], ['Lihat']),
        ],
    },
    {
        name: 'Kasir',
        description: 'Mencatat penjualan dan pembayaran pelanggan.',
        users: 4,
        grants: [...only(['Penjualan'], ['Lihat', 'Buat']), ...only(['Persediaan'], ['Lihat'])],
    },
    {
        name: 'Staf Gudang',
        description: 'Mengelola stok, penerimaan barang, dan penyesuaian.',
        users: 3,
        grants: [
            ...only(['Persediaan'], ['Lihat', 'Buat', 'Ubah']),
            ...only(['Pembelian'], ['Lihat', 'Buat', 'Ubah']),
        ],
    },
];

// Pratinjau: perubahan izin hanya disimpan di state halaman.
export default function Index() {
    const [roles, setRoles] = useState(seed);
    const [selected, setSelected] = useState(seed[1].name);
    const role = roles.find((r) => r.name === selected)!;

    const toggle = (key: string) =>
        setRoles(
            roles.map((r) =>
                r.name === role.name
                    ? { ...r, grants: r.grants.includes(key) ? r.grants.filter((g) => g !== key) : [...r.grants, key] }
                    : r,
            ),
        );

    const toggleModule = (module: string) => {
        const keys = actions.map((a) => `${module}:${a}`);
        const every = keys.every((k) => role.grants.includes(k));
        setRoles(
            roles.map((r) =>
                r.name === role.name
                    ? { ...r, grants: every ? r.grants.filter((g) => !keys.includes(g)) : [...new Set([...r.grants, ...keys])] }
                    : r,
            ),
        );
    };

    const onSubmit = (event: FormEvent) => {
        event.preventDefault();
        toast.success(`Izin peran ${role.name} disimpan.`);
    };

    return (
        <div className="w-full p-6">
            <PageHeader title="Peran dan Izin" description="Atur izin tiap peran per modul dan aksi." />
            <div className="grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
                <div className="flex flex-col gap-2">
                    {roles.map((r) => (
                        <button
                            key={r.name}
                            type="button"
                            onClick={() => setSelected(r.name)}
                            className={`rounded-lg border p-3 text-left transition-colors ${
                                r.name === selected ? 'border-teal-700 bg-teal-50' : 'bg-surface hover:bg-gray-50'
                            }`}
                        >
                            <span className="flex items-center justify-between gap-2">
                                <span className="font-medium">{r.name}</span>
                                <span className="text-sm text-gray-500">{r.users} pengguna</span>
                            </span>
                            <span className="text-sm text-gray-500">{r.description}</span>
                        </button>
                    ))}
                </div>

                <form onSubmit={onSubmit} className="rounded-lg border bg-surface">
                    <div className="flex items-center justify-between border-b px-4 py-3">
                        <h2 className="font-medium">Izin {role.name}</h2>
                        {role.locked && <Badge tone="amber">Tidak bisa diubah</Badge>}
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b text-gray-500">
                                    <th className="px-4 py-2 font-medium">Modul</th>
                                    {actions.map((a) => (
                                        <th key={a} className="px-4 py-2 text-center font-medium">
                                            {a}
                                        </th>
                                    ))}
                                    <th className="px-4 py-2" />
                                </tr>
                            </thead>
                            <tbody>
                                {modules.map((module) => (
                                    <tr key={module} className="border-b last:border-b-0">
                                        <td className="px-4 py-2">{module}</td>
                                        {actions.map((a) => {
                                            const key = `${module}:${a}`;
                                            return (
                                                <td key={a} className="px-4 py-2 text-center">
                                                    <input
                                                        type="checkbox"
                                                        aria-label={`${module} ${a}`}
                                                        checked={role.grants.includes(key)}
                                                        disabled={role.locked}
                                                        onChange={() => toggle(key)}
                                                    />
                                                </td>
                                            );
                                        })}
                                        <td className="px-4 py-2 text-right">
                                            {!role.locked && (
                                                <button
                                                    type="button"
                                                    onClick={() => toggleModule(module)}
                                                    className="text-sm text-gray-500 hover:underline"
                                                >
                                                    Pilih semua
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {!role.locked && (
                        <div className="flex justify-end border-t p-4">
                            <button type="submit" className="btn-primary">
                                Simpan
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
