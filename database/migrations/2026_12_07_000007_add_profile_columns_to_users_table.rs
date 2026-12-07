use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("users", |table| {
            table.string("avatar").nullable();
            table.timestamp("last_login_at").nullable();
            table.text("two_factor_secret").nullable();
            table.text("two_factor_recovery_codes").nullable();
            table.timestamp("two_factor_confirmed_at").nullable();
        })
        .await
}
