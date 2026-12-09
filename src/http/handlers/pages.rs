use laravel::inertia::{self, Page, props};

pub async fn dashboard() -> Page {
    inertia::render("dashboard/Index", props! {})
}

pub async fn show() -> Page {
    inertia::render("Page", props! {})
}

pub async fn design_system() -> Page {
    inertia::render("DesignSystem", props! {})
}

pub async fn appearance() -> Page {
    inertia::render("settings/Appearance", props! {})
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

pub async fn sales_reps() -> Page {
    inertia::render("sales_master/SalesReps", props! {})
}

pub async fn sales_channels() -> Page {
    inertia::render("sales_master/SalesChannels", props! {})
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

pub async fn suppliers() -> Page {
    inertia::render("suppliers/Index", props! {})
}

pub async fn suppliers_create() -> Page {
    inertia::render("suppliers/Create", props! {})
}

pub async fn suppliers_edit() -> Page {
    inertia::render("suppliers/Edit", props! {})
}

pub async fn goods_receipts() -> Page {
    inertia::render("goods_receipts/Index", props! {})
}

pub async fn goods_receipts_create() -> Page {
    inertia::render("goods_receipts/Create", props! {})
}

pub async fn goods_receipts_edit() -> Page {
    inertia::render("goods_receipts/Edit", props! {})
}

pub async fn supplier_invoices() -> Page {
    inertia::render("supplier_invoices/Index", props! {})
}

pub async fn supplier_invoices_create() -> Page {
    inertia::render("supplier_invoices/Create", props! {})
}

pub async fn supplier_invoices_show() -> Page {
    inertia::render("supplier_invoices/Show", props! {})
}

pub async fn supplier_payments() -> Page {
    inertia::render("supplier_payments/Index", props! {})
}

pub async fn supplier_payments_create() -> Page {
    inertia::render("supplier_payments/Create", props! {})
}

pub async fn payables() -> Page {
    inertia::render("payables/Index", props! {})
}

pub async fn journals() -> Page {
    inertia::render("journals/Index", props! {})
}

pub async fn journals_create() -> Page {
    inertia::render("journals/Create", props! {})
}

pub async fn journals_show() -> Page {
    inertia::render("journals/Show", props! {})
}

pub async fn posting_events() -> Page {
    inertia::render("posting_events/Index", props! {})
}

pub async fn accounts() -> Page {
    inertia::render("accounts/Index", props! {})
}

pub async fn accounting_periods() -> Page {
    inertia::render("accounting_periods/Index", props! {})
}

pub async fn posting_rules() -> Page {
    inertia::render("posting_rules/Index", props! {})
}

pub async fn account_mappings() -> Page {
    inertia::render("account_mappings/Index", props! {})
}

pub async fn ledger() -> Page {
    inertia::render("ledger/Index", props! {})
}

pub async fn trial_balance() -> Page {
    inertia::render("trial_balance/Index", props! {})
}

pub async fn income_statement() -> Page {
    inertia::render("income_statement/Index", props! {})
}

pub async fn balance_sheet() -> Page {
    inertia::render("balance_sheet/Index", props! {})
}

pub async fn cash_flow() -> Page {
    inertia::render("cash_flow/Index", props! {})
}

pub async fn report_reconciliation() -> Page {
    inertia::render("report_reconciliation/Index", props! {})
}

pub async fn period_close() -> Page {
    inertia::render("period_close/Index", props! {})
}

pub async fn audit_trail() -> Page {
    inertia::render("audit_trail/Index", props! {})
}

pub async fn roles() -> Page {
    inertia::render("roles/Index", props! {})
}
