import { usePage } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { toast } from 'sonner';

import Field from '@/components/Field';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';

// Pratinjau: belum mengirim ke server, hanya validasi sederhana dan toast.
export default function Index() {
    const { user } = usePage<{ user: { name: string; email: string } }>().props;
    const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
    const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});

    const saveProfile = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const found: Record<string, string> = {};
        if (!String(data.get('name')).trim()) found.name = 'Nama wajib diisi.';
        if (!/^\S+@\S+\.\S+$/.test(String(data.get('email')))) found.email = 'Email tidak valid.';
        setProfileErrors(found);
        if (Object.keys(found).length === 0) toast.success('Profil diperbarui.');
    };

    const savePassword = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const found: Record<string, string> = {};
        if (!data.get('current_password')) found.current_password = 'Kata sandi saat ini wajib diisi.';
        if (String(data.get('password') ?? '').length < 8) found.password = 'Kata sandi baru minimal 8 karakter.';
        else if (data.get('password') !== data.get('password_confirmation'))
            found.password_confirmation = 'Konfirmasi tidak cocok.';
        setPasswordErrors(found);
        if (Object.keys(found).length > 0) return;
        form.reset();
        toast.success('Kata sandi diubah.');
    };

    return (
        <div className="p-6">
            <PageHeader title="Profil" description="Ubah nama, email, dan kata sandi akun Anda sendiri." />
            <div className="grid items-start gap-6 lg:grid-cols-2">
                <form onSubmit={saveProfile} className="flex flex-col gap-4 rounded-lg border bg-surface p-4">
                    <h2 className="font-medium">Profil</h2>
                    <Field name="name" label="Nama" defaultValue={user?.name} error={profileErrors.name} />
                    <Field name="email" label="Email" type="email" defaultValue={user?.email} error={profileErrors.email} />
                    <div className="flex justify-end">
                        <button type="submit" className="btn-primary">
                            Simpan profil
                        </button>
                    </div>
                </form>

                <form onSubmit={savePassword} className="flex flex-col gap-4 rounded-lg border bg-surface p-4">
                    <h2 className="font-medium">Kata sandi</h2>
                    <Field
                        name="current_password"
                        label="Kata sandi saat ini"
                        type="password"
                        error={passwordErrors.current_password}
                    />
                    <Field name="password" label="Kata sandi baru" type="password" error={passwordErrors.password} />
                    <Field
                        name="password_confirmation"
                        label="Konfirmasi kata sandi baru"
                        type="password"
                        error={passwordErrors.password_confirmation}
                    />
                    <div className="flex justify-end">
                        <button type="submit" className="btn-primary">
                            Ubah kata sandi
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
