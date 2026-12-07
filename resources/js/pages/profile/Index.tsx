import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import AccountInfo from './AccountInfo';
import DeleteAccountForm from './DeleteAccountForm';
import PasswordForm from './PasswordForm';
import ProfileForm from './ProfileForm';
import SessionsCard from './SessionsCard';
import TwoFactorCard from './TwoFactorCard';
import type { ProfileProps } from './types';

export default function Index() {
    const { user, sessions, two_factor, has_password } = usePage<ProfileProps>().props;

    return (
        <div className="p-6">
            <PageHeader title="Profil" description="Kelola data akun, keamanan, dan perangkat yang masuk." />
            <div className="grid items-start gap-6 lg:grid-cols-2">
                <div className="flex flex-col gap-6">
                    <AccountInfo user={user} />
                    <ProfileForm user={user} />
                    <PasswordForm hasPassword={has_password} />
                </div>
                <div className="flex flex-col gap-6">
                    <TwoFactorCard status={two_factor} hasPassword={has_password} />
                    <SessionsCard sessions={sessions} canLogoutOthers={has_password} />
                    <DeleteAccountForm hasPassword={has_password} />
                </div>
            </div>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
