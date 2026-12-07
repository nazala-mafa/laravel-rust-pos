use app::mail::{EmailChanged, PasswordChanged};
use app::models::User;
use app::totp;
use laravel::http::client::Attachment;
use laravel::mail;
use laravel::model::{create, update};
use laravel::storage;
use laravel::testing::prelude::*;

const PROFILE: &str = "/app/pengaturan/profil";

async fn user_with_password() -> laravel::Result<User> {
    create!(User::factory() { password: "password" }).await
}

fn unix_time() -> u64 {
    laravel::now().timestamp().as_second() as u64
}

async fn enable_two_factor(user: &mut User, secret: &str) -> laravel::Result<()> {
    update!(user {
        two_factor_secret: secret,
        two_factor_recovery_codes: &vec!["abcde-12345".to_owned()],
        two_factor_confirmed_at: laravel::now(),
    })
    .await?;

    Ok(())
}

#[laravel::test]
async fn the_profile_page_shows_account_security_state(app: Application) -> laravel::Result<()> {
    let user = user_with_password().await?;

    app.get(PROFILE)
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("profile/Index")
        .equals("user.email", user.email.as_str())
        .equals("two_factor.enabled", false)
        .equals("has_password", true)
        .has("sessions")
        .missing("user.password")
        .missing("user.two_factor_secret");

    Ok(())
}

#[laravel::test]
async fn guests_cannot_see_the_profile(app: Application) {
    app.get(PROFILE).await.assert_redirect_to("/login");
}

#[laravel::test]
async fn a_user_can_update_their_name(app: Application) -> laravel::Result<()> {
    let user = user_with_password().await?;

    app.put(PROFILE)
        .acting_as(&user)
        .form([("name", "Renamed"), ("email", user.email.as_str())])
        .await
        .assert_redirect()
        .assert_session_has("status", "Profil diperbarui.");

    app.assert_database_has("users", json!({ "id": user.id, "name": "Renamed" }))
        .await;

    Ok(())
}

#[laravel::test]
async fn changing_the_email_requires_the_current_password(app: Application) -> laravel::Result<()> {
    let user = user_with_password().await?;
    let mail = mail::fake();

    app.put(PROFILE)
        .acting_as(&user)
        .form([("name", user.name.as_str()), ("email", "new@example.com")])
        .await
        .assert_invalid_in("profile", &["current_password"]);

    app.put(PROFILE)
        .acting_as(&user)
        .form([
            ("name", user.name.as_str()),
            ("email", "new@example.com"),
            ("current_password", "wrong"),
        ])
        .await
        .assert_invalid_in("profile", &["current_password"]);

    app.assert_database_missing("users", json!({ "email": "new@example.com" }))
        .await;
    mail.assert_nothing_sent();

    Ok(())
}

#[laravel::test]
async fn the_email_can_be_changed_with_the_current_password(app: Application) -> laravel::Result<()> {
    let user = user_with_password().await?;
    let old_email = user.email.clone();
    let mail = mail::fake();

    app.put(PROFILE)
        .acting_as(&user)
        .form([
            ("name", user.name.as_str()),
            ("email", "New@Example.com"),
            ("current_password", "password"),
        ])
        .await
        .assert_redirect();

    app.assert_database_has("users", json!({ "id": user.id, "email": "new@example.com" }))
        .await;
    mail.assert_queued_where::<EmailChanged>(|queued| queued.has_to(&old_email));

    Ok(())
}

#[laravel::test]
async fn the_email_must_be_unique(app: Application) -> laravel::Result<()> {
    let user = user_with_password().await?;
    let other = User::factory().create().await?;

    app.put(PROFILE)
        .acting_as(&user)
        .form([
            ("name", user.name.as_str()),
            ("email", other.email.as_str()),
            ("current_password", "password"),
        ])
        .await
        .assert_invalid_in("profile", &["email"]);

    Ok(())
}

#[laravel::test]
async fn a_user_can_upload_and_remove_an_avatar(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("public")?;
    let user = user_with_password().await?;

    app.put(PROFILE)
        .acting_as(&user)
        .form([("name", user.name.as_str()), ("email", user.email.as_str())])
        .attach("avatar", Attachment::fake_image("me.png", 64, 64))
        .await
        .assert_redirect();

    // acting_as memakai instance yang diberikan, jadi muat ulang agar avatar yang tersimpan ikut terbawa.
    let user = User::query().find(user.id).await?.unwrap();
    let avatar = user.avatar.clone().expect("avatar tersimpan");
    disk.assert_exists(&avatar).await;

    app.put(PROFILE)
        .acting_as(&user)
        .form([
            ("name", user.name.as_str()),
            ("email", user.email.as_str()),
            ("remove_avatar", "1"),
        ])
        .await
        .assert_redirect();

    disk.assert_missing(&avatar).await;
    app.assert_database_has("users", json!({ "id": user.id, "avatar": null }))
        .await;

    Ok(())
}

#[laravel::test]
async fn the_password_can_be_changed(app: Application) -> laravel::Result<()> {
    let user = user_with_password().await?;
    let mail = mail::fake();

    app.put(format!("{PROFILE}/kata-sandi"))
        .acting_as(&user)
        .form([
            ("current_password", "password"),
            ("password", "a-better-password-1"),
            ("password_confirmation", "a-better-password-1"),
        ])
        .await
        .assert_redirect();

    mail.assert_queued_where::<PasswordChanged>(|queued| queued.has_to(&user.email));

    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "a-better-password-1")])
        .await
        .assert_redirect_to("/users");

    Ok(())
}

#[laravel::test]
async fn the_password_is_not_changed_with_a_wrong_current_password(app: Application) -> laravel::Result<()> {
    let user = user_with_password().await?;
    let mail = mail::fake();

    app.put(format!("{PROFILE}/kata-sandi"))
        .acting_as(&user)
        .form([
            ("current_password", "wrong"),
            ("password", "a-better-password-1"),
            ("password_confirmation", "a-better-password-1"),
        ])
        .await
        .assert_invalid_in("password", &["current_password"]);

    mail.assert_nothing_sent();

    Ok(())
}

#[laravel::test]
async fn two_factor_can_be_enabled_with_a_valid_code(app: Application) -> laravel::Result<()> {
    let user = user_with_password().await?;
    let secret = totp::generate_secret();

    app.put(format!("{PROFILE}/dua-faktor"))
        .acting_as(&user)
        .with_session(json!({ "two_factor": { "pending_secret": secret } }))
        .form([("code", "000000")])
        .await
        .assert_invalid_in("two_factor_code", &["code"]);

    let code = totp::code_for(&secret, unix_time()).unwrap();
    app.put(format!("{PROFILE}/dua-faktor"))
        .acting_as(&user)
        .with_session(json!({ "two_factor": { "pending_secret": secret } }))
        .form([("code", code.as_str())])
        .await
        .assert_redirect()
        .assert_session_where("two_factor.recovery_codes", |codes: Vec<String>| codes.len() == 10);

    let user = User::query().find(user.id).await?.unwrap();
    assert!(user.two_factor_confirmed_at.is_some());
    assert_eq!(
        user.two_factor_secret.as_deref().map(String::as_str),
        Some(secret.as_str())
    );

    Ok(())
}

#[laravel::test]
async fn two_factor_can_be_disabled(app: Application) -> laravel::Result<()> {
    let mut user = user_with_password().await?;
    enable_two_factor(&mut user, &totp::generate_secret()).await?;

    app.delete(format!("{PROFILE}/dua-faktor"))
        .acting_as(&user)
        .form([("current_password", "password")])
        .await
        .assert_redirect();

    app.assert_database_has("users", json!({ "id": user.id, "two_factor_confirmed_at": null }))
        .await;

    Ok(())
}

#[laravel::test]
async fn login_with_two_factor_requires_a_code(app: Application) -> laravel::Result<()> {
    let mut user = user_with_password().await?;
    let secret = totp::generate_secret();
    enable_two_factor(&mut user, &secret).await?;

    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "password")])
        .await
        .assert_redirect_to("/login/two-factor");

    // Tanpa tantangan yang tertunda, halaman verifikasi mengembalikan ke login.
    app.get("/login/two-factor").await.assert_redirect_to("/login");
    app.get("/users").await.assert_redirect_to("/login");

    Ok(())
}

#[laravel::test]
async fn a_valid_code_completes_the_two_factor_login(app: Application) -> laravel::Result<()> {
    let mut user = user_with_password().await?;
    let secret = totp::generate_secret();
    enable_two_factor(&mut user, &secret).await?;

    let pending = json!({ "login": { "two_factor": { "user_id": user.id, "remember": false } } });

    app.post("/login/two-factor")
        .with_session(pending.clone())
        .form([("code", "000000")])
        .await
        .assert_invalid(&["code"]);

    let code = totp::code_for(&secret, unix_time()).unwrap();
    app.post("/login/two-factor")
        .with_session(pending)
        .form([("code", code.as_str())])
        .await
        .assert_redirect_to("/users");

    app.assert_database_missing("users", json!({ "id": user.id, "last_login_at": null }))
        .await;

    Ok(())
}

#[laravel::test]
async fn a_recovery_code_works_once(app: Application) -> laravel::Result<()> {
    let mut user = user_with_password().await?;
    enable_two_factor(&mut user, &totp::generate_secret()).await?;

    let pending = json!({ "login": { "two_factor": { "user_id": user.id, "remember": false } } });

    app.post("/login/two-factor")
        .with_session(pending.clone())
        .form([("code", "abcde-12345")])
        .await
        .assert_redirect_to("/users");

    app.post("/login/two-factor")
        .with_session(pending)
        .form([("code", "abcde-12345")])
        .await
        .assert_invalid(&["code"]);

    Ok(())
}

#[laravel::test]
async fn other_devices_can_be_logged_out(app: Application) -> laravel::Result<()> {
    let user = user_with_password().await?;

    app.delete(format!("{PROFILE}/sesi"))
        .acting_as(&user)
        .form([("current_password", "wrong")])
        .await
        .assert_invalid_in("sessions", &["current_password"]);

    app.delete(format!("{PROFILE}/sesi"))
        .acting_as(&user)
        .form([("current_password", "password")])
        .await
        .assert_redirect();

    Ok(())
}

#[laravel::test]
async fn an_account_can_be_deleted_with_the_password(app: Application) -> laravel::Result<()> {
    let user = user_with_password().await?;

    app.delete(PROFILE)
        .acting_as(&user)
        .form([("current_password", "wrong")])
        .await
        .assert_invalid_in("delete_account", &["current_password"]);

    app.delete(PROFILE)
        .acting_as(&user)
        .form([("current_password", "password")])
        .await
        .assert_redirect_to("/login");

    app.assert_database_missing("users", json!({ "id": user.id })).await;

    Ok(())
}
