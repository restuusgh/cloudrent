import type { AuthResponse, Plan, Server } from "../types";
import { mockPlans, mockServers } from "../mocks/data";
import { getToken } from "./auth-storage";

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();

  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const payload: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const body = payload as { error?: unknown; message?: unknown } | null;
    const message = typeof body?.error === "string" ? body.error
      : typeof body?.message === "string" ? body.message
      : `Request gagal (${res.status})`;
    throw new Error(message);
  }
  return payload as T;
}

function delay<T>(data: T, ms = 400): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}

function mockAuth(email: string, name?: string): AuthResponse {
  return {
    token: "mock-token",
    user: { id: 1, name: name ?? email.split("@")[0], email, role: "customer" },
  };
}

export const api = {
  getPlans: (): Promise<Plan[]> =>
    USE_MOCK ? delay(mockPlans) : request<Plan[]>("/plans"),

  getServers: (): Promise<Server[]> =>
    USE_MOCK ? delay([...mockServers]) : request<Server[]>("/servers"),

  login: (email: string, password: string): Promise<AuthResponse> => {
    if (USE_MOCK) {
      // Mock: email apa saja, password minimal 6 karakter
      if (password.length < 6) {
        return Promise.reject(new Error("Email atau password salah"));
      }
      return delay(mockAuth(email));
    }
    return request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  register: (
    name: string,
    email: string,
    password: string
  ): Promise<AuthResponse> => {
    if (USE_MOCK) {
      return delay(mockAuth(email, name));
    }
    return request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
  },

  createServer: (planId: number, hostname: string): Promise<Server> => {
    if (USE_MOCK) {
      const plan = mockPlans.find((p) => p.id === planId);
      if (!plan) return Promise.reject(new Error("Paket tidak ditemukan"));

      const server: Server = {
        id: Math.max(0, ...mockServers.map((s) => s.id)) + 1,
        hostname,
        plan,
        status: "provisioning",
      };
      mockServers.push(server);
      return delay(server);
    }
    return request<Server>("/servers", {
      method: "POST",
      body: JSON.stringify({ planId, hostname }),
    });
  },
};
