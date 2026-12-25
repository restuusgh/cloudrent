use axum::{extract::State, http::StatusCode, Json};
use serde::{Deserialize, Serialize};

use crate::{
    auth::{email, otp, password},
    error::AppError,
    repositories::{password_reset_repo, user_repo},
    state::AppState,
};

#[derive(Deserialize)]
pub struct EmailRequest {
    pub email: String,
}

#[derive(Deserialize)]
pub struct VerifyOtpRequest {
    pub email: String,
    pub otp: String,
}

#[derive(Deserialize)]
pub struct ResetPasswordRequest {
    pub email: String,
    pub otp: String,
    pub new_password: String,
}

#[derive(Serialize)]
pub struct MessageResponse {
    pub message: &'static str,
}

fn normalize_email(email: &str) -> Result<String, AppError> {
    let email = email.trim().to_lowercase();
    if email.len() < 5 || !email.contains('@') {
        return Err(AppError::BadRequest("Format email tidak valid".to_string()));
    }
    Ok(email)
}

fn validate_otp(otp: &str) -> bool {
    otp.len() == 6 && otp.bytes().all(|byte| byte.is_ascii_digit())
}

pub async fn forgot_password(
    State(state): State<AppState>,
    Json(body): Json<EmailRequest>,
) -> Result<(StatusCode, Json<MessageResponse>), AppError> {
    let email_address = normalize_email(&body.email)?;
    if let Some(user) = user_repo::find_by_email(&state.db, &email_address).await? {
        if user.is_active {
            let code = otp::generate();
            let hash = password::hash(code).await?;
            password_reset_repo::store_otp(&state.db, &email_address, &hash).await?;
            if let Err(error) =
                email::send_password_reset_otp(&state.config, &email_address, &code).await
            {
                password_reset_repo::delete_otp(&state.db, &email_address).await?;
                return Err(error);
            }
        }
    }
    Ok((
        StatusCode::ACCEPTED,
        Json(MessageResponse {
            message: "Jika email terdaftar, kode OTP akan dikirim.",
        }),
    ))
}

pub async fn verify_otp(
    State(state): State<AppState>,
    Json(body): Json<VerifyOtpRequest>,
) -> Result<Json<MessageResponse>, AppError> {
    let email_address = normalize_email(&body.email)?;
    if !validate_otp(&body.otp) {
        return Err(AppError::BadRequest(
            "OTP harus terdiri dari 6 angka".to_string(),
        ));
    }
    let (hash, _) = password_reset_repo::find_active_otp(&state.db, &email_address)
        .await?
        .ok_or_else(|| {
            AppError::BadRequest("OTP tidak valid atau sudah kedaluwarsa".to_string())
        })?;
    if !password::verify(body.otp, hash).await {
        password_reset_repo::record_failed_attempt(&state.db, &email_address).await?;
        return Err(AppError::BadRequest(
            "OTP tidak valid atau sudah kedaluwarsa".to_string(),
        ));
    }
    password_reset_repo::mark_verified(&state.db, &email_address).await?;
    Ok(Json(MessageResponse {
        message: "OTP berhasil diverifikasi.",
    }))
}

pub async fn reset_password(
    State(state): State<AppState>,
    Json(body): Json<ResetPasswordRequest>,
) -> Result<Json<MessageResponse>, AppError> {
    let email_address = normalize_email(&body.email)?;
    if !validate_otp(&body.otp) {
        return Err(AppError::BadRequest(
            "OTP harus terdiri dari 6 angka".to_string(),
        ));
    }
    if body.new_password.len() < 6 {
        return Err(AppError::BadRequest(
            "Password minimal 6 karakter".to_string(),
        ));
    }
    let (hash, verified) = password_reset_repo::find_active_otp(&state.db, &email_address)
        .await?
        .ok_or_else(|| {
            AppError::BadRequest("OTP tidak valid atau sudah kedaluwarsa".to_string())
        })?;
    if !verified || !password::verify(body.otp, hash).await {
        password_reset_repo::record_failed_attempt(&state.db, &email_address).await?;
        return Err(AppError::BadRequest(
            "OTP belum diverifikasi atau sudah tidak valid".to_string(),
        ));
    }
    let password_hash = password::hash(body.new_password).await?;
    if !password_reset_repo::update_password(&state.db, &email_address, &password_hash).await? {
        return Err(AppError::BadRequest(
            "OTP tidak valid atau sudah kedaluwarsa".to_string(),
        ));
    }
    Ok(Json(MessageResponse {
        message: "Password berhasil diperbarui.",
    }))
}
