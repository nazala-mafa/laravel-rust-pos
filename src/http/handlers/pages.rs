use laravel::inertia::{self, Page, props};

pub async fn dashboard() -> Page {
    inertia::render("Page", props! {})
}

pub async fn show() -> Page {
    inertia::render("Page", props! {})
}

pub async fn design_system() -> Page {
    inertia::render("DesignSystem", props! {})
}

pub async fn inventory_reconciliation() -> Page {
    inertia::render("inventory/Reconciliation", props! {})
}

pub async fn stock_movements() -> Page {
    inertia::render("inventory/StockMovements", props! {})
}

pub async fn stock_balance() -> Page {
    inertia::render("inventory/StockBalance", props! {})
}

pub async fn stock_adjustments() -> Page {
    inertia::render("stock_adjustments/Index", props! {})
}

pub async fn stock_adjustments_create() -> Page {
    inertia::render("stock_adjustments/Create", props! {})
}

pub async fn stock_adjustments_edit() -> Page {
    inertia::render("stock_adjustments/Edit", props! {})
}

pub async fn damaged_goods() -> Page {
    inertia::render("damaged_goods/Index", props! {})
}

pub async fn damaged_goods_create() -> Page {
    inertia::render("damaged_goods/Create", props! {})
}

pub async fn damaged_goods_edit() -> Page {
    inertia::render("damaged_goods/Edit", props! {})
}

pub async fn customers() -> Page {
    inertia::render("customers/Index", props! {})
}

pub async fn customers_create() -> Page {
    inertia::render("customers/Create", props! {})
}

pub async fn customers_edit() -> Page {
    inertia::render("customers/Edit", props! {})
}

pub async fn sales_pricing() -> Page {
    inertia::render("sales_pricing/Index", props! {})
}

pub async fn sales_payments() -> Page {
    inertia::render("sales_payments/Index", props! {})
}

pub async fn pricing_rules() -> Page {
    inertia::render("sales_master/PricingRules", props! {})
}

pub async fn discount_types() -> Page {
    inertia::render("sales_master/DiscountTypes", props! {})
}

pub async fn sales_reps() -> Page {
    inertia::render("sales_master/SalesReps", props! {})
}

pub async fn sales_channels() -> Page {
    inertia::render("sales_master/SalesChannels", props! {})
}

pub async fn customer_addresses() -> Page {
    inertia::render("sales_master/CustomerAddresses", props! {})
}

pub async fn customer_segments() -> Page {
    inertia::render("sales_master/CustomerSegments", props! {})
}

pub async fn loyalty() -> Page {
    inertia::render("sales_master/Loyalty", props! {})
}

pub async fn commission_rules() -> Page {
    inertia::render("sales_master/CommissionRules", props! {})
}

pub async fn credit_scores() -> Page {
    inertia::render("sales_master/CreditScores", props! {})
}

pub async fn sales() -> Page {
    inertia::render("sales/Index", props! {})
}

pub async fn sales_create() -> Page {
    inertia::render("sales/Create", props! {})
}

pub async fn sales_edit() -> Page {
    inertia::render("sales/Edit", props! {})
}

pub async fn sales_show() -> Page {
    inertia::render("sales/Show", props! {})
}

pub async fn sales_receipts() -> Page {
    inertia::render("sales_receipts/Index", props! {})
}

pub async fn sales_receipts_create() -> Page {
    inertia::render("sales_receipts/Create", props! {})
}

pub async fn sales_returns() -> Page {
    inertia::render("sales_returns/Index", props! {})
}

pub async fn sales_returns_edit() -> Page {
    inertia::render("sales_returns/Edit", props! {})
}

pub async fn sales_returns_create() -> Page {
    inertia::render("sales_returns/Create", props! {})
}

pub async fn receivables() -> Page {
    inertia::render("receivables/Index", props! {})
}
