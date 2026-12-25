# Password reset API

## Setup

Run `migrations/001_password_reset_otps.sql` against the API database. Set
`SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, and `SMTP_FROM` in
the API environment to enable email delivery. SMTP settings are optional at
startup, but forgot-password requests for existing active accounts need a
working SMTP configuration.

## Endpoints

### `POST /auth/forgot-password`

Request:

```json
{ "email": "user@example.com" }
```

Returns a generic `202 Accepted` response and emails a six-digit OTP when the
address belongs to an active account. The OTP expires after 10 minutes.

### `POST /auth/verify-otp`

Request:

```json
{ "email": "user@example.com", "otp": "123456" }
```

Marks the OTP as verified. A maximum of five invalid OTP attempts is allowed.

### `POST /auth/reset-password`

Request:

```json
{ "email": "user@example.com", "otp": "123456", "new_password": "new-password" }
```

Requires the same verified OTP. The OTP is consumed after the password is
updated successfully.
