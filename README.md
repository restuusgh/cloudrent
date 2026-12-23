# CloudRent

A SaaS platform for renting cloud servers. Customers pick a plan, rent a server, and pay for what they use, billed hourly. The project also doubles as a hands-on way to learn Rust through a server-rental theme.

## Features

- Landing page and plan listing that anyone can view without logging in
- Login is only required when a customer starts renting, then they return to the order page automatically
- Dashboard to monitor server status (provisioning, running, stopped, terminated)
- Hourly billing: usage is recorded, invoiced, and paid with wallet balance or a payment gateway
- Discount vouchers
- Automatic deployment of customer projects via Docker (planned)

## Tech Stack

| Area | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS v4, shadcn/ui, React Router, TanStack Query |
| Backend | Rust |
| Database | PostgreSQL 18 |
| Schema and migrations | Prisma 8 (contract-first) |
| Monorepo | Bun workspaces, Turborepo, moon |

## Project Structure

```
cloudrent/
├── apps/
│   ├── api/                 # Rust backend
│   └── web/                 # React frontend
├── packages/
│   └── database/            # Schema (contract.prisma) and migrations
├── .moon/
│   └── workspace.yml
├── package.json
├── turbo.json
└── README.md
```

## Prerequisites

- [Bun](https://bun.sh) (this project uses 1.4.x)
- [Rust](https://rustup.rs) (stable, including `cargo`)
- PostgreSQL 18
- Git

Check your versions:

```bash
bun --version
cargo --version
psql --version
```

## Getting Started

### 1. Install dependencies

From the repository root:

```bash
bun install
```

### 2. Set up the database

Create an empty database named `cloudrent` in PostgreSQL, then copy the environment file:

```bash
cp packages/database/.env.example packages/database/.env
```

Set `DATABASE_URL` in `packages/database/.env`, for example:

```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/cloudrent"
```

### 3. Apply migrations

```bash
bun run db:emit
bun run db:migrate
bun run db:status
```

When it succeeds, the database contains 10 tables: `users`, `wallets`, `plans`, `servers`, `usage_records`, `vouchers`, `invoices`, `payments`, `wallet_transactions`, and `payment_webhook_logs`.

### 4. Run the apps

```bash
bun dev
```

This starts the frontend and backend together through Turborepo.

- Frontend: <http://localhost:5173>
- Backend: as configured in `apps/api`

Alternatively, run through moon:

```bash
bun run dev:moon
```

### Frontend mock mode

Until the Rust endpoints are ready, the frontend can use sample data. In `apps/web/.env`:

```
VITE_API_URL=http://localhost:3000
VITE_USE_MOCK=true
```

Set `VITE_USE_MOCK` to `false` once the API is running, then restart the dev server.

## Commands

Run from the repository root:

| Command | Description |
|---|---|
| `bun dev` | Run web and api (Turborepo) |
| `bun run dev:moon` | Run web and api (moon) |
| `bun run build` | Build web and api (Turborepo) |
| `bun run build:moon` | Build web and api (moon) |
| `bun run db:emit` | Generate `contract.json` and `contract.d.ts` from `contract.prisma` |
| `bun run db:migrate` | Apply pending migrations |
| `bun run db:status` | Show migration status |

## Changing the Database Schema

The schema lives in `packages/database/src/prisma/contract.prisma`. Its first line must be `// use prisma-8`.

After editing the schema, run these from `packages/database`:

```bash
bun run contract:emit
bun run migration:plan your_change_name
bun run migrate
```

The `migrations/` folder must be committed to Git.

## Billing Flow

```
Server running → hourly job → UsageRecord (unique per server + hour)
        ↓ end of period
     Invoice (unpaid), optional voucher
        ↓
  pay with wallet balance      pay via gateway
  Wallet decreases             Payment (pending) → webhook → paid
  WalletTransaction
        ↓
  Invoice paid
```

Wallet top-ups use a `Payment` with `purpose = topup`. Gateway webhooks are stored in `PaymentWebhookLog` with a unique `(provider, eventId)` key so the same event is never processed twice.

## Frontend Routes

| Route | Access | Page |
|---|---|---|
| `/` | Public | Landing page |
| `/plans` | Public | Plan listing |
| `/login`, `/register` | Public | Authentication |
| `/order/:planId` | Login required | Order confirmation |
| `/dashboard` | Login required | Server list |

## Planned API Endpoints

| Method | Path | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/plans` | Public |
| GET | `/servers` | Login |
| POST | `/servers` | Login |

Protected endpoints use the header `Authorization: Bearer <token>`.

## Rust Learning Roadmap

| Stage | Feature | Rust concepts |
|---|---|---|
| 1 | Domain models: Plan, Server | `struct`, `enum`, `impl`, ownership |
| 2 | Server status | `enum` with data, `match`, `Option`, `Result` |
| 3 | Business logic and validation | traits, error handling, unit tests |
| 4 | Provisioning simulation | borrowing, `Vec`, `HashMap` |
| 5 | REST API | `axum`, `tokio`, `async/await`, `serde` |
| 6 | Data persistence | `sqlx` + PostgreSQL |
| 7 | Authentication | JWT, middleware, `argon2` |
| 8 | Automatic deployment | Docker API, background jobs |

## Notes

- Prisma Client runs in TypeScript while the backend is written in Rust. In this project Prisma is therefore only the source of truth for the schema and migrations, and Rust queries are written with `sqlx`.
- Prices are stored as `Int` in Rupiah (no decimals).
- Never commit `.env` files. Use `.env.example` as a template.

## Status

Work in progress. The frontend and database schema are in place, and the Rust backend is under development.