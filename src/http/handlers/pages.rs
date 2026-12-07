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
