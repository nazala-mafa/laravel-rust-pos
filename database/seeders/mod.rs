use laravel::db::seeder;
use laravel::model::create;

use crate::models::{Product, ProductCategory, User};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    create!(User::factory() {
        name: "Test User",
        email: "test@example.com",
    })
    .await?;

    User::factory().count(10).create().await?;
    let categories = ProductCategory::factory().count(5).create().await?;
    let products = Product::factory().count(26).create().await?;

    for (i, product) in products.iter().enumerate() {
        product.categories().attach(&categories[i % categories.len()]).await?;
    }

    Ok(())
}
