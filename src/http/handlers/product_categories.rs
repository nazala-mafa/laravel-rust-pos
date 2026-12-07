use laravel::model::create;
use laravel::prelude::*;

use crate::models::ProductCategory;

#[laravel::input(fills = ProductCategory)]
#[validate(authenticated)]
pub struct NewProductCategory {
    #[validate(required, max_length(255), unique(ProductCategory::name))]
    pub name: String,
}

pub async fn store(Valid(input): Valid<NewProductCategory>) -> laravel::Result<Redirect> {
    create!(ProductCategory {
        slug: input.name.slug(),
        ..&input
    })
    .await?;

    Ok(Redirect::back().with("status", "Kategori dibuat."))
}
