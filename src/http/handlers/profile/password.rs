use laravel::auth::{Auth, Authenticated};
use laravel::hash::Password;
use laravel::mail;
use laravel::prelude::*;

use crate::mail::PasswordChanged;
use crate::models::User;

#[laravel::input]
#[validate(authenticated, form = "password")]
pub struct UpdatePassword {
    /// Akun login sosial belum punya kata sandi, jadi tidak ada yang dikonfirmasi.
    pub current_password: Option<Password>,
    #[validate(required, password, confirmed)]
    pub password: Password,
}

/// Mengubah kata sandi sekaligus mengeluarkan semua perangkat lain.
pub async fn update(
    auth: Auth<User>,
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<UpdatePassword>,
) -> laravel::Result<Redirect> {
    super::confirm_password(&user, input.current_password.as_ref(), "Masukkan kata sandi saat ini.").await?;

    auth.update_password(&input.password).await?;
    mail::queue(PasswordChanged {
        email: user.email,
        name: user.name,
    })
    .await?;

    Ok(Redirect::back().with("status", "Kata sandi diubah. Perangkat lain telah dikeluarkan."))
}
