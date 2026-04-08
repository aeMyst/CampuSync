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

/**
 * POST /api/auth/register
 *
 * Discriminated union — exactly one field is non-null depending on server config:
 *   - Normal mode:  verificationId is set → navigate to /verify-email to complete OTP flow.
 *   - Bypass mode:  token is set → user is immediately authenticated, no OTP step needed.
 *
 * Client code should branch on `token` presence, not on `verificationId` absence, to keep
 * the intent explicit and survive any future addition of fields to either variant.
 */
export type RegisterUserResponse = { verificationId: string; token: null } | { verificationId: null; token: string };

/** POST /api/auth/verify-email */
export interface VerifyRegistrationEmailRequest {
  verificationId: string;
  otpCode: string;
}

/** POST /api/auth/verify-email — matches VerifyRegistrationEmailResponse */
export interface VerifyRegistrationEmailResponse {
  token: string;
}

/** POST /api/auth/resend-otp */
export interface ResendRegistrationOtpRequest {
  verificationId: string;
}

/** POST /api/auth/resend-otp — matches ResendRegistrationOtpResponse */
export interface ResendRegistrationOtpResponse {
  verificationId: string;
  message: string;
}

/** 403 body returned when an unverified user attempts to log in */
export interface EmailNotVerifiedError {
  code: "EMAIL_NOT_VERIFIED";
  verificationId: string;
  message: string;
}

/**
 * POST /api/auth/forgot-password
 * The backend always replies with a generic message regardless of whether the
 * email matches an account, so the client never learns whether an address is registered.
 */
export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
  /**
   * Only populated when BYPASS_EMAIL_FEATURE=true AND the email matched a real account.
   * Null in production and when the email wasn't found (anti-enumeration is preserved —
   * the caller can't distinguish "bypass off" from "email not found" via this field).
   */
  resetUrl?: string;
}

/**
 * POST /api/auth/reset-password
 * {@code token} is the raw UUID string read directly from the ?token= query param.
 * The backend hashes it before looking it up, so plaintext never touches the DB.
 */
export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface ResetPasswordResponse {
  message: string;
}
