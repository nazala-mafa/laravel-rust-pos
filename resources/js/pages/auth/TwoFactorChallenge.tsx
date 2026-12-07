import { Form } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Field from '@/components/Field';
import PageHeader from '@/components/PageHeader';
import GuestLayout from '../../layouts/GuestLayout';

export default function TwoFactorChallenge() {
    return (
        <>
            <PageHeader
                title="Verifikasi dua faktor"
                description="Masukkan kode autentikator atau kode pemulihan Anda."
            />

            <Form action="/login/two-factor" method="post" className="flex flex-col gap-4">
                {({ errors, processing }) => (
                    <>
                        <Field name="code" label="Kode" autoComplete="one-time-code" autoFocus error={errors.code} />
                        <button type="submit" disabled={processing} className="btn-primary">
                            Verifikasi
                        </button>
                    </>
                )}
            </Form>
        </>
    );
}

TwoFactorChallenge.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;
