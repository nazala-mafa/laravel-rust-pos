use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::storage;
use laravel::validation::InvalidInput;

use super::ListQuery;
use crate::models::{Product, ProductCategory, Sku, Unit};

#[laravel::input]
pub struct SkuInput {
    pub id: Option<u64>,
    #[validate(required, max_length(100))]
    pub code: String,
    #[validate(max_length(255))]
    pub variant: Option<String>,
    #[validate(required, exists(Unit::id))]
    pub unit_id: u64,
    #[validate(min_value(0))]
    pub min_stock: Option<u32>,
}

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
    #[fill(skip)]
    #[validate(required, min_items(1), max_items(50))]
    pub skus: Vec<SkuInput>,
    #[fill(skip)]
    #[validate(image, max_kilobytes(2048))]
    pub image: Option<UploadedFile>,
    #[fill(skip)]
    #[serde(default)]
    pub remove_image: bool,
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
    #[fill(skip)]
    #[validate(required, min_items(1), max_items(50))]
    pub skus: Vec<SkuInput>,
    #[fill(skip)]
    #[validate(image, max_kilobytes(2048))]
    pub image: Option<UploadedFile>,
    #[fill(skip)]
    #[serde(default)]
    pub remove_image: bool,
}

pub async fn index(Query(list): Query<ListQuery>) -> laravel::Result<Page> {
    let products = Product::query()
        .with(Product::categories)
        .with(Product::skus)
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

    let units = all_units().await?;

    Ok(inertia::render("products/Create", props! { categories, units }))
}

pub async fn store(Valid(input): Valid<NewProduct>) -> laravel::Result<Redirect> {
    check_sku_codes(&input.skus).await?;

    let mut product = create!(Product { ..&input }).await?;
    product.categories().attach(&input.category_ids).await?;
    sync_skus(&product, &input.skus).await?;
    store_image(&mut product, input.image.as_ref(), input.remove_image).await?;

    Ok(redirect!(show, &product).with("status", "Product created."))
}

pub async fn show(mut product: Product) -> laravel::Result<Page> {
    product.load(Product::categories).await?;
    product.load(Product::skus).await?;
    let units = all_units().await?;

    Ok(inertia::render("products/Show", props! { product, units }))
}

pub async fn edit(mut product: Product) -> laravel::Result<Page> {
    product.load(Product::categories).await?;
    product.load(Product::skus).await?;
    let categories = ProductCategory::query()
        .order_by(ProductCategory::name.asc())
        .get()
        .await?;
    let units = all_units().await?;

    Ok(inertia::render("products/Edit", props! { product, categories, units }))
}

pub async fn update(mut product: Product, Valid(input): Valid<EditProduct>) -> laravel::Result<Redirect> {
    check_sku_codes(&input.skus).await?;

    update!(product { ..&input }).await?;
    product.categories().sync(&input.category_ids).await?;
    sync_skus(&product, &input.skus).await?;
    store_image(&mut product, input.image.as_ref(), input.remove_image).await?;

    Ok(redirect!(show, &product).with("status", "Product updated."))
}

pub async fn destroy(product: Product) -> laravel::Result<Redirect> {
    if let Some(path) = &product.image {
        storage::disk("public")?.delete(path).await?;
    }
    product.delete().await?;

    Ok(redirect!(index).with("status", "Product deleted."))
}

async fn all_units() -> laravel::Result<Vec<Unit>> {
    Unit::query().order_by(Unit::name.asc()).get().await
}

async fn check_sku_codes(skus: &[SkuInput]) -> laravel::Result<()> {
    let mut errors = InvalidInput::new();

    for (index, sku) in skus.iter().enumerate() {
        let repeated = skus[..index].iter().any(|other| other.code == sku.code);
        let mut taken = Sku::query().filter(Sku::code.eq(sku.code.as_str()));
        if let Some(id) = sku.id {
            taken = taken.filter(Sku::id.ne(id));
        }

        if repeated || taken.count().await? > 0 {
            errors.add(format!("skus.{index}.code"), "Kode SKU sudah dipakai.");
        }
    }

    if errors.is_empty() { Ok(()) } else { Err(errors.into()) }
}

async fn sync_skus(product: &Product, skus: &[SkuInput]) -> laravel::Result<()> {
    let kept: Vec<u64> = skus.iter().filter_map(|sku| sku.id).collect();
    product.skus().filter(Sku::id.is_not_in(kept)).delete().await?;

    for sku in skus {
        match sku.id {
            Some(id) => {
                let mut existing = product.skus().filter(Sku::id.eq(id)).first_or_fail().await?;
                update!(existing {
                    code: sku.code.clone(),
                    variant: sku.variant.clone(),
                    unit_id: sku.unit_id,
                    min_stock: sku.min_stock,
                })
                .await?;
            }
            None => {
                create!(product.skus() {
                    code: sku.code.clone(),
                    variant: sku.variant.clone(),
                    unit_id: sku.unit_id,
                    min_stock: sku.min_stock,
                })
                .await?;
            }
        }
    }

    Ok(())
}

async fn store_image(product: &mut Product, image: Option<&UploadedFile>, remove: bool) -> laravel::Result<()> {
    if image.is_none() && !remove {
        return Ok(());
    }

    if let Some(old) = &product.image {
        storage::disk("public")?.delete(old).await?;
    }

    let path = match image {
        Some(file) => Some(file.store("products").disk("public").await?),
        None => None,
    };
    update!(product { image: path }).await?;

    Ok(())
}
