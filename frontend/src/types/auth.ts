/** POST /api/auth/login — matches LoginUserRequest */
export interface LoginUserRequest {
  email: string;
  password: string;
}

/** POST /api/auth/login — matches LoginUserResponse */
export interface LoginUserResponse {
  token: string;
}

/** POST /api/auth/register — matches RegisterUserRequest */
export interface RegisterUserRequest {
  firstName: string;
  lastName?: string | null;
  email: string;
  password: string;
}

/** POST /api/auth/register — matches RegisterUserResponse */
export interface RegisterUserResponse {
  token: string;
}
