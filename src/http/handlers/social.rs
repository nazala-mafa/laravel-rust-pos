use laravel::auth::Auth;
use laravel::auth::social::{self, Provider};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::http::handlers::{sessions, users};
use crate::models::{SocialAccount, User};

pub async fn redirect(Params(provider): Params<Provider>) -> laravel::Result<Redirect> {
    social::redirect(provider)
}

pub async fn callback(Params(provider): Params<Provider>, auth: Auth<User>) -> laravel::Result<Redirect> {
    let profile = match social::user(provider).await {
        Ok(profile) => profile,
        Err(social::Error::Denied) => return Ok(redirect!(sessions::create)),
        Err(error) => return Err(error.into()),
    };

    let Some(user) = find_or_create_user(&profile).await? else {
        return Ok(redirect!(sessions::create).with("status", "We couldn't confirm your email address."));
    };

    auth.login(&user).remember(true).await?;

    Ok(Redirect::intended(users::index, ()))
}

async fn find_or_create_user(profile: &social::User) -> laravel::Result<Option<User>> {
    let linked = SocialAccount::query()
        .filter(SocialAccount::provider.eq(&profile.provider) & SocialAccount::provider_id.eq(&profile.id))
        .with(SocialAccount::user)
        .first()
        .await?;

    if let Some(account) = linked {
        return Ok(Some((*account.user).clone()));
    }

    let Some(email) = profile.verified_email() else {
        return Ok(None);
    };

    let user = match User::first_where(User::email.eq(email)).await? {
        Some(user) => verify_email(user).await?,
        None => {
            create!(User {
                name: profile.name.as_deref().unwrap_or(email),
                email,
                email_verified_at: laravel::now(),
            })
            .await?
        }
    };

    create!(SocialAccount {
        user: &user,
        provider: &profile.provider,
        provider_id: &profile.id,
    })
    .await?;

    Ok(Some(user))
}

async fn verify_email(mut user: User) -> laravel::Result<User> {
    if user.email_verified_at.is_none() {
        update!(user {
            password: None,
            email_verified_at: laravel::now()
        })
        .await?;
    }

    Ok(user)
}
