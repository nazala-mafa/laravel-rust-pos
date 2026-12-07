use app::models::{Product, ProductCategory, Unit, User};
use laravel::http::client::Attachment;
use laravel::model::create;
use laravel::storage;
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
    let unit = Unit::factory().create().await?;
    let unit_id = unit.id.to_string();

    app.post("/products")
        .acting_as(&user)
        .form([
            ("name", "Keyboard"),
            ("description", "Mechanical"),
            ("price", "250000.50"),
            ("skus[0][code]", "SKU-1"),
            ("skus[0][unit_id]", unit_id.as_str()),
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
    let unit = Unit::factory().create().await?;
    let unit_id = unit.id.to_string();
    let product = Product::factory().create().await?;

    app.put(format!("/products/{}", product.id))
        .acting_as(&user)
        .form([
            ("name", "Renamed"),
            ("description", product.description.as_str()),
            ("price", "1000"),
            ("skus[0][code]", "SKU-1"),
            ("skus[0][unit_id]", unit_id.as_str()),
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
    let unit = Unit::factory().create().await?;
    let unit_id = unit.id.to_string();
    let category = ProductCategory::factory().create().await?;
    let id = category.id.to_string();

    app.post("/products")
        .acting_as(&user)
        .form([
            ("name", "Mouse"),
            ("description", "Wireless"),
            ("price", "1000"),
            ("skus[0][code]", "SKU-1"),
            ("skus[0][unit_id]", unit_id.as_str()),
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
    let unit = Unit::factory().create().await?;
    let unit_id = unit.id.to_string();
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
            ("skus[0][code]", "SKU-1"),
            ("skus[0][unit_id]", unit_id.as_str()),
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
    let unit = Unit::factory().create().await?;
    let unit_id = unit.id.to_string();

    app.post("/products")
        .acting_as(&user)
        .from("/products/create")
        .form([
            ("name", "Keyboard"),
            ("description", "Mechanical"),
            ("price", "10.999"),
            ("skus[0][code]", "SKU-1"),
            ("skus[0][unit_id]", unit_id.as_str()),
            ("stock", "10"),
        ])
        .await
        .assert_redirect_back_with_errors(&["price"]);

    Ok(())
}

#[laravel::test]
async fn a_product_requires_at_least_one_sku(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/products")
        .acting_as(&user)
        .from("/products/create")
        .form([
            ("name", "Keyboard"),
            ("description", "Mechanical"),
            ("price", "1000"),
            ("stock", "1"),
        ])
        .await
        .assert_redirect_back_with_errors(&["skus"]);

    Ok(())
}

#[laravel::test]
async fn a_product_can_have_many_skus_with_a_minimum_stock(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let unit = Unit::factory().create().await?;
    let unit_id = unit.id.to_string();

    app.post("/products")
        .acting_as(&user)
        .form([
            ("name", "Shirt"),
            ("description", "Cotton"),
            ("price", "50000"),
            ("stock", "0"),
            ("skus[0][code]", "SHIRT-S"),
            ("skus[0][variant]", "Small"),
            ("skus[0][unit_id]", unit_id.as_str()),
            ("skus[0][min_stock]", "5"),
            ("skus[1][code]", "SHIRT-L"),
            ("skus[1][variant]", "Large"),
            ("skus[1][unit_id]", unit_id.as_str()),
        ])
        .await
        .assert_redirect();

    app.assert_database_has("skus", json!({ "code": "SHIRT-S", "min_stock": 5 }))
        .await;
    app.assert_database_has("skus", json!({ "code": "SHIRT-L", "variant": "Large" }))
        .await;

    Ok(())
}

#[laravel::test]
async fn sku_codes_must_be_unique(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let unit = Unit::factory().create().await?;
    let unit_id = unit.id.to_string();
    let product = Product::factory().create().await?;
    create!(product.skus() { code: "DUP-1".to_string(), variant: None, unit_id: unit.id, min_stock: None }).await?;

    app.post("/products")
        .acting_as(&user)
        .from("/products/create")
        .form([
            ("name", "Other"),
            ("description", "Other"),
            ("price", "1000"),
            ("stock", "1"),
            ("skus[0][code]", "DUP-1"),
            ("skus[0][unit_id]", unit_id.as_str()),
        ])
        .await
        .assert_redirect_back_with_errors(&["skus.0.code"]);

    Ok(())
}

#[laravel::test]
async fn skus_are_synced_on_update(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let unit = Unit::factory().create().await?;
    let unit_id = unit.id.to_string();
    let product = Product::factory().create().await?;
    let kept =
        create!(product.skus() { code: "KEEP".to_string(), variant: None, unit_id: unit.id, min_stock: None }).await?;
    create!(product.skus() { code: "DROP".to_string(), variant: None, unit_id: unit.id, min_stock: None }).await?;
    let kept_id = kept.id.to_string();

    app.put(format!("/products/{}", product.id))
        .acting_as(&user)
        .form([
            ("name", product.name.as_str()),
            ("description", product.description.as_str()),
            ("price", "1000"),
            ("stock", "5"),
            ("skus[0][id]", kept_id.as_str()),
            ("skus[0][code]", "KEPT"),
            ("skus[0][unit_id]", unit_id.as_str()),
            ("skus[1][code]", "NEW"),
            ("skus[1][unit_id]", unit_id.as_str()),
        ])
        .await
        .assert_redirect();

    app.assert_database_has("skus", json!({ "id": kept.id, "code": "KEPT" }))
        .await;
    app.assert_database_has("skus", json!({ "code": "NEW" })).await;
    app.assert_database_missing("skus", json!({ "code": "DROP" })).await;

    Ok(())
}

#[laravel::test]
async fn a_product_image_is_stored_and_removed_with_the_product(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let unit = Unit::factory().create().await?;
    let unit_id = unit.id.to_string();
    let disk = storage::fake("public")?;

    app.post("/products")
        .acting_as(&user)
        .form([
            ("name", "Mug"),
            ("description", "Ceramic"),
            ("price", "1000"),
            ("stock", "1"),
            ("skus[0][code]", "MUG-1"),
            ("skus[0][unit_id]", unit_id.as_str()),
        ])
        .attach("image", Attachment::fake_image("mug.png", 64, 64))
        .await
        .assert_redirect();

    let product = Product::query().first_or_fail().await?;
    let path = product.image.clone().expect("image path");
    disk.assert_exists(&path).await;

    app.delete(format!("/products/{}", product.id))
        .acting_as(&user)
        .await
        .assert_redirect();
    disk.assert_missing(&path).await;

    Ok(())
}
