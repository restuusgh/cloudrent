use serde::Serialize;
use sqlx::FromRow;

// Baris dari tabel users (termasuk hash, tidak pernah dikirim ke klien)
#[derive(Debug, FromRow)]
pub struct UserRecord {
    pub id: i32,
    pub name: String,
    pub email: String,
    pub password_hash: String,
    pub role: String,
    pub is_active: bool,
}

// Bentuk yang dikirim ke frontend
#[derive(Debug, Serialize)]
pub struct UserResponse {
    pub id: i32,
    pub name: String,
    pub email: String,
    pub role: String,
}
