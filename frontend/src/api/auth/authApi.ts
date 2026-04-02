import api, { AUTH_TOKEN_STORAGE_KEY } from "@/api/client";
import type {
  LoginUserRequest,
  LoginUserResponse,
  RegisterUserRequest,
  RegisterUserResponse,
} from "@/types/auth";

export async function login(
  body: LoginUserRequest
): Promise<LoginUserResponse> {
  const { data } = await api.post<LoginUserResponse>("/auth/login", body);
  console.log("test");
  return data;
}

export async function register(
  body: RegisterUserRequest
): Promise<RegisterUserResponse> {
  const { data } = await api.post<RegisterUserResponse>("/auth/register", {
    firstName: body.firstName,
    lastName: body.lastName ?? null,
    email: body.email,
    password: body.password,
  });
  return data;
}

export function logout(): void {
  localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
}
