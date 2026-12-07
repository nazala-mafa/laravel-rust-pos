use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn the_design_system_page_renders(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/app/desain-sistem")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("DesignSystem");

    Ok(())
}

#[laravel::test]
async fn guests_cannot_see_the_design_system(app: Application) {
    app.get("/app/desain-sistem").await.assert_redirect();
}
