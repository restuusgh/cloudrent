use crate::{config::Config, error::AppError};
use lettre::{
    message::Mailbox, transport::smtp::authentication::Credentials, Message, SmtpTransport,
    Transport,
};

pub async fn send_password_reset_otp(
    config: &Config,
    recipient: &str,
    otp: &str,
) -> Result<(), AppError> {
    let host = config.smtp_host.clone();
    let port = config.smtp_port;
    let username = config.smtp_username.clone();
    let password = config.smtp_password.clone();
    let sender = config.smtp_from.clone();
    let recipient = recipient.to_string();
    let otp = otp.to_string();
    tokio::task::spawn_blocking(move || {
        let from: Mailbox = sender.parse().map_err(|e| AppError::Internal(format!("SMTP_FROM tidak valid: {e}")))?;
        let to: Mailbox = recipient.parse().map_err(|e| AppError::Internal(format!("alamat email tidak valid: {e}")))?;
        let message = Message::builder().from(from).to(to).subject("Kode reset password CloudRent")
            .body(format!("Kode OTP reset password Anda: {otp}\n\nKode berlaku selama 10 menit. Jika Anda tidak meminta reset password, abaikan email ini."))
            .map_err(|e| AppError::Internal(format!("gagal membuat email OTP: {e}")))?;
        let mailer = SmtpTransport::starttls_relay(&host)
            .map_err(|e| AppError::Internal(format!("konfigurasi SMTP gagal: {e}")))?
            .port(port).credentials(Credentials::new(username, password)).build();
        mailer.send(&message).map_err(|e| AppError::Internal(format!("gagal mengirim email OTP: {e}")))?;
        Ok::<(), AppError>(())
    }).await.map_err(|e| AppError::Internal(format!("task email OTP gagal: {e}")))??;
    Ok(())
}
