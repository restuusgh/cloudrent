# database

A minimal minimal app with Prisma 8 and Prisma Composer.

## Run locally

```bash
bun run dev:composer
```

This builds the app and starts it with Composer. PostgreSQL projects get a local Prisma Postgres database and apply the committed migrations automatically.

## Deploy

```bash
bun run deploy
```

The deploy script builds the framework output, provisions Prisma Postgres when selected, applies migrations, and deploys the app to Prisma Compute.

A deploy migrates the production database to the `production` ref, `migrations/app/refs/production.json`. `prisma dev` and preview deploys migrate to the contract you last emitted, so they need a planned migration that ends at it. To give another environment, such as staging, its own ref, see [Deploying with Composer](https://docs.prisma.io/docs/composer/deploying).

Create or update the admin idempotently by setting `ADMIN_EMAIL`, `ADMIN_NAME`, and `ADMIN_PASSWORD` in `.env`, then run:

```bash
bun run db:seed
```

The seed hashes the password with Argon2id, matching the API's password verifier. It does nothing when the admin environment values are unset; if only some values are set, it reports an error.


## Prisma

- Contract: `src/prisma/contract.prisma`
- Prisma and Composer config: `prisma.config.ts`
- Composer app: `module.ts` and `service.ts`

After changing the contract, emit it:

```bash
bun run contract:emit
```

Plan a migration from the contract the production ref points at to the new contract. The command prints the migration directory it writes:

```bash
bun prisma migration plan --name <change-name> --from production
```

Point the production ref at that directory, so the next deploy migrates production to it:

```bash
bun prisma migration ref set production <migration-directory>
```

Commit the contract and the `migrations/` folder together.

To use the framework's development server directly, run `bun run dev`. This direct mode requires `DATABASE_URL`.

To update Prisma, change `prisma`, `@prisma/composer`, `@prisma/composer-prisma-cloud` and every `@prisma/orm-*` package together, in every `package.json` that lists them, and keep the versions exact. Each `prisma` version works with one Composer version and one ORM release.
