use app::models::{User, Warehouse};
use laravel::testing::prelude::*;

#[laravel::test]
async fn warehouses_are_listed(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    Warehouse::factory().count(2).create().await?;

    app.get("/warehouses")
        .acting_as(&user)
        .await
        .assert_inertia()
        .equals("warehouses.total", 2);

    Ok(())
}

#[laravel::test]
async fn a_warehouse_can_be_created_and_updated(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/warehouses")
        .acting_as(&user)
        .form([
            ("code", "GDG-01"),
            ("name", "Gudang Utama"),
            ("address", "Jl. Merdeka 1"),
        ])
        .await
        .assert_redirect();

    let warehouse = Warehouse::query().first_or_fail().await?;

    app.put(format!("/warehouses/{}", warehouse.id))
        .acting_as(&user)
        .form([("code", "GDG-01"), ("name", "Gudang Pusat")])
        .await
        .assert_redirect();

    app.assert_database_has("warehouses", json!({ "id": warehouse.id, "name": "Gudang Pusat" }))
        .await;

    Ok(())
}

#[laravel::test]
async fn warehouse_codes_must_be_unique(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    app.post("/warehouses")
        .acting_as(&user)
        .form([("code", "GDG-01"), ("name", "A")])
        .await
        .assert_redirect();

    app.post("/warehouses")
        .acting_as(&user)
        .from("/warehouses")
        .form([("code", "GDG-01"), ("name", "B")])
        .await
        .assert_redirect_back_with_errors(&["code"]);

    Ok(())
}
