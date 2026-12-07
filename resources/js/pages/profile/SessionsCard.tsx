import { Form } from '@inertiajs/react';

import Badge from '@/components/Badge';
import Field from '@/components/Field';
import { formatDateTime } from '@/lib/date';

import Section from './Section';
import type { ActiveSession } from './types';

function describe(userAgent: string | null) {
    if (!userAgent) return 'Perangkat tidak dikenal';

    const browser =
        ['Edg', 'OPR', 'Firefox', 'Chrome', 'Safari']
            .find((name) => userAgent.includes(name))
            ?.replace('Edg', 'Edge')
            .replace('OPR', 'Opera') ?? 'Peramban';
    const os =
        ['Windows', 'Android', 'iPhone', 'iPad', 'Mac OS', 'Linux'].find((name) => userAgent.includes(name)) ??
        'OS tidak dikenal';

    return `${browser} di ${os}`;
}

export default function SessionsCard({
    sessions,
    canLogoutOthers,
}: {
    sessions: ActiveSession[];
    canLogoutOthers: boolean;
}) {
    const others = sessions.filter((session) => !session.current).length;

    return (
        <Section title="Sesi aktif" description="Perangkat yang saat ini masuk ke akun Anda.">
            {sessions.length === 0 ? (
                <p className="text-sm text-gray-500">Tidak ada data sesi.</p>
            ) : (
                <ul className="flex flex-col divide-y text-sm">
                    {sessions.map((session, index) => (
                        <li key={index} className="flex items-center justify-between gap-3 py-2">
                            <div>
                                <p>{describe(session.user_agent)}</p>
                                <p className="text-xs text-gray-500">
                                    {session.ip_address ?? '-'} · {formatDateTime(session.last_activity)}
                                </p>
                            </div>
                            {session.current && <Badge tone="teal">Perangkat ini</Badge>}
                        </li>
                    ))}
                </ul>
            )}

            {others > 0 && canLogoutOthers && (
                <Form
                    action="/app/pengaturan/profil/sesi"
                    method="delete"
                    errorBag="sessions"
                    options={{ preserveScroll: true }}
                    resetOnSuccess
                    className="flex flex-col gap-3 border-t pt-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <Field
                                name="current_password"
                                label="Kata sandi saat ini"
                                type="password"
                                autoComplete="current-password"
                                error={errors.current_password}
                            />
                            <div className="flex justify-end">
                                <button type="submit" disabled={processing} className="control">
                                    Keluar dari {others} perangkat lain
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            )}
        </Section>
    );
}
