use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{Product, Unit};

#[model]
pub struct Sku {
    pub id: u64,
    pub product_id: u64,
    pub unit_id: u64,
    pub code: String,
    pub variant: Option<String>,
    pub min_stock: Option<u32>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub product: BelongsTo<Product>,
    #[belongs_to]
    pub unit: BelongsTo<Unit>,
}
