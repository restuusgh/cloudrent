import type { Plan, Server } from "../types";

export const mockPlans: Plan[] = [
  { id: 1, name: "Starter", vcpu: 1, ramGb: 2, diskGb: 25, pricePerHour: 100 },
  { id: 2, name: "Basic", vcpu: 2, ramGb: 4, diskGb: 50, pricePerHour: 200 },
  { id: 3, name: "Pro", vcpu: 4, ramGb: 8, diskGb: 100, pricePerHour: 450 },
  { id: 4, name: "Business", vcpu: 8, ramGb: 16, diskGb: 200, pricePerHour: 900 },
];

export const mockServers: Server[] = [
  { id: 1, hostname: "web-01", plan: mockPlans[1], status: "running" },
  { id: 2, hostname: "db-01", plan: mockPlans[2], status: "running" },
  { id: 3, hostname: "staging-01", plan: mockPlans[0], status: "stopped" },
  { id: 4, hostname: "worker-01", plan: mockPlans[1], status: "provisioning" },
];