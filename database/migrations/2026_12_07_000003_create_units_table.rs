use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("units", |table| {
            table.id();
            table.string("name").unique();
            table.foreign_id("base_unit_id").nullable().references("units").restrict_on_delete();
            table.decimal("factor_to_base", 12, 2).nullable();
            table.timestamps();
        })
        .await
}
