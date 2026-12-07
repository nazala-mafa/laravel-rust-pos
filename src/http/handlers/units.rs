use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;

use super::ListQuery;
use crate::models::Unit;

#[laravel::input(fills = Unit)]
#[validate(authenticated)]
pub struct NewUnit {
    #[validate(required, max_length(100), unique(Unit::name))]
    pub name: String,
    #[validate(exists(Unit::id, filter = Unit::base_unit_id.is_null()))]
    pub base_unit_id: Option<u64>,
    #[validate(required_with(base_unit_id), decimal(0, 2), min_value(0.01))]
    pub factor_to_base: Option<Decimal>,
}

#[laravel::input(fills = Unit)]
#[validate(authenticated)]
pub struct EditUnit {
    #[validate(required, max_length(100), unique(Unit::name, ignore = route("unit")))]
    pub name: String,
    #[validate(exists(Unit::id, filter = Unit::base_unit_id.is_null()))]
    pub base_unit_id: Option<u64>,
    #[validate(required_with(base_unit_id), decimal(0, 2), min_value(0.01))]
    pub factor_to_base: Option<Decimal>,
}

pub async fn index(Query(list): Query<ListQuery>) -> laravel::Result<Page> {
    let units = Unit::query()
        .order_by(Unit::name.asc())
        .paginate(list.per_page)
        .await?
        .with_query_string();
    let base_units = Unit::query()
        .filter(Unit::base_unit_id.is_null())
        .order_by(Unit::name.asc())
        .get()
        .await?;

    Ok(inertia::render("units/Index", props! { units, base_units }))
}

pub async fn store(Valid(input): Valid<NewUnit>) -> laravel::Result<Redirect> {
    create!(Unit { ..input }).await?;

    Ok(Redirect::back().with("status", "Satuan dibuat."))
}

pub async fn update(mut unit: Unit, Valid(input): Valid<EditUnit>) -> laravel::Result<Redirect> {
    if input.base_unit_id == Some(unit.id) {
        invalid!(base_unit_id => "Satuan tidak boleh menjadi satuan dasar bagi dirinya sendiri.");
    }

    update!(unit { ..input }).await?;

    Ok(Redirect::back().with("status", "Satuan diperbarui."))
}
