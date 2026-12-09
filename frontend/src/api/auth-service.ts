import { api } from "./client";
import type { LoginResponse, User } from "../types/user";

export async function register(name: string, email: string, password: string): Promise<User> {
  const { data } = await api.post<User>("/auth/register", { name, email, password });
  return data;
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>("/auth/login", { email, password });
  return data;
}

// GET /auth/me: token hâlâ geçerli mi, kim olarak giriş yaptım?
export async function getCurrentUser(): Promise<User> {
  const { data } = await api.get<User>("/auth/me");
  return data;
}
