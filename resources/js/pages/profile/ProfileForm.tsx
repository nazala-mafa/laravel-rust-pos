import { Form } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import Avatar from '@/components/Avatar';
import Field from '@/components/Field';
import { useUnsavedChanges } from '@/lib/useUnsavedChanges';

import Section from './Section';
import type { ProfileUser } from './types';

function Fields({ user, errors, isDirty }: { user: ProfileUser; errors: Record<string, string>; isDirty: boolean }) {
    const [email, setEmail] = useState(user.email);
    const [preview, setPreview] = useState<string | null>(null);
    useUnsavedChanges(isDirty);

    useEffect(
        () => () => {
            if (preview) URL.revokeObjectURL(preview);
        },
        [preview],
    );

    return (
        <>
            <div className="flex items-center gap-4">
                {preview ? (
                    <img src={preview} alt="Pratinjau avatar" className="size-14 rounded-full object-cover" />
                ) : (
                    <Avatar user={user} className="size-14 text-xl" />
                )}
                <div className="flex flex-col gap-1 text-sm">
                    <input
                        type="file"
                        name="avatar"
                        accept="image/jpeg,image/png,image/gif,image/bmp,image/webp"
                        onChange={(event) => {
                            const file = event.target.files?.[0];
                            setPreview(file ? URL.createObjectURL(file) : null);
                        }}
                    />
                    {user.avatar && !preview && (
                        <label className="flex items-center gap-2">
                            <input type="checkbox" name="remove_avatar" value="1" />
                            Hapus foto
                        </label>
                    )}
                    <span className="text-xs text-gray-500">JPEG, PNG, GIF, BMP, atau WebP, maks. 2 MB.</span>
                    {errors.avatar && <span className="text-red-600">{errors.avatar}</span>}
                </div>
            </div>
            <Field name="name" label="Nama" defaultValue={user.name} error={errors.name} autoComplete="name" />
            <Field
                name="email"
                label="Email"
                type="email"
                defaultValue={user.email}
                error={errors.email}
                autoComplete="email"
                onChange={(event) => setEmail(event.target.value)}
            />
            {email.trim().toLowerCase() !== user.email && (
                <Field
                    name="current_password"
                    label="Kata sandi saat ini (wajib untuk mengubah email)"
                    type="password"
                    autoComplete="current-password"
                    error={errors.current_password}
                />
            )}
        </>
    );
}

export default function ProfileForm({ user }: { user: ProfileUser }) {
    return (
        <Section title="Data profil" description="Foto, nama, dan email akun Anda.">
            <Form
                action="/app/pengaturan/profil"
                method="put"
                errorBag="profile"
                options={{ preserveScroll: true }}
                className="flex flex-col gap-4"
            >
                {({ errors, processing, isDirty }) => (
                    <>
                        <Fields user={user} errors={errors} isDirty={isDirty} />
                        <div className="flex justify-end">
                            <button type="submit" disabled={processing || !isDirty} className="btn-primary">
                                {processing ? 'Menyimpan…' : 'Simpan profil'}
                            </button>
                        </div>
                    </>
                )}
            </Form>
        </Section>
    );
}
