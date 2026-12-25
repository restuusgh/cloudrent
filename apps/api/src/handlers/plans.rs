use axum::{extract::State, Json};

use crate::{error::AppError, models::plan::Plan, repositories::plan_repo, state::AppState};

pub async fn list(State(state): State<AppState>) -> Result<Json<Vec<Plan>>, AppError> {
    let plans = plan_repo::list_active(&state.db).await?;
    Ok(Json(plans))
}
