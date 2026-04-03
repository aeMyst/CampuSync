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

/** POST /api/auth/register — returns verificationId only; no JWT yet */
export interface RegisterUserResponse {
	verificationId: string;
}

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

