import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';

import Badge from '@/components/Badge';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { postingRules } from '../accounting/data';

// Pratinjau: hanya status aktif yang bisa diubah; baris aturan ditampilkan baca saja.
export default function Index() {
    const [rows, setRows] = useState(postingRules);

    const toggle = (id: number) => {
        const rule = rows.find((r) => r.id === id)!;
        setRows(rows.map((r) => (r.id === id ? { ...r, active: !r.active } : r)));
        toast.success(rule.active ? 'Aturan dinonaktifkan.' : 'Aturan diaktifkan.');
    };

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Aturan Posting"
                description="Aturan yang menentukan debit dan kredit tiap peristiwa bisnis, berdasarkan peran akun."
            />
            <div className="grid gap-4 lg:grid-cols-2">
                {rows.map((rule) => (
                    <div key={rule.id} className="rounded-lg border bg-surface p-4">
                        <div className="mb-1 flex items-center justify-between gap-2">
                            <h2 className="font-medium">{rule.event}</h2>
                            <Badge tone={rule.active ? 'teal' : 'gray'}>{rule.active ? 'Aktif' : 'Nonaktif'}</Badge>
                        </div>
                        <p className="mb-3 text-sm text-gray-500">{rule.description}</p>
                        <table className="mb-3 w-full text-left text-sm">
                            <thead>
                                <tr className="border-b text-gray-500">
                                    <th className="py-1.5 font-medium">Sisi</th>
                                    <th className="py-1.5 font-medium">Peran akun</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rule.lines.map((line, index) => (
                                    <tr key={index} className="border-b last:border-b-0">
                                        <td className="py-1.5">{line.side}</td>
                                        <td className={`py-1.5 ${line.side === 'Kredit' ? 'pl-6' : ''}`}>
                                            {line.role}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <button type="button" onClick={() => toggle(rule.id)} className="control">
                            {rule.active ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
