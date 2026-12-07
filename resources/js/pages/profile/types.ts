export interface ProfileUser {
    id: number;
    name: string;
    email: string;
    avatar: string | null;
    last_login_at: string | null;
    two_factor_confirmed_at: string | null;
    created_at: string;
}

export interface ActiveSession {
    ip_address: string | null;
    user_agent: string | null;
    last_activity: string;
    current: boolean;
}

export interface TwoFactorStatus {
    enabled: boolean;
    secret: string | null;
    uri: string | null;
    recovery_codes: string[] | null;
}

export interface ProfileProps {
    user: ProfileUser;
    sessions: ActiveSession[];
    two_factor: TwoFactorStatus;
    has_password: boolean;
    [key: string]: unknown;
}
