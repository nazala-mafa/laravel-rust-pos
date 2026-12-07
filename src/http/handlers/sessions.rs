use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Inertia, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::validation::{ValidRequest, invalid};
use serde::{Deserialize, Serialize};

use crate::http::handlers::{profile, users};
use crate::models::User;

const PENDING_LOGIN: &str = "login.two_factor";

#[derive(Serialize, Deserialize)]
struct PendingLogin {
    user_id: u64,
    remember: bool,
}

#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
    #[validate(required)]
    pub password: Password,
    #[serde(default)]
    pub remember: bool,
}

#[laravel::input]
#[validate(anyone)]
pub struct TwoFactorChallenge {
    #[validate(required)]
    pub code: String,
}

#[laravel::auth::page(login)]
pub async fn create() -> Page {
    inertia::render("auth/Login", props! {})
}

pub async fn store(auth: Auth<User>, session: Session, Valid(login): Valid<Login>) -> laravel::Result<Redirect> {
    let Some(user) = auth.validate(&login.email, &login.password).await? else {
        invalid!(email => "These credentials do not match our records.");
    };

    log_in(&auth, &session, user, login.remember).await
}

/// Masuk langsung, atau lewat tantangan 2FA bila akun mengaktifkannya (berlaku juga untuk login sosial).
pub async fn log_in(auth: &Auth<User>, session: &Session, user: User, remember: bool) -> laravel::Result<Redirect> {
    if user.two_factor_confirmed_at.is_some() {
        session.put(
            PENDING_LOGIN,
            PendingLogin {
                user_id: user.id,
                remember,
            },
        );

        return Ok(Redirect::to("/login/two-factor"));
    }

    sign_in(auth, user, remember).await?;

    Ok(Redirect::intended(users::index, ()))
}

pub async fn challenge(session: Session) -> Response {
    if session.get::<PendingLogin>(PENDING_LOGIN).is_none() {
        return redirect!(create).into_response();
    }

    inertia::render("auth/TwoFactorChallenge", props! {}).into_response()
}

pub async fn verify(
    auth: Auth<User>,
    session: Session,
    input: ValidRequest<TwoFactorChallenge>,
) -> laravel::Result<Redirect> {
    let Some(pending) = session.get::<PendingLogin>(PENDING_LOGIN) else {
        return Ok(redirect!(create));
    };

    let limit = Limit::per_minute(5);
    let key = format!("two-factor:{}|{}", pending.user_id, input.request().ip());
    rate_limit::check(&key, limit).await??;

    let Some(mut user) = User::query().find(pending.user_id).await? else {
        return Ok(redirect!(create));
    };

    if !profile::verify_login_code(&mut user, &input.code).await? {
        rate_limit::hit(&key, limit).await?;
        invalid!(code => "Kode tidak valid.");
    }

    rate_limit::clear(&key).await?;
    session.forget(PENDING_LOGIN);
    sign_in(&auth, user, pending.remember).await?;

    Ok(Redirect::intended(users::index, ()))
}

pub async fn destroy(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;

    inertia.clear_history();

    Ok(redirect!(create).with("status", "You have been logged out."))
}

async fn sign_in(auth: &Auth<User>, mut user: User, remember: bool) -> laravel::Result<()> {
    auth.login(&user).remember(remember).await?;
    update!(user {
        last_login_at: laravel::now()
    })
    .await?;

    Ok(())
}
