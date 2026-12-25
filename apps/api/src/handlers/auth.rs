use axum::{extract::State, http::StatusCode, Json};
use serde::{Deserialize, Serialize};

use crate::{
    auth::{jwt, password},
    error::AppError,
    models::user::{UserRecord, UserResponse},
    repositories::user_repo,
    state::AppState,
};

#[derive(Deserialize)]
pub struct RegisterRequest {
    pub name: String,
    pub email: String,
    pub password: String,
}

#[derive(Deserialize)]
pub struct LoginRequest {
    pub email: String,
    pub password: String,
}

#[derive(Serialize)]
pub struct AuthResponse {
    pub token: String,
    pub user: UserResponse,
}

fn issue_session(user: UserRecord, state: &AppState) -> Result<AuthResponse, AppError> {
    let token = jwt::create_token(
        user.id,
        &user.role,
        &state.config.jwt_secret,
        state.config.jwt_expires_hours,
    )?;

    Ok(AuthResponse {
        token,
        user: UserResponse {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    })
}

pub async fn register(
    State(state): State<AppState>,
    Json(body): Json<RegisterRequest>,
) -> Result<(StatusCode, Json<AuthResponse>), AppError> {
    let name = body.name.trim().to_string();
    let email = body.email.trim().to_lowercase();

    if name.is_empty() {
        return Err(AppError::BadRequest("Nama wajib diisi".to_string()));
    }
    if email.len() < 5 || !email.contains('@') {
        return Err(AppError::BadRequest("Format email tidak valid".to_string()));
    }
    if body.password.len() < 6 {
        return Err(AppError::BadRequest(
            "Password minimal 6 karakter".to_string(),
        ));
    }

    let hash = password::hash(body.password).await?;
    let user = user_repo::create_with_wallet(&state.db, &name, &email, &hash).await?;

    Ok((StatusCode::CREATED, Json(issue_session(user, &state)?)))
}

pub async fn login(
    State(state): State<AppState>,
    Json(body): Json<LoginRequest>,
) -> Result<Json<AuthResponse>, AppError> {
    let email = body.email.trim().to_lowercase();

    let user = user_repo::find_by_email(&state.db, &email)
        .await?
        .ok_or(AppError::InvalidCredentials)?;

    if !user.is_active {
        return Err(AppError::InvalidCredentials);
    }

    let valid = password::verify(body.password, user.password_hash.clone()).await;
    if !valid {
        return Err(AppError::InvalidCredentials);
    }

    Ok(Json(issue_session(user, &state)?))
}
