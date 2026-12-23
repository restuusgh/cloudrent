import { db } from "./db.ts";

declare const Bun: {
  password: {
    hash(password: string, options: { algorithm: "argon2id" }): Promise<string>;
  };
};

interface AdminSeedConfig {
  email: string;
  name: string;
  password: string;
}

function getAdminConfig(): AdminSeedConfig | undefined {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const name = process.env.ADMIN_NAME?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!email && !name && !password) return undefined;
  if (!email || !name || !password) {
    throw new Error("ADMIN_EMAIL, ADMIN_NAME, dan ADMIN_PASSWORD harus diatur bersama.");
  }
  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD harus memiliki minimal 8 karakter.");
  }

  return { email, name, password };
}

let pendingSeed: Promise<void> | undefined;

async function runSeed(): Promise<void> {
  const admin = getAdminConfig();
  if (!admin) return;

  const passwordHash = await Bun.password.hash(admin.password, { algorithm: "argon2id" });

  await db.orm.public.User.upsert({
    create: {
      email: admin.email,
      name: admin.name,
      passwordHash,
      role: "admin",
      isActive: true,
    },
    update: {
      name: admin.name,
      passwordHash,
      role: "admin",
      isActive: true,
    },
    conflictOn: ["email"],
  });
}

export function seed(): Promise<void> {
  pendingSeed ??= runSeed().catch((error: unknown) => {
    pendingSeed = undefined;
    throw error;
  });
  return pendingSeed;
}
