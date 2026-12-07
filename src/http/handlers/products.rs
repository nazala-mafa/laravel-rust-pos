use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;

use super::ListQuery;
use crate::models::{Product, ProductCategory};

#[laravel::input(fills = Product)]
#[validate(authenticated)]
pub struct NewProduct {
    #[validate(required, max_length(255), unique(Product::name))]
    pub name: String,
    #[validate(required, max_length(1000))]
    pub description: String,
    #[validate(required, decimal(0, 2), min_value(0))]
    pub price: Decimal,
    #[validate(required)]
    pub stock: u32,
    #[fill(skip)]
    #[serde(default)]
    #[validate(bail, max_items(20), each(exists(ProductCategory::id)))]
    pub category_ids: Vec<u64>,
}

#[laravel::input(fills = Product)]
#[validate(authenticated)]
pub struct EditProduct {
    #[validate(required, max_length(255), unique(Product::name, ignore = route("product")))]
    pub name: String,
    #[validate(required, max_length(1000))]
    pub description: String,
    #[validate(required, decimal(0, 2), min_value(0))]
    pub price: Decimal,
    #[validate(required)]
    pub stock: u32,
    #[fill(skip)]
    #[serde(default)]
    #[validate(bail, max_items(20), each(exists(ProductCategory::id)))]
    pub category_ids: Vec<u64>,
}

pub async fn index(Query(list): Query<ListQuery>) -> laravel::Result<Page> {
    let products = Product::query()
        .with(Product::categories)
        .order_by(Product::created_at.desc())
        .order_by(Product::id.desc())
        .paginate(list.per_page)
        .await?
        .with_query_string();

    Ok(inertia::render("products/Index", props! { products }))
}

pub async fn create() -> laravel::Result<Page> {
    let categories = ProductCategory::query()
        .order_by(ProductCategory::name.asc())
        .get()
        .await?;

    Ok(inertia::render("products/Create", props! { categories }))
}

pub async fn store(Valid(input): Valid<NewProduct>) -> laravel::Result<Redirect> {
    let product = create!(Product { ..&input }).await?;
    product.categories().attach(&input.category_ids).await?;

    Ok(redirect!(show, &product).with("status", "Product created."))
}

pub async fn show(mut product: Product) -> laravel::Result<Page> {
    product.load(Product::categories).await?;

    Ok(inertia::render("products/Show", props! { product }))
}

pub async fn edit(mut product: Product) -> laravel::Result<Page> {
    product.load(Product::categories).await?;
    let categories = ProductCategory::query()
        .order_by(ProductCategory::name.asc())
        .get()
        .await?;

    Ok(inertia::render("products/Edit", props! { product, categories }))
}

pub async fn update(mut product: Product, Valid(input): Valid<EditProduct>) -> laravel::Result<Redirect> {
    update!(product { ..&input }).await?;
    product.categories().sync(&input.category_ids).await?;

    Ok(redirect!(show, &product).with("status", "Product updated."))
}

pub async fn destroy(product: Product) -> laravel::Result<Redirect> {
    product.delete().await?;

    Ok(redirect!(index).with("status", "Product deleted."))
}
