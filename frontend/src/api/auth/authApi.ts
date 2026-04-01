import api, { AUTH_TOKEN_STORAGE_KEY } from "../client";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  // backend treats blank as no last name
  lastName?: string;
  email: string;
  password: string;
}

// POST /auth/login | POST /auth/register
export interface AuthTokenResponse {
  token: string;
}

// login user and return JWT
export async function login(body: LoginRequest): Promise<AuthTokenResponse> {
  const { data } = await api.post<AuthTokenResponse>("/auth/login", body);
  localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, data.token);
  return data;
}

// register a new user and return JWT
export async function register(body: RegisterRequest): Promise<AuthTokenResponse> {
  const { data } = await api.post<AuthTokenResponse>("/auth/register", {
    firstName: body.firstName,
    lastName: body.lastName ?? null,
    email: body.email,
    password: body.password,
  });
  localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, data.token);
  return data;
}

// logout user and remove JWT
export function logout(): void {
  localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
}
