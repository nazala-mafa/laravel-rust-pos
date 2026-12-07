use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use super::ListQuery;
use crate::models::Warehouse;

#[laravel::input(fills = Warehouse)]
#[validate(authenticated)]
pub struct NewWarehouse {
    #[validate(required, max_length(50), unique(Warehouse::code))]
    pub code: String,
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(max_length(1000))]
    pub address: Option<String>,
}

#[laravel::input(fills = Warehouse)]
#[validate(authenticated)]
pub struct EditWarehouse {
    #[validate(required, max_length(50), unique(Warehouse::code, ignore = route("warehouse")))]
    pub code: String,
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(max_length(1000))]
    pub address: Option<String>,
}

pub async fn index(Query(list): Query<ListQuery>) -> laravel::Result<Page> {
    let warehouses = Warehouse::query()
        .order_by(Warehouse::name.asc())
        .paginate(list.per_page)
        .await?
        .with_query_string();

    Ok(inertia::render("warehouses/Index", props! { warehouses }))
}

pub async fn store(Valid(input): Valid<NewWarehouse>) -> laravel::Result<Redirect> {
    create!(Warehouse { ..input }).await?;

    Ok(Redirect::back().with("status", "Gudang dibuat."))
}

pub async fn update(mut warehouse: Warehouse, Valid(input): Valid<EditWarehouse>) -> laravel::Result<Redirect> {
    update!(warehouse { ..input }).await?;

    Ok(Redirect::back().with("status", "Gudang diperbarui."))
}
