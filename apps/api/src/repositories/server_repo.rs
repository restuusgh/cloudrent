use sqlx::PgPool;

use crate::{
    error::AppError,
    models::server::{Server, ServerRow},
};

const SELECT_SERVER: &str = "\
    SELECT s.id, s.hostname, s.status, \
           p.id AS plan_id, p.name AS plan_name, \
           p.vcpu, p.ram_gb, p.disk_gb, p.price_per_hour \
    FROM servers s \
    JOIN plans p ON p.id = s.plan_id";

pub async fn list_by_user(pool: &PgPool, user_id: i32) -> Result<Vec<Server>, AppError> {
    let rows = sqlx::query_as::<_, ServerRow>(&format!(
        "{SELECT_SERVER} WHERE s.user_id = $1 ORDER BY s.id DESC"
    ))
    .bind(user_id)
    .fetch_all(pool)
    .await?;

    Ok(rows.into_iter().map(Server::from).collect())
}

pub async fn find_by_id(
    pool: &PgPool,
    user_id: i32,
    server_id: i32,
) -> Result<Option<Server>, AppError> {
    let row = sqlx::query_as::<_, ServerRow>(&format!(
        "{SELECT_SERVER} WHERE s.id = $1 AND s.user_id = $2"
    ))
    .bind(server_id)
    .bind(user_id)
    .fetch_optional(pool)
    .await?;

    Ok(row.map(Server::from))
}

pub async fn create(
    pool: &PgPool,
    user_id: i32,
    plan_id: i32,
    hostname: &str,
) -> Result<Server, AppError> {
    let id: i32 = sqlx::query_scalar(
        "INSERT INTO servers (hostname, user_id, plan_id) \
         VALUES ($1, $2, $3) \
         RETURNING id",
    )
    .bind(hostname)
    .bind(user_id)
    .bind(plan_id)
    .fetch_one(pool)
    .await
    .map_err(|e| match &e {
        sqlx::Error::Database(db) if db.is_unique_violation() => {
            AppError::Conflict("Hostname sudah dipakai di akunmu".to_string())
        }
        _ => AppError::from(e),
    })?;

    find_by_id(pool, user_id, id)
        .await?
        .ok_or_else(|| AppError::Internal("server baru tidak ditemukan".to_string()))
}

pub async fn mark_running(pool: &PgPool, server_id: i32) -> Result<(), AppError> {
    sqlx::query(
        "UPDATE servers \
         SET status = 'running', started_at = now() \
         WHERE id = $1 AND status = 'provisioning'",
    )
    .bind(server_id)
    .execute(pool)
    .await?;

    Ok(())
}
