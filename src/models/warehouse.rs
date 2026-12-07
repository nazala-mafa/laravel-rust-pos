use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model]
pub struct Warehouse {
    pub id: u64,
    pub code: String,
    pub name: String,
    pub address: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(Warehouse)]
pub struct WarehouseFactory;

impl WarehouseFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Warehouse> {
        create!(Warehouse {
            code: fake.unique().name(),
            name: fake.name(),
        })
    }
}
