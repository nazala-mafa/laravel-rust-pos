use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;
use laravel::routing::Action;
use laravel::{http::middleware::PreventRequestForgery, routing::resource};

use crate::http::handlers::{
    pages, product_categories, products, profile, sessions, social, units, users, warehouses, welcome,
};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", sessions::create);
        route.post("/login", sessions::store);
        route.get("/login/two-factor", sessions::challenge);
        route.post("/login/two-factor", sessions::verify);

        route.get("/auth/{provider}/redirect", social::redirect);
        route.get("/auth/{provider}/callback", social::callback);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", sessions::destroy);

        resource!(users);
        resource!(products);
        resource!(product_categories).except([Action::Create, Action::Edit, Action::Show]);
        resource!(units).except([Action::Create, Action::Edit, Action::Show, Action::Destroy]);
        resource!(warehouses).except([Action::Create, Action::Edit, Action::Show, Action::Destroy]);

        route.get("/app/dashboard", pages::dashboard);
        route.get("/app/desain-sistem", pages::design_system);
        route.get("/app/persediaan/penyesuaian-stok", pages::stock_adjustments);
        route.get("/app/persediaan/penyesuaian-stok/baru", pages::stock_adjustments_create);
        route.get("/app/persediaan/penyesuaian-stok/ubah", pages::stock_adjustments_edit);
        route.get("/app/persediaan/barang-rusak", pages::damaged_goods);
        route.get("/app/persediaan/barang-rusak/baru", pages::damaged_goods_create);
        route.get("/app/persediaan/barang-rusak/ubah", pages::damaged_goods_edit);
        route.get("/app/persediaan/saldo-stok", pages::stock_balance);
        route.get("/app/persediaan/saldo-stok/pergerakan", pages::stock_movements);
        route.get("/app/persediaan/rekonsiliasi", pages::inventory_reconciliation);
        route.get("/app/penjualan/pelanggan", pages::customers);
        route.get("/app/penjualan/pelanggan/baru", pages::customers_create);
        route.get("/app/penjualan/pelanggan/ubah", pages::customers_edit);
        route.get("/app/penjualan/harga-dan-pajak", pages::sales_pricing);
        route.get("/app/penjualan/pembayaran-dan-retur", pages::sales_payments);
        route.get("/app/penjualan/sales-representative", pages::sales_reps);
        route.get("/app/penjualan/kanal-penjualan", pages::sales_channels);
        route.get("/app/penjualan/penjualan", pages::sales);
        route.get("/app/penjualan/penjualan/baru", pages::sales_create);
        route.get("/app/penjualan/penjualan/ubah", pages::sales_edit);
        route.get("/app/penjualan/penjualan/lihat", pages::sales_show);
        route.get("/app/penjualan/pembayaran", pages::sales_receipts);
        route.get("/app/penjualan/pembayaran/baru", pages::sales_receipts_create);
        route.get("/app/penjualan/retur-penjualan", pages::sales_returns);
        route.get("/app/penjualan/retur-penjualan/baru", pages::sales_returns_create);
        route.get("/app/penjualan/retur-penjualan/ubah", pages::sales_returns_edit);
        route.get("/app/penjualan/piutang", pages::receivables);
        route.get("/app/pembelian/penerimaan-barang", pages::goods_receipts);
        route.get("/app/pembelian/penerimaan-barang/baru", pages::goods_receipts_create);
        route.get("/app/pembelian/penerimaan-barang/ubah", pages::goods_receipts_edit);
        route.get("/app/pembelian/faktur-pemasok", pages::supplier_invoices);
        route.get("/app/pembelian/faktur-pemasok/baru", pages::supplier_invoices_create);
        route.get("/app/pembelian/faktur-pemasok/lihat", pages::supplier_invoices_show);
        route.get("/app/pembelian/pembayaran-pemasok", pages::supplier_payments);
        route.get(
            "/app/pembelian/pembayaran-pemasok/baru",
            pages::supplier_payments_create,
        );
        route.get("/app/pembelian/utang", pages::payables);
        route.get("/app/pembelian/pemasok", pages::suppliers);
        route.get("/app/pembelian/pemasok/baru", pages::suppliers_create);
        route.get("/app/pembelian/pemasok/ubah", pages::suppliers_edit);
        route.get("/app/akuntansi/jurnal", pages::journals);
        route.get("/app/akuntansi/jurnal/baru", pages::journals_create);
        route.get("/app/akuntansi/jurnal/lihat", pages::journals_show);
        route.get("/app/akuntansi/peristiwa-posting", pages::posting_events);
        route.get("/app/akuntansi/chart-of-accounts", pages::accounts);
        route.get("/app/akuntansi/periode-akuntansi", pages::accounting_periods);
        route.get("/app/akuntansi/aturan-posting", pages::posting_rules);
        route.get("/app/akuntansi/pemetaan-akun", pages::account_mappings);
        route.get("/app/akuntansi/buku-besar", pages::ledger);
        route.get("/app/laporan/neraca-saldo", pages::trial_balance);
        route.get("/app/laporan/laba-rugi", pages::income_statement);
        route.get("/app/laporan/neraca", pages::balance_sheet);
        route.get("/app/laporan/arus-kas", pages::cash_flow);
        route.get("/app/laporan/rekonsiliasi", pages::report_reconciliation);
        route.get("/app/laporan/tutup-periode", pages::period_close);
        route.get("/app/laporan/audit-trail", pages::audit_trail);
        route.get("/app/pengaturan/peran-dan-izin", pages::roles);
        route.get("/app/pengaturan/profil", profile::show);
        route.get("/app/pengaturan/tampilan", pages::appearance);
        route.put("/app/pengaturan/profil", profile::update);
        route.delete("/app/pengaturan/profil", profile::destroy);
        route.put("/app/pengaturan/profil/kata-sandi", profile::update_password);
        route.delete("/app/pengaturan/profil/sesi", profile::destroy_other_sessions);
        route.post("/app/pengaturan/profil/dua-faktor", profile::enable_two_factor);
        route.put("/app/pengaturan/profil/dua-faktor", profile::confirm_two_factor);
        route.delete("/app/pengaturan/profil/dua-faktor", profile::disable_two_factor);
        route.get("/app/{module}/{menu}", pages::show);
    });

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
