use laravel::model::{BelongsToMany, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

use crate::models::{ProductCategory, Sku};

#[model]
pub struct Product {
    pub id: u64,
    pub name: String,
    pub description: String,
    pub price: Decimal,
    pub stock: u32,
    pub image: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to_many(
        table = "products_categories",
        foreign_join_key = "product_id",
        related_join_key = "product_category_id"
    )]
    pub categories: BelongsToMany<ProductCategory>,
    #[has_many]
    pub skus: HasMany<Sku>,
}

#[factory(Product)]
pub struct ProductFactory;

impl ProductFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Product> {
        create!(Product {
            name: fake.name(),
            description: fake.sentence(),
            price: fake.decimal(5..=999, 2),
            stock: fake.number(100..150),
        })
    }
}
