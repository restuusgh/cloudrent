use std::time::Duration;

use sqlx::PgPool;

use crate::repositories::server_repo;

pub fn simulate(pool: PgPool, server_id: i32) {
    tokio::spawn(async move {
        tokio::time::sleep(Duration::from_secs(5)).await;

        if let Err(e) = server_repo::mark_running(&pool, server_id).await {
            tracing::error!("gagal menyalakan server {server_id}: {e}");
        }
    });
}
