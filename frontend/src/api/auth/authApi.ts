import api, { AUTH_TOKEN_STORAGE_KEY } from "@/api/client";
import type {
	LoginUserRequest,
	LoginUserResponse,
	RegisterUserRequest,
	RegisterUserResponse,
	ResendRegistrationOtpRequest,
	ResendRegistrationOtpResponse,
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

