use axum::{
    extract::FromRequestParts,
    http::{header, request::Parts},
};

use crate::{auth::jwt, error::AppError, state::AppState};

// Taruh `user: AuthUser` di parameter handler untuk mewajibkan login.
#[allow(dead_code)]
pub struct AuthUser {
    pub id: i32,
    pub role: String,
}

impl FromRequestParts<AppState> for AuthUser {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let value = parts
            .headers
            .get(header::AUTHORIZATION)
            .and_then(|v| v.to_str().ok())
            .ok_or(AppError::Unauthorized)?;

        let token = value
            .strip_prefix("Bearer ")
            .ok_or(AppError::Unauthorized)?;

        let claims = jwt::verify_token(token, &state.config.jwt_secret)?;

        Ok(AuthUser {
            id: claims.sub,
            role: claims.role,
        })
    }
}