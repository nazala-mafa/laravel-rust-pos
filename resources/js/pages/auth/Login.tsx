import { Form, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Field from '@/components/Field';
import PageHeader from '@/components/PageHeader';
import GuestLayout from '../../layouts/GuestLayout';

export default function Login() {
    return (
        <>
            <PageHeader title="Masuk" description="Masuk dengan email dan kata sandi Anda." />

            <Form action="/login" method="post" resetOnSuccess={['password']} className="flex flex-col gap-4">
                {({ errors, processing }) => (
                    <>
                        <label className="flex flex-col gap-1">
                            Email
                            <input
                                type="email"
                                name="email"
                                autoComplete="email"
                                autoFocus
                                className="rounded border px-3 py-2"
                            />
                            {errors.email && <span className="text-sm text-red-600">{errors.email}</span>}
                        </label>

                        <Field
                            name="password"
                            label="Kata sandi"
                            autoComplete="current-password"
                            type="password"
                            error={errors.password}
                        />

                        <label className="flex items-center gap-2">
                            <input type="checkbox" name="remember" value="true" />
                            Ingat saya
                        </label>

                        <button type="submit" disabled={processing} className="btn-primary">
                            Masuk
                        </button>
                    </>
                )}
            </Form>

            <div className="mt-4 flex flex-col gap-2">
                <Link href="/auth/google/redirect" className="rounded border px-3 py-2 text-center">
                    Lanjutkan dengan Google
                </Link>
                <Link href="/auth/github/redirect" className="rounded border px-3 py-2 text-center">
                    Lanjutkan dengan GitHub
                </Link>
            </div>
        </>
    );
}

Login.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;
