mod auth;
mod config;
mod db;
mod error;
mod handlers;
mod models;
mod provisioning;
mod repositories;
mod routes;
mod state;

use std::net::SocketAddr;

use tracing_subscriber::EnvFilter;

use crate::{config::Config, state::AppState};

#[tokio::main]
async fn main() {
    dotenvy::dotenv().ok();

    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| EnvFilter::new("info,tower_http=debug")),
        )
        .init();

    let config = match Config::from_env() {
        Ok(config) => config,
        Err(e) => {
            eprintln!("Konfigurasi tidak valid: {e}");
            std::process::exit(1);
        }
    };

    let pool = db::connect(&config.database_url)
        .await
        .expect("gagal terhubung ke database, cek DATABASE_URL");

    let port = config.port;
    let app = routes::build(AppState { db: pool, config });

    let addr = SocketAddr::from(([127, 0, 0, 1], port));
    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("gagal membuka port");

    tracing::info!("API berjalan di http://localhost:{port}");

    axum::serve(listener, app).await.expect("server berhenti");
}
