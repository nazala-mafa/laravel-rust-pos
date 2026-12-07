import { router } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { toast } from 'sonner';

import Badge from '@/components/Badge';
import Field from '@/components/Field';
import Modal from '@/components/Modal';
import PageHeader from '@/components/PageHeader';
import SearchableSelect from '@/components/SearchableSelect';

import AuthLayout from '../../layouts/AuthLayout';
import { periods } from '../accounting/data';
import { closeChecks } from '../reports/data';

const open = periods.filter((p) => p.status === 'Terbuka');

// Pratinjau: otorisasi hanya memeriksa kolom terisi, belum ke server.
export default function Index() {
    const [name, setName] = useState(open[0].name);
    const [authorizing, setAuthorizing] = useState(false);
    const [error, setError] = useState<string>();
    const period = open.find((p) => p.name === name)!;
    const checks = closeChecks(period.id);
    const ready = checks.every((c) => c.ok);

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const password = String(new FormData(event.currentTarget).get('password') ?? '');
        if (!password) return setError('Kata sandi wajib diisi.');
        setAuthorizing(false);
        toast.success(`${period.name} ditutup.`);
        router.visit('/app/akuntansi/periode-akuntansi');
    };

    return (
        <div className="p-6">
            <PageHeader
                title="Tutup Periode"
                description="Periksa kesiapan periode sebelum ditutup; penutupan butuh otorisasi kata sandi."
            />
            <div className="mb-4 flex max-w-xs flex-col gap-1">
                Periode
                <SearchableSelect options={open.map((p) => p.name)} value={name} onChange={setName} className="w-full" />
            </div>

            <div className="rounded-lg border bg-surface">
                {checks.map((check) => (
                    <div key={check.label} className="flex items-center justify-between gap-4 border-b p-4 last:border-b-0">
                        <div>
                            <p className="font-medium">{check.label}</p>
                            <p className="text-sm text-gray-500">{check.detail}</p>
                        </div>
                        <Badge tone={check.ok ? 'teal' : 'red'}>{check.ok ? 'Lolos' : 'Perlu tindakan'}</Badge>
                    </div>
                ))}
            </div>

            <div className="mt-4 flex items-center justify-end gap-3">
                {!ready && <span className="text-sm text-gray-500">Selesaikan semua pemeriksaan untuk menutup.</span>}
                <button type="button" disabled={!ready} onClick={() => setAuthorizing(true)} className="btn-primary disabled:opacity-50">
                    Tutup periode
                </button>
            </div>

            <Modal open={authorizing} title={`Tutup ${period.name}`} onClose={() => setAuthorizing(false)}>
                <form onSubmit={onSubmit} className="flex flex-col gap-4">
                    <p className="text-sm text-gray-600">Masukkan kata sandi Anda untuk mengotorisasi penutupan.</p>
                    <Field name="password" label="Kata sandi" type="password" error={error} autoFocus />
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setAuthorizing(false)} className="control">
                            Batal
                        </button>
                        <button type="submit" className="btn-primary">
                            Tutup periode
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
