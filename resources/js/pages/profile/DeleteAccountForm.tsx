import { Form } from '@inertiajs/react';
import { useState } from 'react';

import ConfirmDialog from '@/components/ConfirmDialog';
import Field from '@/components/Field';

import Section from './Section';

export default function DeleteAccountForm({ hasPassword }: { hasPassword: boolean }) {
    const [open, setOpen] = useState(false);

    return (
        <Section
            tone="danger"
            title="Hapus akun"
            description="Akun dan data profil dihapus permanen. Tindakan ini tidak dapat dibatalkan."
        >
            <Form
                action="/app/pengaturan/profil"
                method="delete"
                errorBag="delete_account"
                className="flex flex-col gap-3"
                onError={() => setOpen(false)}
            >
                {({ errors, processing, submit }) => (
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
                        <div className="flex justify-end">
                            <button type="button" onClick={() => setOpen(true)} className="control text-red-600">
                                Hapus akun
                            </button>
                        </div>
                        <ConfirmDialog
                            open={open}
                            title="Hapus akun?"
                            confirmLabel="Hapus akun"
                            processing={processing}
                            onClose={() => setOpen(false)}
                            onConfirm={submit}
                        >
                            Akun Anda akan dihapus permanen dan Anda langsung keluar.
                        </ConfirmDialog>
                    </>
                )}
            </Form>
        </Section>
    );
}
