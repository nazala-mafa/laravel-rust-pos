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

pub async fn stock_card() -> Page {
    inertia::render("inventory/StockCard", props! {})
}

pub async fn stock_balance() -> Page {
    inertia::render("inventory/StockBalance", props! {})
}
