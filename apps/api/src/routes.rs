use axum::{
    http::{header, Method},
    routing::{get, post},
    Router,
};
use tower_http::{cors::CorsLayer, trace::TraceLayer};

use crate::{handlers, state::AppState};

pub fn build(state: AppState) -> Router {
    let cors = CorsLayer::new()
        .allow_origin(state.config.cors_origin.clone())
        .allow_methods([Method::GET, Method::POST, Method::OPTIONS])
        .allow_headers([header::CONTENT_TYPE, header::AUTHORIZATION]);

    Router::new()
        .route("/health", get(handlers::health::check))
        .route("/plans", get(handlers::plans::list))
        .route("/auth/register", post(handlers::auth::register))
        .route("/auth/login", post(handlers::auth::login))
        .route(
            "/auth/forgot-password",
            post(handlers::password_reset::forgot_password),
        )
        .route(
            "/auth/verify-otp",
            post(handlers::password_reset::verify_otp),
        )
        .route(
            "/auth/reset-password",
            post(handlers::password_reset::reset_password),
        )
        .route(
            "/servers",
            get(handlers::servers::list).post(handlers::servers::create),
        )
        .layer(cors)
        .layer(TraceLayer::new_for_http())
        .with_state(state)
}
