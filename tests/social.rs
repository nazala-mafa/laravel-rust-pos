use app::models::User;
use laravel::auth::social::{self, Provider};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn people_can_sign_up_with_google(app: Application) {
    let social = social::fake().with(
        Provider::GOOGLE,
        social::User::fake("google-123")
            .name("Taylor Otwell")
            .verified_email("taylor@example.com"),
    );

    app.get("/auth/google/redirect").await.assert_redirect();

    social.assert_redirected(Provider::GOOGLE);

    let response = app.get("/auth/google/callback").await;

    response.assert_redirect_to("/users");

    app.get("/users").with_cookies_from(&response).await.assert_ok();

    app.assert_database_has("users", json!({ "email": "taylor@example.com" }))
        .await;
}

#[laravel::test]
async fn people_can_sign_in_with_github(app: Application) {
    let _social = social::fake().with(
        Provider::GITHUB,
        social::User::fake("github-456").verified_email("octo@example.com"),
    );

    app.get("/auth/github/callback").await.assert_redirect_to("/users");

    app.assert_database_has("users", json!({ "email": "octo@example.com" }))
        .await;
    app.assert_database_has(
        "social_accounts",
        json!({ "provider": "github", "provider_id": "github-456" }),
    )
    .await;
}

#[laravel::test]
async fn existing_users_are_linked_by_verified_email(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() { email: "taylor@example.com" }).await?;

    let _social = social::fake().with(
        Provider::GOOGLE,
        social::User::fake("google-123").verified_email("taylor@example.com"),
    );

    app.get("/auth/google/callback").await.assert_redirect_to("/users");

    app.assert_database_has(
        "social_accounts",
        json!({ "user_id": user.id, "provider_id": "google-123" }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn unverified_emails_are_refused(app: Application) {
    let _social = social::fake().with(
        Provider::GOOGLE,
        social::User::fake("google-123").unverified_email("taylor@example.com"),
    );

    app.get("/auth/google/callback").await.assert_redirect_to("/login");

    app.assert_database_missing("users", json!({ "email": "taylor@example.com" }))
        .await;
}

#[laravel::test]
async fn cancelling_returns_to_the_login_page(app: Application) {
    let _social = social::fake().denied(Provider::GITHUB);

    app.get("/auth/github/callback").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn a_user_can_link_several_providers(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() { email: "taylor@example.com" }).await?;

    let _social = social::fake()
        .with(
            Provider::GOOGLE,
            social::User::fake("google-123").verified_email("taylor@example.com"),
        )
        .with(
            Provider::GITHUB,
            social::User::fake("github-456").verified_email("taylor@example.com"),
        );

    app.get("/auth/google/callback").await.assert_redirect_to("/users");
    app.get("/auth/github/callback").await.assert_redirect_to("/users");

    app.assert_database_has("social_accounts", json!({ "user_id": user.id, "provider": "google" }))
        .await;
    app.assert_database_has("social_accounts", json!({ "user_id": user.id, "provider": "github" }))
        .await;
    app.assert_database_count("users", 1).await;

    Ok(())
}
