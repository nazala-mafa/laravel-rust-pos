use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("warehouses", |table| {
            table.id();
            table.string("code").unique();
            table.string("name");
            table.text("address").nullable();
            table.timestamps();
        })
        .await
}
