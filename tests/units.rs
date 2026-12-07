use app::models::{Unit, User};
use laravel::testing::prelude::*;

#[laravel::test]
async fn a_base_unit_and_a_converted_unit_can_be_created(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/units")
        .acting_as(&user)
        .form([("name", "pcs")])
        .await
        .assert_redirect();
    let pcs = Unit::query().first_or_fail().await?;
    let base = pcs.id.to_string();

    app.post("/units")
        .acting_as(&user)
        .form([
            ("name", "dus"),
            ("base_unit_id", base.as_str()),
            ("factor_to_base", "12"),
        ])
        .await
        .assert_redirect();

    app.assert_database_has("units", json!({ "name": "dus", "base_unit_id": pcs.id }))
        .await;

    Ok(())
}

#[laravel::test]
async fn a_conversion_factor_is_required_with_a_base_unit(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let pcs = Unit::factory().create().await?;
    let base = pcs.id.to_string();

    app.post("/units")
        .acting_as(&user)
        .from("/units")
        .form([("name", "dus"), ("base_unit_id", base.as_str())])
        .await
        .assert_redirect_back_with_errors(&["factor_to_base"]);

    Ok(())
}

#[laravel::test]
async fn a_unit_cannot_be_its_own_base(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let unit = Unit::factory().create().await?;
    let id = unit.id.to_string();

    app.put(format!("/units/{}", unit.id))
        .acting_as(&user)
        .from("/units")
        .form([
            ("name", unit.name.as_str()),
            ("base_unit_id", id.as_str()),
            ("factor_to_base", "2"),
        ])
        .await
        .assert_redirect_back_with_errors(&["base_unit_id"]);

    Ok(())
}
