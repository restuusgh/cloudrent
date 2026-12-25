use argon2::password_hash::rand_core::{OsRng, RngCore};

pub fn generate() -> String {
    format!("{:06}", OsRng.next_u32() % 1_000_000)
}
