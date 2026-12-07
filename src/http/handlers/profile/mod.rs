mod password;
mod sessions;
mod two_factor;

pub use two_factor::verify_login_code;

pub use password::update as update_password;
pub use sessions::destroy as destroy_other_sessions;
pub use two_factor::{confirm as confirm_two_factor, destroy as disable_two_factor, store as enable_two_factor};

use laravel::auth::{Auth, Authenticated};
use laravel::hash::{self, Password};
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::mail;
use laravel::model::update;
use laravel::prelude::*;
use laravel::storage;
use laravel::validation::invalid;

use crate::mail::EmailChanged;
use crate::models::User;

#[laravel::input]
#[validate(authenticated, form = "profile")]
pub struct UpdateProfile {
    #[validate(required, max_length(255))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255), unique(User::email, ignore = user))]
    pub email: String,
    /// Wajib hanya saat email diganti.
    pub current_password: Option<Password>,
    #[validate(image, max_kilobytes(2048))]
    pub avatar: Option<UploadedFile>,
    #[serde(default)]
    pub remove_avatar: bool,
}

#[laravel::input]
#[validate(authenticated, form = "delete_account")]
pub struct DeleteAccount {
    pub current_password: Option<Password>,
}

pub async fn show(Authenticated(user): Authenticated<User>, session: Session) -> laravel::Result<Page> {
    let sessions = sessions::active(&user, &session.id()).await?;
    let two_factor = two_factor::status(&user, &session);
    let has_password = user.password.is_some();

    Ok(inertia::render(
        "profile/Index",
        props! { sessions, two_factor, has_password },
    ))
}

pub async fn update(
    Authenticated(mut user): Authenticated<User>,
    Valid(input): Valid<UpdateProfile>,
) -> laravel::Result<Redirect> {
    let old_email = user.email.clone();
    let email_changed = input.email != old_email;

    if email_changed {
        confirm_password(
            &user,
            input.current_password.as_ref(),
            "Masukkan kata sandi saat ini untuk mengubah email.",
        )
        .await?;
    }

    update!(user {
        name: &input.name,
        email: &input.email
    })
    .await?;
    store_avatar(&mut user, input.avatar.as_ref(), input.remove_avatar).await?;

    if email_changed {
        mail::queue(EmailChanged {
            old_email,
            new_email: input.email,
        })
        .await?;
    }

    Ok(Redirect::back().with("status", "Profil diperbarui."))
}

pub async fn destroy(
    auth: Auth<User>,
    Authenticated(user): Authenticated<User>,
    inertia: inertia::Inertia,
    Valid(input): Valid<DeleteAccount>,
) -> laravel::Result<Redirect> {
    confirm_password(
        &user,
        input.current_password.as_ref(),
        "Masukkan kata sandi untuk menghapus akun.",
    )
    .await?;

    auth.logout().await?;
    inertia.clear_history();

    if let Some(path) = &user.avatar {
        storage::disk("public")?.delete(path).await?;
    }
    user.delete().await?;

    Ok(Redirect::to("/login").with("status", "Akun dihapus."))
}

/// Akun tanpa kata sandi (login sosial) tidak punya yang bisa dikonfirmasi.
pub(super) async fn confirm_password(user: &User, password: Option<&Password>, missing: &str) -> laravel::Result<()> {
    let Some(hash) = &user.password else {
        return Ok(());
    };
    let Some(password) = password else {
        invalid!(current_password => missing);
    };

    if !hash::check(password, hash).await {
        invalid!(current_password => "Kata sandi saat ini tidak cocok.");
    }

    Ok(())
}

async fn store_avatar(user: &mut User, avatar: Option<&UploadedFile>, remove: bool) -> laravel::Result<()> {
    if avatar.is_none() && !remove {
        return Ok(());
    }

    if let Some(old) = &user.avatar {
        storage::disk("public")?.delete(old).await?;
    }

    let path = match avatar {
        Some(file) => Some(file.store("avatars").disk("public").await?),
        None => None,
    };
    update!(user { avatar: path }).await?;

    Ok(())
}
