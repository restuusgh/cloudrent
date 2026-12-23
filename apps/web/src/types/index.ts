export type ServerStatus =
  | "provisioning"
  | "running"
  | "stopped"
  | "terminated";

export type Role = "customer" | "admin";

export interface Plan {
  id: number;
  name: string;
  vcpu: number;
  ramGb: number;
  diskGb: number;
  pricePerHour: number;
}

export interface Server {
  id: number;
  hostname: string;
  plan: Plan;
  status: ServerStatus;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface AuthResponse {
  token: string;
  user: User;
}