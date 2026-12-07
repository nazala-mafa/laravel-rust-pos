use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("skus", |table| {
            table.id();
            table.foreign_id("product_id").constrained().cascade_on_delete();
            table.foreign_id("unit_id").references("units").restrict_on_delete();
            table.string("code").unique();
            table.string("variant").nullable();
            table.integer("min_stock").nullable();
            table.timestamps();
        })
        .await
}
