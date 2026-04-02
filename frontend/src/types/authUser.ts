// Response body from GET /api/users/me
export type AuthUserRole = "ADMIN" | "USER";

export interface AuthUser {
  // UUID serialized as a string in JSON
  userId: string;
  firstName: string;
  // Omitted or null when the user has no last name set
  lastName?: string | null;
  email: string;
  role: AuthUserRole;
  // Omitted or null when the user has no avatar
  avatarUrl?: string | null;
}
