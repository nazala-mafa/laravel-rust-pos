pub mod pages;
pub mod product_categories;
pub mod products;
pub mod profile;
pub mod sessions;
pub mod social;
pub mod units;
pub mod users;
pub mod warehouses;
pub mod welcome;

/// Query string bersama untuk halaman daftar (`?per_page=25`).
#[laravel::query]
pub struct ListQuery {
    #[default = 10]
    #[validate(min_value(5), max_value(100))]
    pub per_page: u64,
}
