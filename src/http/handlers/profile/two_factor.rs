use laravel::auth::Authenticated;
use laravel::hash::Password;
use laravel::model::update;
use laravel::prelude::*;
use laravel::validation::invalid;
use serde::Serialize;

use crate::models::User;
use crate::totp;

const PENDING_SECRET: &str = "two_factor.pending_secret";
const RECOVERY_CODES: &str = "two_factor.recovery_codes";

#[derive(Serialize)]
pub struct TwoFactorStatus {
    enabled: bool,
    /// Rahasia dan URI penyiapan selama 2FA belum dikonfirmasi.
    secret: Option<String>,
    uri: Option<String>,
    /// Kode pemulihan, hanya tampil sekali tepat setelah 2FA diaktifkan.
    recovery_codes: Option<Vec<String>>,
}

#[laravel::input]
#[validate(authenticated, form = "two_factor_password")]
pub struct ConfirmPassword {
    pub current_password: Option<Password>,
}

#[laravel::input]
#[validate(authenticated, form = "two_factor_code")]
pub struct ConfirmCode {
    #[validate(required)]
    pub code: String,
}

pub fn status(user: &User, session: &Session) -> TwoFactorStatus {
    let secret: Option<String> = session.get(PENDING_SECRET);
    let uri = secret
        .as_deref()
        .map(|secret| totp::provisioning_uri(&laravel::config().app.name, &user.email, secret));

    TwoFactorStatus {
        enabled: user.two_factor_confirmed_at.is_some(),
        secret,
        uri,
        recovery_codes: session.get(RECOVERY_CODES),
    }
}

/// Memulai penyiapan: membuat rahasia sementara di sesi sampai kode dikonfirmasi.
pub async fn store(
    Authenticated(user): Authenticated<User>,
    session: Session,
    Valid(input): Valid<ConfirmPassword>,
) -> laravel::Result<Redirect> {
    super::confirm_password(&user, input.current_password.as_ref(), "Masukkan kata sandi saat ini.").await?;

    if user.two_factor_confirmed_at.is_some() {
        return Ok(Redirect::back().with("error", "Autentikasi dua faktor sudah aktif."));
    }

    session.put(PENDING_SECRET, totp::generate_secret());

    Ok(Redirect::back())
}

pub async fn confirm(
    Authenticated(mut user): Authenticated<User>,
    session: Session,
    Valid(input): Valid<ConfirmCode>,
) -> laravel::Result<Redirect> {
    let Some(secret) = session.get::<String>(PENDING_SECRET) else {
        return Ok(Redirect::back().with("error", "Mulai penyiapan autentikasi dua faktor terlebih dahulu."));
    };

    if !totp::verify(&secret, &input.code, unix_time()) {
        invalid!(code => "Kode tidak valid.");
    }

    let codes = recovery_codes();
    update!(user {
        two_factor_secret: &secret,
        two_factor_recovery_codes: &codes,
        two_factor_confirmed_at: laravel::now(),
    })
    .await?;

    session.forget(PENDING_SECRET);
    session.flash(RECOVERY_CODES, codes);

    Ok(Redirect::back().with("status", "Autentikasi dua faktor diaktifkan."))
}

pub async fn destroy(
    Authenticated(mut user): Authenticated<User>,
    session: Session,
    Valid(input): Valid<ConfirmPassword>,
) -> laravel::Result<Redirect> {
    super::confirm_password(&user, input.current_password.as_ref(), "Masukkan kata sandi saat ini.").await?;

    update!(user {
        two_factor_secret: None::<String>,
        two_factor_recovery_codes: None::<Vec<String>>,
        two_factor_confirmed_at: None::<laravel::time::Timestamp>,
    })
    .await?;

    session.forget(PENDING_SECRET);

    Ok(Redirect::back().with("status", "Autentikasi dua faktor dimatikan."))
}

/// Memeriksa kode TOTP, atau kode pemulihan yang langsung dihanguskan setelah dipakai.
pub async fn verify_login_code(user: &mut User, code: &str) -> laravel::Result<bool> {
    let Some(secret) = &user.two_factor_secret else {
        return Ok(false);
    };

    if totp::verify(secret, code, unix_time()) {
        return Ok(true);
    }

    let code = code.trim().to_lowercase();
    let Some(codes) = user.two_factor_recovery_codes.as_ref().map(|codes| codes.to_vec()) else {
        return Ok(false);
    };
    let Some(position) = codes.iter().position(|candidate| *candidate == code) else {
        return Ok(false);
    };

    let mut remaining = codes;
    remaining.remove(position);
    update!(user {
        two_factor_recovery_codes: &remaining
    })
    .await?;

    Ok(true)
}

fn recovery_codes() -> Vec<String> {
    (0..10)
        .map(|_| {
            let code = laravel::str::random(10).to_lowercase();
            format!("{}-{}", &code[..5], &code[5..])
        })
        .collect()
}

fn unix_time() -> u64 {
    laravel::now().timestamp().as_second().max(0) as u64
}
