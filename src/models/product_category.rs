use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model]
pub struct ProductCategory {
    pub id: u64,
    pub name: String,
    pub slug: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(ProductCategory)]
pub struct ProductCategoryFactory;

impl ProductCategoryFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<ProductCategory> {
        let name = fake.unique().name();

        create!(ProductCategory {
            slug: name.to_lowercase().replace(' ', "-"),
            name: name,
        })
    }
}
