use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

#[model]
pub struct Unit {
    pub id: u64,
    pub name: String,
    pub base_unit_id: Option<u64>,
    pub factor_to_base: Option<Decimal>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(Unit)]
pub struct UnitFactory;

impl UnitFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Unit> {
        create!(Unit {
            name: fake.unique().name(),
        })
    }
}
