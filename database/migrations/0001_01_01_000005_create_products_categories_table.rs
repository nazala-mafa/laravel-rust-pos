use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("products_categories", |table| {
            table.foreign_id("product_id").constrained().cascade_on_delete();
            table
                .foreign_id("product_category_id")
                .references("product_categories")
                .cascade_on_delete();

            table.primary(["product_id", "product_category_id"]);
        })
        .await
}
