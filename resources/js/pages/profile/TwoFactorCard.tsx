import { Form } from '@inertiajs/react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

import Badge from '@/components/Badge';
import Field from '@/components/Field';

import Section from './Section';
import type { TwoFactorStatus } from './types';

function Qr({ uri }: { uri: string }) {
    const [src, setSrc] = useState<string>();

    useEffect(() => {
        QRCode.toDataURL(uri, { margin: 1, width: 192 }).then(setSrc);
    }, [uri]);

    return src ? <img src={src} alt="Kode QR autentikator" className="size-48 rounded border bg-white" /> : null;
}

function PasswordForm({
    method,
    label,
    tone,
    hasPassword,
}: {
    method: 'post' | 'delete';
    label: string;
    tone?: 'danger';
    hasPassword: boolean;
}) {
    return (
        <Form
            action="/app/pengaturan/profil/dua-faktor"
            method={method}
            errorBag="two_factor_password"
            options={{ preserveScroll: true }}
            resetOnSuccess
            className="flex flex-col gap-3"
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
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={processing}
                            className={tone === 'danger' ? 'control text-red-600' : 'btn-primary'}
                        >
                            {label}
                        </button>
                    </div>
                </>
            )}
        </Form>
    );
}

export default function TwoFactorCard({ status, hasPassword }: { status: TwoFactorStatus; hasPassword: boolean }) {
    return (
        <Section
            title="Autentikasi dua faktor"
            description="Tambahkan lapisan keamanan dengan kode dari aplikasi autentikator saat login."
        >
            {status.recovery_codes && (
                <div className="rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                    <p className="font-medium">Simpan kode pemulihan ini sekarang.</p>
                    <p className="mb-2">Tiap kode hanya berlaku sekali dan tidak akan ditampilkan lagi.</p>
                    <ul className="grid grid-cols-2 gap-1 font-mono">
                        {status.recovery_codes.map((code) => (
                            <li key={code}>{code}</li>
                        ))}
                    </ul>
                </div>
            )}

            {status.enabled ? (
                <>
                    <Badge tone="teal">Aktif</Badge>
                    <PasswordForm method="delete" label="Matikan 2FA" tone="danger" hasPassword={hasPassword} />
                </>
            ) : status.secret && status.uri ? (
                <div className="flex flex-col gap-3">
                    <p className="text-sm">Pindai kode QR dengan aplikasi autentikator, lalu masukkan kode 6 digit.</p>
                    <Qr uri={status.uri} />
                    <p className="text-xs text-gray-500">
                        Atau masukkan kunci manual: <code className="select-all font-mono">{status.secret}</code>
                    </p>
                    <Form
                        action="/app/pengaturan/profil/dua-faktor"
                        method="put"
                        errorBag="two_factor_code"
                        options={{ preserveScroll: true }}
                        className="flex flex-col gap-3"
                    >
                        {({ errors, processing }) => (
                            <>
                                <Field
                                    name="code"
                                    label="Kode autentikator"
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    error={errors.code}
                                />
                                <div className="flex justify-end">
                                    <button type="submit" disabled={processing} className="btn-primary">
                                        Aktifkan
                                    </button>
                                </div>
                            </>
                        )}
                    </Form>
                </div>
            ) : (
                <PasswordForm method="post" label="Siapkan 2FA" hasPassword={hasPassword} />
            )}
        </Section>
    );
}
