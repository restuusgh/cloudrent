use sqlx::PgPool;

use crate::{error::AppError, models::plan::Plan};

pub async fn list_active(pool: &PgPool) -> Result<Vec<Plan>, AppError> {
    let plans = sqlx::query_as::<_, Plan>(
        "SELECT id, name, vcpu, ram_gb, disk_gb, price_per_hour \
         FROM plans \
         WHERE is_active = true \
         ORDER BY price_per_hour ASC, id ASC",
    )
    .fetch_all(pool)
    .await?;

    Ok(plans)
}

pub async fn exists_active(pool: &PgPool, plan_id: i32) -> Result<bool, AppError> {
    let row =
        sqlx::query_as::<_, (i32,)>("SELECT id FROM plans WHERE id = $1 AND is_active = true")
            .bind(plan_id)
            .fetch_optional(pool)
            .await?;

    Ok(row.is_some())
}
