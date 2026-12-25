use axum::{extract::State, http::StatusCode, Json};
use serde::Deserialize;

use crate::{
    auth::extractor::AuthUser,
    error::AppError,
    models::server::Server,
    provisioning,
    repositories::{plan_repo, server_repo},
    state::AppState,
};

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateServerRequest {
    pub plan_id: i32,
    pub hostname: String,
}

fn validate_hostname(hostname: &str) -> Result<(), AppError> {
    let valid = !hostname.is_empty()
        && hostname.len() <= 63
        && !hostname.starts_with('-')
        && !hostname.ends_with('-')
        && hostname
            .chars()
            .all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-');

    if valid {
        Ok(())
    } else {
        Err(AppError::BadRequest(
            "Hostname hanya boleh huruf kecil, angka, dan tanda hubung (maks. 63 karakter)"
                .to_string(),
        ))
    }
}

pub async fn list(
    State(state): State<AppState>,
    user: AuthUser,
) -> Result<Json<Vec<Server>>, AppError> {
    let servers = server_repo::list_by_user(&state.db, user.id).await?;
    Ok(Json(servers))
}

pub async fn create(
    State(state): State<AppState>,
    user: AuthUser,
    Json(body): Json<CreateServerRequest>,
) -> Result<(StatusCode, Json<Server>), AppError> {
    let hostname = body.hostname.trim().to_lowercase();
    validate_hostname(&hostname)?;

    if !plan_repo::exists_active(&state.db, body.plan_id).await? {
        return Err(AppError::NotFound("Paket tidak ditemukan".to_string()));
    }

    let server = server_repo::create(&state.db, user.id, body.plan_id, &hostname).await?;

    provisioning::simulate(state.db.clone(), server.id);

    Ok((StatusCode::CREATED, Json(server)))
}
