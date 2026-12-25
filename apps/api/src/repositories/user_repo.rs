use sqlx::PgPool;

use crate::{error::AppError, models::user::UserRecord};

pub async fn find_by_email(pool: &PgPool, email: &str) -> Result<Option<UserRecord>, AppError> {
    let user = sqlx::query_as::<_, UserRecord>(
        "SELECT id, name, email, password_hash, role, is_active \
         FROM users \
         WHERE email = $1",
    )
    .bind(email)
    .fetch_optional(pool)
    .await?;

    Ok(user)
}

// Membuat user sekaligus wallet-nya dalam satu transaksi:
// kalau salah satu gagal, keduanya dibatalkan.
pub async fn create_with_wallet(
    pool: &PgPool,
    name: &str,
    email: &str,
    password_hash: &str,
) -> Result<UserRecord, AppError> {
    let mut tx = pool.begin().await?;

    let user = sqlx::query_as::<_, UserRecord>(
        "INSERT INTO users (name, email, password_hash) \
         VALUES ($1, $2, $3) \
         RETURNING id, name, email, password_hash, role, is_active",
    )
    .bind(name)
    .bind(email)
    .bind(password_hash)
    .fetch_one(&mut *tx)
    .await
    .map_err(|e| match &e {
        sqlx::Error::Database(db) if db.is_unique_violation() => {
            AppError::Conflict("Email sudah terdaftar".to_string())
        }
        _ => AppError::from(e),
    })?;

    sqlx::query("INSERT INTO wallets (user_id) VALUES ($1)")
        .bind(user.id)
        .execute(&mut *tx)
        .await?;

    tx.commit().await?;

    Ok(user)
}
