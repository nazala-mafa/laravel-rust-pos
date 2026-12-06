use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("products", |table| {
            table.id();
            table.string("name");
            table.text("description");
            table.big_integer("price");
            table.integer("stock").default(0);
            table.timestamps();
        })
        .await
}
