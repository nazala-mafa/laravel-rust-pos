import { Form } from '@inertiajs/react';
import { useState } from 'react';

import Field from '@/components/Field';
import PasswordStrength from '@/components/PasswordStrength';

import Section from './Section';

export default function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
    const [password, setPassword] = useState('');

    return (
        <Section
            title="Kata sandi"
            description="Setelah diubah, semua perangkat lain otomatis keluar dan email pemberitahuan dikirim."
        >
            <Form
                action="/app/pengaturan/profil/kata-sandi"
                method="put"
                errorBag="password"
                options={{ preserveScroll: true }}
                resetOnSuccess
                onSuccess={() => setPassword('')}
                className="flex flex-col gap-4"
            >
                {({ errors, processing }) => (
                    <>
                        {hasPassword && (
                            <Field
                                name="current_password"
                                label="Kata sandi saat ini"
                                type="password"
                                autoComplete="current-password"
                                error={errors.current_password}
                            />
                        )}
                        <Field
                            name="password"
                            label="Kata sandi baru"
                            type="password"
                            autoComplete="new-password"
                            error={errors.password}
                            onChange={(event) => setPassword(event.target.value)}
                        />
                        <PasswordStrength password={password} />
                        <Field
                            name="password_confirmation"
                            label="Konfirmasi kata sandi baru"
                            type="password"
                            autoComplete="new-password"
                            error={errors.password_confirmation}
                        />
                        <div className="flex justify-end">
                            <button type="submit" disabled={processing} className="btn-primary">
                                {processing ? 'Menyimpan…' : 'Ubah kata sandi'}
                            </button>
                        </div>
                    </>
                )}
            </Form>
        </Section>
    );
}
