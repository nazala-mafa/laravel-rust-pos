import Avatar from '@/components/Avatar';
import Badge from '@/components/Badge';
import { formatDate, formatDateTime } from '@/lib/date';

import type { ProfileUser } from './types';

export default function AccountInfo({ user }: { user: ProfileUser }) {
    return (
        <section className="flex items-center gap-4 rounded-lg border bg-surface p-4">
            <Avatar user={user} className="size-14 text-xl" />
            <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{user.name}</p>
                <p className="truncate text-sm text-gray-500">{user.email}</p>
                <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 text-xs text-gray-500">
                    <dt>Bergabung</dt>
                    <dd>{formatDate(user.created_at)}</dd>
                    <dt>Login terakhir</dt>
                    <dd>{formatDateTime(user.last_login_at)}</dd>
                </dl>
            </div>
            <Badge tone={user.two_factor_confirmed_at ? 'teal' : 'amber'}>
                {user.two_factor_confirmed_at ? '2FA aktif' : '2FA belum aktif'}
            </Badge>
        </section>
    );
}
