use chrono::{Duration, Utc};
use sqlx::PgPool;

use crate::error::AppError;

pub async fn store_otp(pool: &PgPool, email: &str, otp_hash: &str) -> Result<(), AppError> {
    sqlx::query(
        "INSERT INTO password_reset_otps (email, otp_hash, expires_at, verified_at) \
         VALUES ($1, $2, $3, NULL) \
         ON CONFLICT (email) DO UPDATE SET otp_hash = EXCLUDED.otp_hash, \
         expires_at = EXCLUDED.expires_at, verified_at = NULL, attempts = 0, created_at = now()",
    )
    .bind(email)
    .bind(otp_hash)
    .bind(Utc::now() + Duration::minutes(10))
    .execute(pool)
    .await?;
    Ok(())
}

pub async fn find_active_otp(
    pool: &PgPool,
    email: &str,
) -> Result<Option<(String, bool)>, AppError> {
    sqlx::query_as::<_, (String, bool)>(
        "SELECT otp_hash, verified_at IS NOT NULL FROM password_reset_otps \
         WHERE email = $1 AND expires_at > now() AND attempts < 5",
    )
    .bind(email)
    .fetch_optional(pool)
    .await
    .map_err(AppError::from)
}

pub async fn mark_verified(pool: &PgPool, email: &str) -> Result<(), AppError> {
    sqlx::query("UPDATE password_reset_otps SET verified_at = now() WHERE email = $1 AND expires_at > now()")
        .bind(email).execute(pool).await?;
    Ok(())
}

pub async fn record_failed_attempt(pool: &PgPool, email: &str) -> Result<(), AppError> {
    sqlx::query("UPDATE password_reset_otps SET attempts = attempts + 1 WHERE email = $1 AND expires_at > now() AND attempts < 5")
        .bind(email).execute(pool).await?;
    Ok(())
}

pub async fn update_password(
    pool: &PgPool,
    email: &str,
    password_hash: &str,
) -> Result<bool, AppError> {
    let mut tx = pool.begin().await?;
    let user_id = sqlx::query_scalar::<_, i32>(
        "SELECT u.id FROM password_reset_otps r JOIN users u ON u.email = r.email \
         WHERE r.email = $1 AND r.verified_at IS NOT NULL AND r.expires_at > now() \
         AND u.is_active = true FOR UPDATE OF r, u",
    )
    .bind(email)
    .fetch_optional(&mut *tx)
    .await?;
    let Some(user_id) = user_id else {
        return Ok(false);
    };
    sqlx::query("UPDATE users SET password_hash = $1 WHERE id = $2")
        .bind(password_hash)
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
    sqlx::query("DELETE FROM password_reset_otps WHERE email = $1")
        .bind(email)
        .execute(&mut *tx)
        .await?;
    tx.commit().await?;
    Ok(true)
}

pub async fn delete_otp(pool: &PgPool, email: &str) -> Result<(), AppError> {
    sqlx::query("DELETE FROM password_reset_otps WHERE email = $1")
        .bind(email)
        .execute(pool)
        .await?;
    Ok(())
}
