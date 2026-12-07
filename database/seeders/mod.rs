use laravel::db::seeder;
use laravel::model::create;

use crate::models::{Product, ProductCategory, Unit, User, Warehouse};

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

    let pcs = create!(Unit { name: "pcs" }).await?;
    create!(Unit {
        name: "dus",
        base_unit_id: pcs.id,
        factor_to_base: "12".parse::<laravel::numeric::Decimal>()?
    })
    .await?;
    create!(Warehouse {
        code: "GDG-01",
        name: "Gudang Utama"
    })
    .await?;

    for (i, product) in products.iter().enumerate() {
        product.categories().attach(&categories[i % categories.len()]).await?;
        create!(product.skus() {
            code: format!("SKU-{:04}", product.id),
            variant: None,
            unit_id: pcs.id,
            min_stock: 10,
        })
        .await?;
    }

    Ok(())
}
