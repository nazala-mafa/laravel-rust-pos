use app::models::{ProductCategory, User};
use laravel::testing::prelude::*;

#[laravel::test]
async fn categories_are_listed(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    ProductCategory::factory().count(3).create().await?;

    app.get("/product-categories")
        .acting_as(&user)
        .await
        .assert_inertia()
        .equals("categories.total", 3);

    Ok(())
}

#[laravel::test]
async fn a_category_gets_a_slug_from_its_name(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/product-categories")
        .acting_as(&user)
        .form([("name", "Home Office")])
        .await
        .assert_redirect();

    app.assert_database_has(
        "product_categories",
        json!({ "name": "Home Office", "slug": "home-office" }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn a_category_can_be_renamed(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let category = ProductCategory::factory().create().await?;

    app.put(format!("/product-categories/{}", category.id))
        .acting_as(&user)
        .form([("name", "Garden Tools")])
        .await
        .assert_redirect();

    app.assert_database_has(
        "product_categories",
        json!({ "id": category.id, "slug": "garden-tools" }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn deleting_a_category_only_unlinks_its_products(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let category = ProductCategory::factory().create().await?;
    let product = app::models::Product::factory().create().await?;
    product.categories().attach(&category).await?;

    app.delete(format!("/product-categories/{}", category.id))
        .acting_as(&user)
        .await
        .assert_redirect();

    app.assert_database_missing("product_categories", json!({ "id": category.id }))
        .await;
    app.assert_database_has("products", json!({ "id": product.id })).await;

    Ok(())
}
