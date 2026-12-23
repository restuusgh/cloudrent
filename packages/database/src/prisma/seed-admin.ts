import { seed } from "./seed.ts";

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const name = process.env.ADMIN_NAME?.trim();
const password = process.env.ADMIN_PASSWORD;

if (!email || !name || !password) {
  throw new Error("Atur ADMIN_EMAIL, ADMIN_NAME, dan ADMIN_PASSWORD di .env sebelum menjalankan seed.");
}

await seed();
console.info(`Seed admin berhasil untuk ${email}.`);
