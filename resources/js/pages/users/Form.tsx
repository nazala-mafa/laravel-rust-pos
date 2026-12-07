import { Form as InertiaForm } from '@inertiajs/react';

import Field from '@/components/Field';
import FormActions from '@/components/FormActions';
import FormLayout from '@/components/FormLayout';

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
        >
            {({ errors, processing }) => (
                <FormLayout
                    main={
                        <>
                            <Field name="name" label="Nama" defaultValue={user?.name} error={errors.name} />
                            <Field
                                name="email"
                                label="Email"
                                type="email"
                                defaultValue={user?.email}
                                error={errors.email}
                            />
                            <Field name="password" label="Kata sandi" type="password" error={errors.password} />
                            <Field name="password_confirmation" label="Konfirmasi kata sandi" type="password" />
                        </>
                    }
                    aside={<FormActions submit={submit} processing={processing} cancelHref="/users" />}
                />
            )}
        </InertiaForm>
    );
}
