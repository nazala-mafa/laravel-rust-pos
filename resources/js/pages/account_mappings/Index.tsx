import { useState, type FormEvent, type ReactNode } from 'react';
import { toast } from 'sonner';

import PageHeader from '@/components/PageHeader';
import SearchableSelect from '@/components/SearchableSelect';

import AuthLayout from '../../layouts/AuthLayout';
import { accountLabel, postable, roleMappings } from '../accounting/data';

const options = postable.map((a) => accountLabel(a.code));
const blank = '— Belum dipetakan —';

// Pratinjau: pemetaan hanya disimpan di state halaman.
export default function Index() {
    const [mapping, setMapping] = useState(() =>
        Object.fromEntries(roleMappings.map((m) => [m.role, m.account ?? ''])),
    );
    const missing = Object.values(mapping).filter((code) => !code).length;

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        toast.success('Pemetaan akun disimpan.');
    };

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Pemetaan Akun"
                description="Hubungkan setiap peran akun yang dipakai aturan posting ke akun di Chart of Accounts."
            />
            {missing > 0 && (
                <p className="mb-4 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                    {missing} peran belum dipetakan; peristiwa yang memakainya akan gagal diposting.
                </p>
            )}
            <form onSubmit={onSubmit}>
                <div className="rounded-lg border bg-surface">
                    {roleMappings.map((item) => (
                        <div
                            key={item.role}
                            className="grid items-center gap-2 border-b p-4 last:border-b-0 md:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]"
                        >
                            <div>
                                <p className="font-medium">{item.role}</p>
                                <p className="text-sm text-gray-500">{item.hint}</p>
                            </div>
                            <SearchableSelect
                                options={[blank, ...options]}
                                value={mapping[item.role] ? accountLabel(mapping[item.role]) : blank}
                                onChange={(value) =>
                                    setMapping({
                                        ...mapping,
                                        [item.role]: value === blank ? '' : value.split(' · ')[0],
                                    })
                                }
                                className="w-full"
                            />
                        </div>
                    ))}
                </div>
                <div className="mt-4 flex justify-end">
                    <button type="submit" className="btn-primary">
                        Simpan
                    </button>
                </div>
            </form>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
