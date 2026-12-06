import { Form as InertiaForm } from '@inertiajs/react';

import Field from '@/components/Field';

interface Props {
    action: string;
    method: 'post' | 'put';
    user?: { name: string; email: string };
    submit: string;
}

export default function Form({ action, method, user, submit }: Props) {
    return (
        <InertiaForm
            action={action}
            method={method}
            transform={(data) =>
                data.password ? data : { ...data, password: undefined, password_confirmation: undefined }
            }
            className="flex flex-col gap-4"
        >
            {({ errors, processing }) => (
                <>
                    <Field name="name" label="Name" defaultValue={user?.name} error={errors.name} />
                    <Field name="email" label="Email" type="email" defaultValue={user?.email} error={errors.email} />
                    <Field name="password" label="Password" type="password" error={errors.password} />
                    <Field name="password_confirmation" label="Confirm password" type="password" />
                    <button type="submit" disabled={processing} className="rounded bg-black px-3 py-2 text-white">
                        {submit}
                    </button>
                </>
            )}
        </InertiaForm>
    );
}
