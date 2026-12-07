use app::models::{Product, ProductCategory, User};
use laravel::testing::prelude::*;

#[laravel::test]
async fn products_are_listed(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    Product::factory().count(3).create().await?;

    app.get("/products").acting_as(&user).await.assert_ok();

    Ok(())
}

#[laravel::test]
async fn the_list_size_can_be_chosen(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    Product::factory().count(7).create().await?;

    app.get("/products?per_page=5")
        .acting_as(&user)
        .await
        .assert_inertia()
        .equals("products.per_page", 5)
        .equals("products.total", 7);

    app.get("/products?per_page=1000")
        .acting_as(&user)
        .await
        .assert_inertia()
        .equals("products.per_page", 10);

    Ok(())
}

#[laravel::test]
async fn a_product_can_be_created(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/products")
        .acting_as(&user)
        .form([
            ("name", "Keyboard"),
            ("description", "Mechanical"),
            ("price", "250000.50"),
            ("stock", "10"),
        ])
        .await
        .assert_redirect();

    app.assert_database_has("products", json!({ "name": "Keyboard", "price": "250000.50" }))
        .await;

    Ok(())
}

#[laravel::test]
async fn a_product_can_be_updated(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let product = Product::factory().create().await?;

    app.put(format!("/products/{}", product.id))
        .acting_as(&user)
        .form([
            ("name", "Renamed"),
            ("description", product.description.as_str()),
            ("price", "1000"),
            ("stock", "5"),
        ])
        .await
        .assert_redirect();

    app.assert_database_has("products", json!({ "id": product.id, "name": "Renamed" }))
        .await;

    Ok(())
}

#[laravel::test]
async fn a_product_can_be_deleted(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let product = Product::factory().create().await?;

    app.delete(format!("/products/{}", product.id))
        .acting_as(&user)
        .await
        .assert_redirect();

    app.assert_database_missing("products", json!({ "id": product.id }))
        .await;

    Ok(())
}

#[laravel::test]
async fn a_product_can_be_created_with_categories(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let category = ProductCategory::factory().create().await?;
    let id = category.id.to_string();

    app.post("/products")
        .acting_as(&user)
        .form([
            ("name", "Mouse"),
            ("description", "Wireless"),
            ("price", "1000"),
            ("stock", "3"),
            ("category_ids[]", id.as_str()),
        ])
        .await
        .assert_redirect();

    app.assert_database_has("products_categories", json!({ "product_category_id": category.id }))
        .await;

    Ok(())
}

#[laravel::test]
async fn product_categories_are_synced_on_update(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let product = Product::factory().create().await?;
    let old = ProductCategory::factory().create().await?;
    let new = ProductCategory::factory().create().await?;
    product.categories().attach(&old).await?;
    let id = new.id.to_string();

    app.put(format!("/products/{}", product.id))
        .acting_as(&user)
        .form([
            ("name", product.name.as_str()),
            ("description", product.description.as_str()),
            ("price", "1000"),
            ("stock", "5"),
            ("category_ids[]", id.as_str()),
        ])
        .await
        .assert_redirect();

    app.assert_database_missing("products_categories", json!({ "product_category_id": old.id }))
        .await;
    app.assert_database_has("products_categories", json!({ "product_category_id": new.id }))
        .await;

    Ok(())
}

#[laravel::test]
async fn a_product_price_allows_at_most_two_decimal_places(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/products")
        .acting_as(&user)
        .from("/products/create")
        .form([
            ("name", "Keyboard"),
            ("description", "Mechanical"),
            ("price", "10.999"),
            ("stock", "10"),
        ])
        .await
        .assert_redirect_back_with_errors(&["price"]);

    Ok(())
}

#[laravel::test]
async fn a_category_can_be_created_quickly(app: Application) -> laravel::Result<()> {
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
