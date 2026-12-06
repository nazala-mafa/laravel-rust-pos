use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn users_are_listed(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/users").acting_as(&user).await.assert_ok();

    Ok(())
}

#[laravel::test]
async fn a_user_can_be_created(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.post("/users")
        .acting_as(&admin)
        .form([
            ("name", "Taylor"),
            ("email", "taylor@laravel.com"),
            ("password", "secret-password-123"),
            ("password_confirmation", "secret-password-123"),
        ])
        .await
        .assert_redirect();

    app.assert_database_has("users", json!({ "email": "taylor@laravel.com" }))
        .await;

    Ok(())
}

#[laravel::test]
async fn a_user_can_be_updated_without_changing_their_password(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.put(format!("/users/{}", user.id))
        .acting_as(&user)
        .form([("name", "Renamed"), ("email", user.email.as_str())])
        .await
        .assert_redirect();

    app.assert_database_has("users", json!({ "id": user.id, "name": "Renamed" }))
        .await;

    Ok(())
}

#[laravel::test]
async fn a_user_can_be_deleted(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let user = User::factory().create().await?;

    app.delete(format!("/users/{}", user.id))
        .acting_as(&admin)
        .await
        .assert_redirect();

    app.assert_database_missing("users", json!({ "id": user.id })).await;

    Ok(())
}
