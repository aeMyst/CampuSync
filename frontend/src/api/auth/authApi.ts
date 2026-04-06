import api, { AUTH_TOKEN_STORAGE_KEY } from "@/api/client";
import type {
	ForgotPasswordRequest,
	ForgotPasswordResponse,
	LoginUserRequest,
	LoginUserResponse,
	RegisterUserRequest,
	RegisterUserResponse,
	ResendRegistrationOtpRequest,
	ResendRegistrationOtpResponse,
	ResetPasswordRequest,
	ResetPasswordResponse,
	VerifyRegistrationEmailRequest,
	VerifyRegistrationEmailResponse,
} from "@/types/auth";

export async function login(
	body: LoginUserRequest
): Promise<LoginUserResponse> {
	const { data } = await api.post<LoginUserResponse>("/auth/login", body);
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

export async function verifyRegistrationEmail(
	body: VerifyRegistrationEmailRequest
): Promise<VerifyRegistrationEmailResponse> {
	const { data } = await api.post<VerifyRegistrationEmailResponse>(
		"/auth/verify-email",
		body
	);
	return data;
}

export async function resendRegistrationOtp(
	body: ResendRegistrationOtpRequest
): Promise<ResendRegistrationOtpResponse> {
	const { data } = await api.post<ResendRegistrationOtpResponse>(
		"/auth/resend-otp",
		body
	);
	return data;
}

export function logout(): void {
	localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
}

/**
 * Triggers the forgot-password email. The backend returns 200 regardless of
 * whether the address is registered — callers should not branch on the message
 * content, only on whether the request succeeded.
 */
export async function forgotPassword(
	body: ForgotPasswordRequest
): Promise<ForgotPasswordResponse> {
	const { data } = await api.post<ForgotPasswordResponse>(
		"/auth/forgot-password",
		body
	);
	return data;
}

/**
 * Submits the raw token (from the ?token= URL param) and the new password.
 * Throws an axios error with status 400 if the token is invalid or expired.
 */
export async function resetPassword(
	body: ResetPasswordRequest
): Promise<ResetPasswordResponse> {
	const { data } = await api.post<ResetPasswordResponse>(
		"/auth/reset-password",
		body
	);
	return data;
}

