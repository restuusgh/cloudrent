import type { Role } from "@/types";

// Halaman utama setiap peran
export function homePathFor(role: Role): string {
  return role === "admin" ? "/admin" : "/customer";
}

// Tujuan setelah login atau daftar:
// - admin selalu ke /admin
// - pelanggan kembali ke halaman asal (misalnya /order/2), kalau tidak ada ke /customer
export function destinationAfterAuth(role: Role, from?: string): string {
  if (role === "admin") return "/admin";
  return from ?? homePathFor(role);
}