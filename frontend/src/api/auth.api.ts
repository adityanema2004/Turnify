import api from "../utils/axios";
import type { AuthUser, StaffUser } from "../types/auth";

export type AuthResponse = AuthUser;

export async function login(email: string, password: string) {
  const res = await api.post<AuthResponse>("/auth/login", {
    email,
    password,
  });
  return res.data;
}

export async function register(
  name: string,
  email: string,
  password: string
) {
  const res = await api.post<AuthResponse>("/auth/register", {
    name,
    email,
    password,
  });
  return res.data;
}

export async function getStaffUsers() {
  const res = await api.get<StaffUser[]>("/auth/staff");
  return res.data;
}

export async function createStaffUser(
  name: string,
  email: string,
  password: string
) {
  const res = await api.post<StaffUser>("/auth/staff", {
    name,
    email,
    password,
  });
  return res.data;
}
