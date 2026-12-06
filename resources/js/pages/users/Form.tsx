import { Form as InertiaForm } from '@inertiajs/react';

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

function Field({
    name,
    label,
    error,
    ...props
}: { name: string; label: string; error?: string } & React.ComponentProps<'input'>) {
    return (
        <label className="flex flex-col gap-1">
            {label}
            <input name={name} className="rounded border px-3 py-2" {...props} />
            {error && <span className="text-sm text-red-600">{error}</span>}
        </label>
    );
}
