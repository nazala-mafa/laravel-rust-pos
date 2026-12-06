import { Form, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import GuestLayout from '../../layouts/GuestLayout';

export default function Login() {
    return (
        <>
            <h1 className="mb-4 text-2xl font-semibold">Log in</h1>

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

                        <label className="flex flex-col gap-1">
                            Password
                            <input
                                type="password"
                                name="password"
                                autoComplete="current-password"
                                className="rounded border px-3 py-2"
                            />
                            {errors.password && <span className="text-sm text-red-600">{errors.password}</span>}
                        </label>

                        <label className="flex items-center gap-2">
                            <input type="checkbox" name="remember" value="true" />
                            Remember me
                        </label>

                        <button type="submit" disabled={processing} className="rounded bg-black px-3 py-2 text-white">
                            Log in
                        </button>
                    </>
                )}
            </Form>

            <div className="mt-4 flex flex-col gap-2">
                <Link href="/auth/google/redirect" className="rounded border px-3 py-2 text-center">
                    Continue with Google
                </Link>
                <Link href="/auth/github/redirect" className="rounded border px-3 py-2 text-center">
                    Continue with GitHub
                </Link>
            </div>
        </>
    );
}

Login.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;
