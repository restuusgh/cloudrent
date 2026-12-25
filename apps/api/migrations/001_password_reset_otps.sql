CREATE TABLE IF NOT EXISTS password_reset_otps (
    email TEXT PRIMARY KEY REFERENCES users(email) ON DELETE CASCADE,
    otp_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ NOT NULL,
    verified_at TIMESTAMPTZ,
    attempts SMALLINT NOT NULL DEFAULT 0 CHECK (attempts >= 0 AND attempts <= 5)
);

CREATE INDEX IF NOT EXISTS password_reset_otps_expires_at_idx
    ON password_reset_otps (expires_at);
