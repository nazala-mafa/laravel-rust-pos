use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use super::ListQuery;
use crate::models::ProductCategory;

#[laravel::input(fills = ProductCategory)]
#[validate(authenticated)]
pub struct NewProductCategory {
    #[validate(required, max_length(255), unique(ProductCategory::name))]
    pub name: String,
}

#[laravel::input(fills = ProductCategory)]
#[validate(authenticated)]
pub struct EditProductCategory {
    #[validate(required, max_length(255), unique(ProductCategory::name, ignore = route("product_category")))]
    pub name: String,
}

pub async fn index(Query(list): Query<ListQuery>) -> laravel::Result<Page> {
    let categories = ProductCategory::query()
        .order_by(ProductCategory::name.asc())
        .paginate(list.per_page)
        .await?
        .with_query_string();

    Ok(inertia::render("product_categories/Index", props! { categories }))
}

pub async fn store(Valid(input): Valid<NewProductCategory>) -> laravel::Result<Redirect> {
    create!(ProductCategory {
        slug: input.name.slug(),
        ..&input
    })
    .await?;

    Ok(Redirect::back().with("status", "Kategori dibuat."))
}

pub async fn update(
    mut category: ProductCategory,
    Valid(input): Valid<EditProductCategory>,
) -> laravel::Result<Redirect> {
    update!(category {
        slug: input.name.slug(),
        ..&input
    })
    .await?;

    Ok(Redirect::back().with("status", "Kategori diperbarui."))
}

pub async fn destroy(category: ProductCategory) -> laravel::Result<Redirect> {
    category.delete().await?;

    Ok(Redirect::back().with("status", "Kategori dihapus."))
}
